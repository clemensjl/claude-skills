# Freie UI- und Effekt-Bibliotheken

Geprüft am 25.12.2026: Lizenz im Repo gelesen, Stichprobe im Quelltext, nichts installiert oder gerendert. Lizenz, Umfang und Preisgrenze vor dem Einsatz neu prüfen. Anlass: R83, R84, R89, R90.

**Eine Bibliothek ersetzt keine Designrichtung.** Stil, Schrift und Farben kommen aus dem Projekt (`frontend-design`, `design-unslop`); das Regelwerk gibt Verhalten und Grenzen vor. Jeder übernommene Baustein wird wie eigener Code geprüft (C1 bis C27, A2, M7, M10, WD25).

**Reihenfolge:** zuerst das Design-System des Projekts; für Primitives, Toasts, Drawer, Command-Menü und Standard-Charts `pick-ui-library`, falls installiert. Die Liste hier ist für das, was dort fehlt. Je Projekt ein Grundsystem, nicht mehrere mischen.

## Bausteine

| Bibliothek | Wofür | Lizenz, was ist frei | Code holen | Wann nicht, worauf achten |
|---|---|---|---|---|
| [uiarc.dev](https://uiarc.dev) (`kuratlielia/uiarc`) | breite Grundausstattung; React, Radix, Motion, CSS Modules | MIT: 123 Komponenten, 15 Blöcke; Pro kostet | `npx shadcn@latest add @uiarc/<name>` | Projekt nutzt schon shadcn, Base UI oder React Aria |
| [boardui.com](https://www.boardui.com) (`BoardUI/boardui`) | Dashboards, KI-Chat; React Aria, Tailwind v4 | MIT: Teil im öffentlichen Repo; Pro (Blöcke, Templates, weitere Charts) kostet | `npx boardui@latest add <name>` | ohne Tailwind v4 |
| [affectui.com](https://www.affectui.com) (`flohoeller/affectui`) | Oberflächen für KI-Agenten (Läufe, Tool-Aufrufe, Freigaben); React, je Baustein eine `.tsx` ohne weitere Pakete | MIT: 75 Teile; Pro kostet und darf nicht weitergegeben werden | `npx shadcn@latest add @affectui/<name>` | kein Agenten- oder SaaS-Produkt |
| [beui.dev](https://beui.dev) (`starc007/ui-components`) | animierte Komponenten; React, Motion, Tailwind, eigenes React-Native-Paket | MIT: öffentliche Bibliothek; Pro kostet | `npx shadcn@latest add @beui/<name>` | Ton ist bei manchen Teilen zuschaltbar, aus lassen |
| [bencho.dev](https://bencho.dev) (`cabralorenzo/bencho`) | verspielte Einzelstücke (Drag, Press); React, `framer-motion`, CSS | MIT: 44 Blöcke | `npx shadcn@latest add https://bencho.dev/r/<name>.json` | nicht für Hauptaktionen: `slide-confirm` hat keinen Tastaturweg (verletzt A2, T7) |
| [evilcharts.com](https://evilcharts.com) (`legions-developer/evilcharts`) | animierte Charts; Recharts oder ECharts, shadcn | MIT: ganz | `npx shadcn@latest add @evilcharts/<name>` | nüchterne Datenansicht; `accessibilityLayer` je Chart nachsehen |
| [transitions.dev](https://transitions.dev) (`Jakubantalik/transitions.dev`) | Übergänge als CSS-Schnipsel, frameworkunabhängig, mit Reduced-Motion-Guard | eigene Lizenz: 51 Übergänge frei, auch kommerziell, nicht als eigene Bibliothek weitergeben; 15 Pro | von der Seite kopieren oder `npx transitions-dev add <name>` | Werte gegen M2 bis M5 prüfen |

## Animation: welches Werkzeug

Die erste Zeile, die reicht, gewinnt. Ob überhaupt animiert wird und die Stufen CSS, WAAPI, Motion stehen in `animate` (Schritt 3) und `pick-ui-library`, falls installiert; Werte und Grenzen in M1 bis M18. Stand 25.12.2026 (R89), Größen sind Herstellerangaben.

| Bedarf | Werkzeug | Lizenz | Reduced Motion (M7) und Größe |
|---|---|---|---|
| Hover, Drücken, Erscheinen, feste Abläufe | CSS-Transitions, `@starting-style`, Keyframes; per Skript WAAPI | Plattform | `@media (prefers-reduced-motion: reduce)`; keine Bytes |
| Ansichtswechsel, Element wandert von Ansicht zu Ansicht | View Transition API (im selben Dokument Baseline seit 2025) | Plattform | ohne Unterstützung direkt umschalten (`if (!document.startViewTransition)`); Bewegung selbst per `@media` abschalten |
| Federn, Layout- und Exit-Animationen, Gesten | [Motion](https://motion.dev) (`motiondivision/motion`) | MIT | `<MotionConfig reducedMotion="user">` schaltet Transform- und Layout-Animationen ab. Laut motion.dev: `useAnimate` mini rund 3 KB, `motion`-Komponente rund 33 KB, mit `LazyMotion` ab rund 5 KB |
| Zeitleisten, Stagger, SVG-Zeichnen, ohne React | [Anime.js](https://animejs.com) (`juliangarnier/anime`) | MIT | im Quelltext keine Abfrage gefunden: selbst per `matchMedia`. Laut animejs.com rund 10 KB für Timer und Animation, 49 KB mit allen Modulen |
| viele bewegliche 2D-Objekte, die man anklickt und zieht (Editor, Sitzplan, Markierungen) | [Konva](https://konvajs.org) (`konvajs/konva`), Canvas | MIT | keine Abfrage eingebaut; Canvas-Inhalt ist für Tastatur und Screenreader unsichtbar: DOM-Alternative bauen (A2, A3, T7) |
| gezeichnete Formen, wahlweise als SVG, Canvas oder WebGL | [Two.js](https://two.js.org) (`jonobr1/two.js`) | MIT | wie Konva |
| fertige Animationsdatei aus der Gestaltung (Lottie, `.lottie`) | [dotLottie Web](https://github.com/LottieFiles/dotlottie-web) | MIT | keine Abfrage gefunden: bei Reduced Motion Standbild; Player lädt nach, Größe messen (WD25) |

Nicht neu einbauen, weil sie ruhen: `airbnb/lottie-web` (letzter Commit 11/2024), `CreateJS/TweenJS` (2021), `lume/lume` (Hauptzweig seit 10/2025 still, Alpha).

## Effekte (Canvas, WebGL, WebGPU)

Nur als Schmuck an einer Stelle mit Grund, nie hinter Fließtext ohne Kontrastprüfung (A4). Endlose Bewegung braucht Reduced Motion und Pause (M7, M10).

| Bibliothek | Wofür | Lizenz | Code holen | Wann nicht, worauf achten |
|---|---|---|---|---|
| [libraries.dev](https://libraries.dev), darunter [Waves](https://libraries.dev/waves) (`Jakubantalik/Libraries.dev`) | Rahmenlicht, Orbs, Wellen-Übergang; React 18+ | MIT: 9 npm-Pakete. Die ML-Modelle haben eine eigene Lizenz (kommerziell kostenpflichtig) | `npm i border-beam`, `thinking-orbs`, `distortion-waves` | ohne React |
| [canvasui.dev](https://canvasui.dev) (`DavidHDev/canvas-ui`) | Effekte über echtem DOM; React, Vue, Svelte, Solid, Preact, Vanilla | MIT mit Commons Clause: in Produkten frei, Komponenten nicht verkaufen oder als Sammlung weitergeben | `npx shadcn@latest add @canvas-ui/<name>-react` | HTML-in-Canvas erst ab Chrome 157, Safari, Firefox und Android zeigen den Ersatz: den ansehen |
| [reactbits.dev](https://reactbits.dev) (`DavidHDev/react-bits`) | animierte Texte, Hintergründe, Einzelteile; React, je JS oder TS, CSS oder Tailwind | MIT mit Commons Clause: in Produkten frei, Komponenten nicht verkaufen oder weitergeben, auch nicht portiert | `npx shadcn@latest add @react-bits/<Name>-TS-TW` | nicht in eine eigene Komponentensammlung übernehmen. Reduced Motion in den meisten, aber nicht allen Bausteinen: je Teil prüfen. Abhängigkeit je Teil ansehen (GSAP hat eine eigene Lizenz, `ogl`, `three`, `motion`) |
| [shaders.paper.design](https://shaders.paper.design) (`paper-design/shaders`) | Verläufe, Dithering, Bildfilter; WebGL2 ohne Abhängigkeiten | Apache-2.0, `LICENSE` und `NOTICE` bei Weitergabe behalten | `npm i @paper-design/shaders-react`, Version pinnen (0.0.x) | respektiert Reduced Motion nicht selbst: dann `speed={0}` |
| [shaders.com](https://shaders.com) (`shader-effects-inc/shaders`) | über 200 kombinierbare Effekte, WebGPU; React, Vue, Svelte, Solid, JS | MIT: Engine und Komponenten im npm-Paket; Pro-Presets und App-Funktionen kosten | `npm i shaders` | **sendet Telemetrie** an `shaders.com` (Stichprobe 5 %, u. a. Domain, Browser, Gerätetyp): immer `disableTelemetry` setzen. Kein Reduced-Motion-Code gefunden |
| [vgpu.sh](https://vgpu.sh) (`vercel-labs/vgpu`) | eigene WebGPU-Shader mit typisierten WGSL-Imports | MIT: ganz | `pnpm add vgpu` | fertige Effekte gesucht oder WebGL-Ziel; junges Paket (0.x) |

Für three.js-Szenen siehe Skill `threejs-realismus`, falls installiert.
