---
name: threejs-realismus
description: Use when a three.js, React Three Fiber or WebGL scene, browser game or 3D preview should look more realistic or less like plastic, low-poly or "AI-made" ("mach es realistischer", "sieht aus wie Knete", "sieht nach Spiel aus", "bessere Grafik", "Boden wiederholt sich", "make it photorealistic"), when choosing between ambient occlusion, reflections, god rays, caustics, subsurface scattering or colour grading, or when a post-processing import such as GTAOPass, SSRPass, Water2 or Refractor is missing after a three.js update.
license: MIT
metadata:
  version: "0.1.0"
  status: "Bausteine am 25.12.2026 mit three 0.170 und 0.188 gerendert, Versionstabelle gegen die npm-Pakete geprüft"
---

# Three.js: von "sieht nach KI aus" zu glaubwürdig

"Mach es realistischer" sagt nicht, was fehlt. Hier bekommt jeder Mangel einen Fachbegriff und jeder Begriff **eine bestimmte Stelle in der Szene**: nicht "Subsurface Scattering einbauen", sondern "Sonne scheint durch die Blätter über der Brücke".

Grundlagen zu Materialien, Licht und Shadern stehen in den `threejs-*`-Skills, falls installiert.

## Ablauf

1. **Version und Renderer feststellen:** `version` in `node_modules/three/package.json`, `WebGLRenderer` oder `WebGPURenderer`. Danach die Tabelle "Was es noch gibt" lesen.
2. **Ziel klären:** Echtzeit (Zielgerät, Bildrate) oder Einzelbild bzw. Video, das beliebig lange rechnen darf. Beides führt zu anderen Techniken.
3. **Feste Kamera, Ausgangsbild, Messwert.** Zwei bis drei feste Blickwinkel als Screenshot, dazu Frame-Zeit und `renderer.info.render.calls`. Ohne Ausgangsbild ist "besser" Geschmack.
4. **Die drei schlimmsten Stellen benennen,** am herangezoomten Bild. Je Stelle eine Zeile: Mangel, Technik, Ort.
5. **Stufen der Reihe nach** (unten). Nach jeder Stufe derselbe Blickwinkel als Screenshot; was man nicht sieht oder die Bildrate reißt, fliegt wieder raus.
6. **Fremder Blick:** ein frischer Agent bekommt nur die Bilder und sagt, was künstlich wirkt. Höchstens zwei Runden, danach berichten, was schwach bleibt.

## Stufen

Die Reihenfolge ist Absicht: Licht und Form tragen das Bild, Effekte überdecken Fehler nur.

| Stufe | Mangel im Bild | Technik | Umsetzung |
|---|---|---|---|
| 1 Licht | flach, ausgebrannt, grau | Filmic Tone Mapping, Umgebungslicht | `ACESFilmicToneMapping` oder `AgXToneMapping`, `scene.environment` aus HDRI oder `PMREMGenerator` + `RoomEnvironment`; `AmbientLight` zurücknehmen |
| 1 Licht | Dinge schweben | weiche gerichtete Schatten | eine Sonne mit engem Schattenfrustum, `normalBias` um 0,03; große Welten mit `csm/CSM.js` |
| 2 Form | Boden eben, Fels glatt | Noise Displacement | mehrere Oktaven Simplex-Noise auf echte Vertices, Normalen neu berechnen |
| 2 Form | Klötze statt Gegenständen | prozedurale Modellierung | Bretter, Pfosten, Nägel einzeln; Kanten fasen, damit sie Licht fangen |
| 2 Form | Lutscher-Bäume | Fractal Branching, Alpha-Maske | Äste rekursiv teilen; Blätter als Karten mit `alphaTest` statt `transparent` |
| 3 Material | alles Plastik | PBR mit Roughness Map | Rauheit muss **innerhalb** einer Fläche schwanken; nur blankes Metall bekommt `metalness: 1` |
| 3 Material | glatte Flächen | Normal Map | Risse, Poren, Holzmaserung; Silhouette bleibt unverändert, dafür Stufe 2 |
| 3 Material | fabrikneu | Weathering, Edge Wear | Moos nach Normale (oben), Schmutz in Vertiefungen, abgeriebene Kanten heller |
| 4 Verteilung | Kopien in Reihe | Instancing + Poisson-Disc | `InstancedMesh`, Position aus `poisson()`, dazu Drehung, Größe, Farbton streuen |
| 4 Verteilung | Boden wiederholt sich | Wang-Kacheln | `wangTextur()` + `wangMaterial()`; auffällige Details in die Kachelmitte, am Rand kommen sie öfter vor |
| 4 Verteilung | harte Grenze zwischen Gras und Fels | Texture Splatting | Texturen nach Höhe, Neigung und Rauschen mischen |
| 5 Tiefe | Fugen und Ecken zu hell | Ambient Occlusion | siehe Versionstabelle; statische Szenen: AO einbacken (`aoMap`) |
| 5 Tiefe | Ferne so klar wie Nähe | Luftperspektive | `FogExp2` in Himmelsfarbe; Lichtstrahlen siehe Tabelle |
| 6 Durchlicht | Blätter, Fahnen, Blüten wie Pappe | Subsurface Scattering | Näherung `blattMaterial()`; dicke Körper (Haut, Wachs) `MeshPhysicalMaterial` mit `transmission` und `thickness`, teuer |
| 7 Wasser | blaue Platte | Planar Reflection, Fresnel, Refraction | `objects/Reflector.js` bzw. `Water.js`: flacher Blick spiegelt, steiler zeigt den Grund |
| 7 Wasser | Grund wirkt trocken | Caustics | zwei gegenläufig verschobene Caustics-Texturen, das Minimum aus beiden additiv auf den Grund |
| 7 Wasser | Wasserfall ist ein Streifen | Flow Map, Turbulenz | UV entlang der Fließrichtung verschieben, zwei Phasen überblenden; Gischt als Partikel |
| 8 Bewegung | eingefroren | Wind | `blattMaterial()` enthält ihn; Phase aus der Position, nie alle im Takt |
| 9 Kamera | Feuer, Lampen matt | Emissive + Bloom | Emissive über 1, Bloom-Schwelle um 1, damit nur Leuchtendes strahlt |
| 9 Kamera | alles gleich scharf | Depth of Field | nur für Standbild, Menü, Zwischensequenz; im Spiel stört es |
| 9 Kamera | kein Filmlook | Color Grading | LUT oder warme Lichter mit kühlen Schatten, ganz am Schluss |

**Global Illumination** (rosa Bäume färben den Boden rosa) gibt es in Echtzeit nur angenähert: Lightmap einbacken, ein `HemisphereLight` mit passender Bodenfarbe oder `SSGINode` unter WebGPU.

## Was es noch gibt (geprüft an den npm-Paketen)

Alte Beispiele importieren Dateien, die in **0.188** fehlen. In 0.187 waren sie noch da.

| Zweck | WebGLRenderer bis 0.187 | ab 0.188 |
|---|---|---|
| Ambient Occlusion | `postprocessing/GTAOPass.js`, `SSAOPass.js` | nur `tsl/display/GTAONode.js`, `SSAONode.js` (WebGPURenderer) |
| Spiegelungen im Bildraum | `postprocessing/SSRPass.js` | nur `tsl/display/SSRNode.js` |
| Wasser mit Flow Map | `objects/Water2.js` | nur `objects/Water2Mesh.js` (WebGPURenderer) |
| Refraktionsfläche | `objects/Refractor.js` | entfällt |
| Lichtstrahlen (God Rays) | kein fertiger Pass | `tsl/display/GodraysNode.js` ab 0.183, WebGPURenderer |
| Indirektes Licht | kein fertiger Pass | `tsl/display/SSGINode.js` ab 0.182, WebGPURenderer |
| Weiche Schatten | `PCFSoftShadowMap` | im WebGL-Renderer entfernt (Warnung, nimmt `PCFShadowMap`) |

Das Paket `postprocessing` (pmndrs, Zlib) bringt für WebGL eigene Effekte wie SSAO und God Rays mit, verlangt in 6.39 aber three **unter** 0.188 (`npm view postprocessing peerDependencies`).

Weiter für WebGL vorhanden (0.188): `EffectComposer`, `UnrealBloomPass`, `BokehPass`, `LUTPass`, `SMAAPass`, `OutputPass`, `Reflector`, `Water`, `CSM`.

Ein Projekt auf `WebGLRenderer`, das AO oder SSR per Pass nutzt, hebt three also nicht nebenbei auf 0.188. Der Wechsel auf `WebGPURenderer` ist ein eigenes Vorhaben: `ShaderMaterial` und `onBeforeCompile` (auch die Bausteine unten) laufen dort nicht. Bei anderen Versionen nachsehen: `ls node_modules/three/examples/jsm/{postprocessing,objects,tsl/display}`.

## Bausteine

`scripts/bausteine.mjs` ins Projekt kopieren (keine Abhängigkeiten, nur `WebGLRenderer`):

```js
import { poisson, zufall, wangTextur, wangMaterial, blattMaterial } from './bausteine.mjs'

// Boden ohne sichtbare Wiederholung: muster(id, x, y) → [r,g,b] von 0 bis 1, kachelbar mit Periode 1
// (Beispiel `wiese` in bausteine.test.mjs). [20, 20] = Kacheln über die ganze Fläche.
const boden = wangMaterial(THREE, new THREE.MeshStandardMaterial({ roughness: 1 }), wangTextur(THREE, muster), [20, 20])

// Gras: Punkte mit Mindestabstand, Gegenlicht und Wind
const punkte = poisson(16, 12, 0.4, zufall(7))
const gras = blattMaterial(THREE, new THREE.MeshStandardMaterial({ color: 0x4d8a2a, side: THREE.DoubleSide }))
// je Frame, nach camera.updateMatrixWorld():
gras.userData.u.zeit.value = uhr
gras.userData.u.sonne.value.copy(sonne.position).normalize().transformDirection(camera.matrixWorldInverse)
```

Prüfen: `node scripts/bausteine.test.mjs` (Mindestabstand, Kachelnähte). Grenzen: Der Schatten der Blätter folgt dem Wind nicht (dafür `customDepthMaterial` mit derselben Verschiebung), und das Durchlicht kennt keine Schatten.

## Freie Shader-Quellen

[`gokayfem/glsl-studies`](https://github.com/gokayfem/glsl-studies) (MIT, geprüft am 25.12.2026, nicht in three gerendert): 1000 Studien in GLSL ES 3.00 zu Fell, Gestein, Gelände, Eis, Textil und Abnutzung. Als Vorlage für Muster- und Rauschfunktionen, nicht als fertiges Material: Es sind Vollbild-Fragment-Shader mit eigener Kamera und Beleuchtung. In three mit `glslVersion: THREE.GLSL3` und nur unter `WebGLRenderer`. Kopf der Datei, `credit.md` und `THIRD_PARTY_NOTICES.md` lesen und Hinweise mitnehmen. Junges Repo (seit 27.11.2026).

Paper Shaders, `shaders`, Canvas UI und vgpu haben eigene Renderer und liefern Flächeneffekte für Webseiten, keine Materialien für three-Szenen.

## Budget in Echtzeit

- Zuerst messen, dann kürzen. Meist kosten Füllrate (Transparenz, Nachbearbeitung, Pixel Ratio über 2) und Draw Calls, selten Dreiecke.
- Jede Spiegelfläche rendert die Szene noch einmal. Höchstens eine, mit reduzierter Auflösung.
- Effekte an Qualitätsstufen hängen; auf dem Handy zuerst AO, Depth of Field und Spiegelung abschalten.

## Fertig, wenn

- Vorher- und Nachher-Bild aus demselben Blickwinkel vorliegen und angesehen wurden,
- die Konsole keine Shader-Fehler zeigt,
- die Frame-Zeit auf dem Zielgerät gemessen ist (oder dasteht, dass sie es nicht ist),
- gesagt ist, was weiterhin künstlich wirkt.
