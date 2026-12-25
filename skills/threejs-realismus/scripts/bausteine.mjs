// Bausteine für threejs-realismus. Reines JS ohne Abhängigkeit, three kommt als Parameter.
// Selbsttest: node bausteine.mjs --test

/** Reproduzierbarer Zufall (mulberry32), damit eine Szene bei jedem Lauf gleich aussieht. */
export function zufall(saat = 1) {
  let a = saat >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Poisson-Disc (Bridson): Punkte in [0,breite]x[0,tiefe] mit Mindestabstand, ohne Klumpen und Raster. */
export function poisson(breite, tiefe, abstand, rnd = zufall(1), versuche = 24) {
  const z = abstand / Math.SQRT2
  const nx = Math.ceil(breite / z)
  const ny = Math.ceil(tiefe / z)
  const raster = new Array(nx * ny).fill(null)
  const punkte = []
  const aktiv = []
  const setze = (p) => {
    punkte.push(p)
    aktiv.push(p)
    raster[Math.floor(p[0] / z) + Math.floor(p[1] / z) * nx] = p
  }
  const frei = (x, y) => {
    const cx = Math.floor(x / z)
    const cy = Math.floor(y / z)
    for (let j = Math.max(0, cy - 2); j <= Math.min(ny - 1, cy + 2); j++)
      for (let i = Math.max(0, cx - 2); i <= Math.min(nx - 1, cx + 2); i++) {
        const q = raster[i + j * nx]
        if (q && (q[0] - x) ** 2 + (q[1] - y) ** 2 < abstand * abstand) return false
      }
    return true
  }
  setze([rnd() * breite, rnd() * tiefe])
  while (aktiv.length) {
    const k = Math.floor(rnd() * aktiv.length)
    const [px, py] = aktiv[k]
    let gefunden = false
    for (let v = 0; v < versuche && !gefunden; v++) {
      const w = rnd() * Math.PI * 2
      const r = abstand * (1 + rnd())
      const x = px + Math.cos(w) * r
      const y = py + Math.sin(w) * r
      if (x >= 0 && y >= 0 && x < breite && y < tiefe && frei(x, y)) {
        setze([x, y])
        gefunden = true
      }
    }
    if (!gefunden) aktiv.splice(k, 1)
  }
  return punkte
}

const weich = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Farbwert einer Wang-Kachel. `muster(id, x, y)` liefert [r,g,b] und muss in x und y mit Periode 1
 * kachelbar sein. Am Rand übernimmt je Kantenfarbe ein gemeinsames Muster, an den Ecken eines für alle;
 * dadurch passen Kacheln mit gleicher Kantenfarbe nahtlos aneinander.
 * nr: Bit 0 = links, 1 = rechts, 2 = unten, 3 = oben.
 */
export function wangFarbe(muster, nr, x, y, rand = 0.22) {
  const l = 1 - weich(0, rand, x)
  const r = 1 - weich(0, rand, 1 - x)
  const u = 1 - weich(0, rand, y)
  const o = 1 - weich(0, rand, 1 - y)
  const wv = Math.max(l, r)
  const wh = Math.max(u, o)
  const innen = muster(10 + nr, x, y)
  const senkrecht = muster(l > r ? nr & 1 : (nr >> 1) & 1, x, y)
  const waagrecht = muster(2 + (u > o ? (nr >> 2) & 1 : (nr >> 3) & 1), x, y)
  const ecke = muster(4, x, y)
  return innen.map(
    (v, i) => (v * (1 - wv) + senkrecht[i] * wv) * (1 - wh) + (waagrecht[i] * (1 - wv) + ecke[i] * wv) * wh
  )
}

/** 4x4-Atlas mit allen 16 Kacheln als RGBA-Bytes (für THREE.DataTexture). */
export function wangAtlas(muster, px = 128) {
  const n = px * 4
  const daten = new Uint8Array(n * n * 4)
  for (let nr = 0; nr < 16; nr++)
    for (let j = 0; j < px; j++)
      for (let i = 0; i < px; i++) {
        const f = wangFarbe(muster, nr, i / (px - 1), j / (px - 1))
        const k = ((Math.floor(nr / 4) * px + j) * n + (nr % 4) * px + i) * 4
        for (let c = 0; c < 3; c++) daten[k + c] = Math.max(0, Math.min(255, f[c] * 255))
        daten[k + 3] = 255
      }
  return { daten, groesse: n, kachel: px }
}

/** Lässt ein Material mit `map` = Wang-Atlas die Kacheln zufällig und passend auslegen. uv zählt Kacheln. */
export function wangMaterial(material, kachelPx = 128) {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
float wKante(vec2 p, float s) { return step(.5, fract(sin(dot(p, vec2(127.1, 311.7)) + s) * 43758.5453)); }
vec4 wangTex(sampler2D t, vec2 uv) {
  vec2 c = floor(uv), f = fract(uv);
  float nr = wKante(c, 0.) + 2. * wKante(c + vec2(1., 0.), 0.) + 4. * wKante(c, 7.) + 8. * wKante(c + vec2(0., 1.), 7.);
  float h = .5 / ${kachelPx.toFixed(1)};
  vec2 a = (vec2(mod(nr, 4.), floor(nr / 4.)) + mix(vec2(h), vec2(1. - h), f)) / 4.;
  return textureGrad(t, a, dFdx(uv) / 4., dFdy(uv) / 4.);
}`
      )
      .replace('#include <map_fragment>', 'diffuseColor *= wangTex(map, vMapUv);')
  }
  material.customProgramCacheKey = () => `wang_${kachelPx}`
  return material
}

/**
 * Blätter, Blüten, Fahnen: Gegenlicht scheint durch (billige Näherung für Subsurface Scattering),
 * dazu Wind. `u.zeit` je Frame erhöhen, `u.sonne` = Richtung zur Sonne im Kameraraum.
 * Die Fläche muss bei y = 0 befestigt sein und eine Höhe von etwa 1 haben. Beachtet keine Schatten.
 */
export function blattMaterial(THREE, material, { staerke = 0.8, wind = 0.12 } = {}) {
  const u = {
    zeit: { value: 0 },
    sonne: { value: new THREE.Vector3(0, 1, 0) },
    licht: { value: new THREE.Color(1, 0.95, 0.8) }
  }
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uZeit: u.zeit, uSonne: u.sonne, uLicht: u.licht })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uZeit;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
float wPhase = 0.;
#ifdef USE_INSTANCING
wPhase = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5;
#endif
transformed.x += (sin(uZeit * 1.6 + wPhase) + .4 * sin(uZeit * 4.3 + wPhase * 2.)) * ${wind.toFixed(3)} * position.y * position.y;`
      )
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSonne;\nuniform vec3 uLicht;')
      .replace(
        '#include <opaque_fragment>',
        `outgoingLight += diffuseColor.rgb * uLicht * pow(max(dot(normalize(vViewPosition), -uSonne), 0.), 3.) * ${staerke.toFixed(3)};
#include <opaque_fragment>`
      )
  }
  material.customProgramCacheKey = () => `blatt_${staerke}_${wind}`
  material.userData.u = u
  return material
}

/** Kachelbares Beispielmuster (Periode 1) aus Sinuswellen, nur für Test und Demo. */
export function wiese(id, x, y) {
  const r = zufall(id * 97 + 5)
  let v = 0
  for (let k = 0; k < 14; k++) {
    const fx = Math.floor(r() * 17) - 8
    const fy = Math.floor(r() * 17) - 8
    v += Math.sin((fx * x + fy * y + r()) * Math.PI * 2) / 14
  }
  const t = 0.5 + v * 1.6
  return [0.12 + 0.2 * t, 0.28 + 0.3 * t, 0.07 + 0.1 * t]
}

if (typeof process !== 'undefined' && process.argv?.includes('--test')) {
  const { strict: assert } = await import('node:assert')
  const p = poisson(20, 20, 1)
  let min = Infinity
  p.forEach((a, i) => p.slice(i + 1).forEach((b) => (min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1])))))
  assert(min >= 1, 'Mindestabstand')
  assert(p.length > 230, 'dicht genug')
  let max = 0
  for (let a = 0; a < 16; a++)
    for (let b = 0; b < 16; b++)
      for (let t = 0; t <= 1; t += 1 / 32) {
        const diff = (f, g) => Math.max(...f.map((v, i) => Math.abs(v - g[i])))
        if (((a >> 1) & 1) === (b & 1)) max = Math.max(max, diff(wangFarbe(wiese, a, 1, t), wangFarbe(wiese, b, 0, t)))
        if (((a >> 3) & 1) === ((b >> 2) & 1)) max = Math.max(max, diff(wangFarbe(wiese, a, t, 1), wangFarbe(wiese, b, t, 0)))
      }
  assert(max < 1e-9, `Naht ${max}`)
  console.log(`ok: ${p.length} Punkte, kleinster Abstand ${min.toFixed(3)}, größte Naht ${max.toExponential(1)}`)
}
