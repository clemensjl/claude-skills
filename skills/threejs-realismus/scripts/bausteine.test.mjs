// node bausteine.test.mjs
import { strict as assert } from 'node:assert'
import { poisson, wangFarbe, zufall } from './bausteine.mjs'

/** Kachelbares Beispielmuster (Periode 1) aus Sinuswellen. */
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

const p = poisson(20, 20, 1)
let min = Infinity
p.forEach((a, i) => p.slice(i + 1).forEach((b) => (min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1])))))
assert(min >= 1, 'Mindestabstand')
assert(p.length > 230, 'dicht genug')

const diff = (f, g) => Math.max(...f.map((v, i) => Math.abs(v - g[i])))
let naht = 0
for (let a = 0; a < 16; a++)
  for (let b = 0; b < 16; b++)
    for (let t = 0; t <= 1; t += 1 / 32) {
      if (((a >> 1) & 1) === (b & 1)) naht = Math.max(naht, diff(wangFarbe(wiese, a, 1, t), wangFarbe(wiese, b, 0, t)))
      if (((a >> 3) & 1) === ((b >> 2) & 1)) naht = Math.max(naht, diff(wangFarbe(wiese, a, t, 1), wangFarbe(wiese, b, t, 0)))
    }
assert(naht < 1e-9, `Naht ${naht}`)
console.log(`ok: ${p.length} Punkte, kleinster Abstand ${min.toFixed(3)}, größte Naht ${naht.toExponential(1)}`)
