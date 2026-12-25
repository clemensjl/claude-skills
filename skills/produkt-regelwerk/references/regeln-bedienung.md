# Bedienbarkeit (Z, FO, T, N, L, E, A, M, X, Q)

Jede Regel hat eine ID, eine prüfbare Bedingung und eine Quelle. "Prüfen" beschreibt, woran ein Befund festgemacht wird: eine Zahl, ein Selektor, ein Codemuster oder ein Testfall im laufenden Produkt. Stack-Umsetzung und Suchmuster für Web, React Native/Expo und Flutter stehen in `stacks.md`.

Quellenkürzel in `quellen.md`. Wo zwei Quellen sich widersprechen, gilt die hier formulierte Regel; die Begründung steht in `widersprueche.md` unter der genannten Nummer.

Schweregrad je Regel (für das Befundformat im PRÜFEN-Modus):
- **K** kritisch: Nutzer scheitert, verliert Daten, bucht doppelt oder ist ausgeschlossen (Tastatur, Screenreader).
- **H** hoch: Nutzer stolpert spürbar, Fehlbedienung wahrscheinlich.
- **M** mittel: wirkt unfertig, kostet Zeit.
- **N** niedrig: Politur.

---

## Z. Feedback und Zustände

**Z1 (K) Jeder Tap antwortet sichtbar in höchstens 100 ms.** Gedrückt-Zustand beim Aufsetzen des Fingers bzw. Maus-Down; die Aktion selbst löst erst beim Loslassen aus (W3).
Prüfen: Jedes klickbare Element hat einen Pressed-Stil (Web `:active`, RN `Pressable` mit `({pressed}) =>`-Style oder `android_ripple`, Flutter `InkWell`/`ButtonStyle.overlayColor`). Ein `TouchableWithoutFeedback`, `onClick` auf `div` ohne `:active` oder `GestureDetector` ohne visuelle Reaktion ist ein Befund.
Quelle: R06, APL §1, MN §5, EMIL.

**Z2 (K) Kein Doppel-Submit.** Ab dem ersten Tap ist die auslösende Aktion gesperrt, bis die Antwort da ist: Button zeigt Ladezustand und Verb im Verlauf ("Wird gespeichert…"), zweiter Tap tut nichts. Bei Bestellung, Zahlung, Anlegen von Datensätzen zusätzlich Idempotency Key pro Absicht.
Prüfen: Testfall Doppeltap bzw. Doppelklick schnell hintereinander bei gedrosseltem Netz: genau ein Request im Netzwerk-Log, genau ein Datensatz. Im Code ein Guard (`if (pending) return`) vor dem `await`, nicht nur `disabled={loading}` nach einem `setState`, das erst im nächsten Render greift.
Quelle: R06, UDA 19, WIG Forms.

**Z3 (H) Jede Aktion mit Wartezeit hat vier Zustände: Ruhe, läuft, Erfolg, Fehler.** Erfolg wird bestätigt (Toast, Inline-Haken, Navigation mit sichtbarem Ergebnis), Fehler mit Text und Weg zur Lösung, nie still verschluckt.
Prüfen: Für jede Mutation (`insert`, `update`, `delete`, `fetch` mit POST) gibt es einen sichtbaren Fehlerpfad. `catch {}` leer, `catch (e) { console.log(e) }` ohne UI oder fehlendes `try` um ein `await` ist ein Befund.
Quelle: APL §16 (vier Feedback-Arten), MD state-feedback.

**Z4 (H) Optimistic Update nur mit Rollback.** Umkehrbare, fast immer erfolgreiche Aktionen (Abhaken, Liken, Umbenennen) zeigen das Ergebnis sofort; schlägt der Request fehl, kehrt die UI zurück und meldet es. Nie für Zahlungen oder Löschen ohne Soft Delete.
Prüfen: Testfall Netz aus, Aktion auslösen: alter Zustand kommt zurück plus Meldung.
Quelle: UDA 2, R24.

**Z5 (H) Umkehrbares Löschen: Undo statt Bestätigungsdialog. Unumkehrbares: Dialog mit benannter Aktion.** Undo-Toast mindestens 5 s mit schmaler Restzeit-Linie (schrumpft über die Toast-Dauer, steht bei Pause still), pausiert bei Hover/Fokus, Löschung wird bis Ablauf zurückgehalten oder als Soft Delete umgesetzt. Dialog-Button heißt wie die Aktion ("Konto löschen"), nicht "OK"/"Ja" (W2).
Prüfen: `confirm(`, `Alert.alert` oder `AlertDialog` vor umkehrbarer Aktion ist ein Befund; ebenso Löschen ganz ohne Schutz. Undo-Toast unter 5 s oder ohne sichtbare Restzeit: Befund **M**.
Dialoge selbst: Titel ist die konkrete Frage ("Fahrt stornieren?", nicht "Bist du sicher?"); Text ist ein Satz mit der Folge ("Es fällt eine Gebühr von 5 € an."); Buttons benennen beide Ausgänge ("Fahrt behalten" / "Fahrt stornieren"), nie "OK"/"Abbrechen", wenn "Abbrechen" doppeldeutig ist; destruktive Aktion farblich als solche; gleichmäßiger Innenabstand ca. 24 px.
Quelle: UDA 5, APL §16 Agency, WIG Navigation, R26, R57.

**Z6 (M) Zustandsänderung ist nicht nur Farbe.** Ausgewählt, aktiv, fehlerhaft, deaktiviert werden zusätzlich über Form, Icon, Text oder Gewicht unterschieden.
Prüfen: Screenshot in Graustufen: Zustand noch erkennbar?
Quelle: A11Y 1.4.1.

**Z7 (M) Deaktivierte Elemente erklären sich.** Ein ausgegrauter Button ohne sichtbaren Grund ist ein Befund. Entweder Grund daneben ("Noch 2 Pflichtfelder") oder Button aktiv lassen und beim Tap erklären (W1).
Quelle: R22, WIG Forms.

**Z8 (N) Hover nur bei Geräten mit Hover.** Hover-Stile in `@media (hover: hover) and (pointer: fine)`; Touch bekommt Feedback über `:active`. Nichts Wichtiges ist nur per Hover erreichbar (Aktionen, Tooltips mit Pflichtinfo).
Prüfen: Touch-Testfall: Gibt es Aktionen, die erst bei Hover erscheinen (`opacity-0 group-hover:opacity-100`)? Dann Befund **H**.
Quelle: MN §1, EMIL, BU Environment.

**Z9 (H) Jeder Button hat sechs Zustände: Ruhe, Hover (nur mit Zeiger, Z8), Fokus (A1), Gedrückt (Z1), Laden, Deaktiviert.** Ruhe-Zustand sieht klickbar aus (Fläche oder klare Kontur). Laden läuft im Button selbst (Spinner plus Verb, Breite bleibt gleich), nicht als Vollbild-Loader. Erfolg darf im Button selbst erscheinen (Haken bzw. "Kopiert" für ca. 1 bis 2 s, danach zurück in Ruhe, Breite bleibt, Ansage nach A5). Deaktiviert nur nach W1/Z7.
Prüfen: Für jeden Button-Typ alle sechs Zustände im Stylesheet bzw. in der Komponente vorhanden; Screenshot je Zustand. Erfolg im Button: nach ca. 1 bis 2 s (Richtwert) zurück in Ruhe, Breite unverändert, Ansage vorhanden?
Quelle: R31, R06, R60 (Dauer Praxis).

**Z10 (H) Antwort auf eine Aktion innerhalb von 400 ms** (Doherty-Schwelle), sonst Fortschritt zeigen (L1, Z2). Das Feedback selbst beginnt nach Z1 in 100 ms.
Quelle: R32.

**Z11 (M) Badges sind Zählung oder Status, nie beides.** Punkt = "etwas ist neu", Zahl = "wie viel"; Zahl ab 100 als "99+", damit die Form stabil bleibt. Badge sitzt fest an der oberen Ecke des Icons, das Icon verschiebt sich bei 1 oder 3 Ziffern nicht. Farbe hat eine Bedeutung (Rot = Handlung nötig, Grün = online) und wird nicht für Deko verwendet. Badge verschwindet, sobald der Nutzer die Ansicht öffnet (gilt für Neu-Hinweise; Mengenzähler wie am Warenkorb bleiben stehen, bis sich die Menge ändert). Steigt die Zahl, zählt sie hoch, statt kurz auf 0 zu springen. Nur Dinge mit Badge, die eine Entscheidung brauchen. Ein Status-Badge an Listenzeilen markiert die Abweichung vom Normalfall ("Verspätet"); der Normalfall steht als Text oder gar nicht. Trägt jede Zeile eines, hebt keines etwas hervor. Ausnahme: Es gibt keinen Normalfall oder der Screen dient dem Vergleich der Status (Board, Prüfliste); dann eine eigene Spalte, als Text mit ruhiger Markierung.
Prüfen: Testfall 1, 9, 100, 250 ungelesen: Form und Icon-Position gleich? Ansicht öffnen, zurück: Neu-Badge weg? Zeigt ein Screen mehr als 3 Badges gleichzeitig, Befund.
Quelle: R48, R92.

---

## FO. Formulare und Eingabe

**FO1 (K) Sichtbares Label über jedem Feld, Placeholder nur als Beispiel.** Das Label verschwindet nie, auch nicht beim Tippen; Floating Label ist erlaubt, wenn es oben stehen bleibt. Placeholder zeigt ein Beispielformat und endet mit "…" oder ist ein Beispielwert ("z. B. 72,5").
Prüfen: Feld mit Text gefüllt: ist noch erkennbar, wofür es steht? Web: `<label for>` bzw. umschließendes `<label>`; RN/Flutter: sichtbarer `Text` über dem Feld plus `accessibilityLabel` bzw. `InputDecoration.labelText`.
Quelle: R09, SU Microcopy, WIG Forms, A11Y 3.3.2.

**FO2 (H) Validierung: beim Verlassen des Felds, nach dem ersten Fehler bei jedem Tastendruck.** Kein Rot beim ersten Zeichen; der Fehler verschwindet in dem Moment, in dem er behoben ist. Ausnahme: Passwort-Anforderungen als Checkliste live beim Tippen, positiv formuliert (W9); Felder mit bekannter Länge (PLZ, IBAN, Kartennummer nach erkanntem Kartentyp) prüfen, sobald diese Länge erreicht ist, nicht bei jeder Ziffer; Felder variabler Länge (Telefon) beim Verlassen.
Prüfen: Testfall: ungültige E-Mail tippen ohne das Feld zu verlassen: kein Fehler. Feld verlassen: Fehler. Zurück ins Feld, korrigieren: Fehler weg ohne erneutes Verlassen. Kartennummer tippen: nach der dritten Ziffer kein Fehler, bei erreichter Länge Prüfung.
Quelle: R09, R22, APL §16, SU Error Handling, Baymard Inline Form Validation (01/2024).

**FO3 (H) Fehlertext direkt am Feld, mit Lösung.** "Bitte eine gültige E-Mail eingeben, z. B. name@beispiel.at" statt "Ungültig". Feld bekommt `aria-invalid="true"` und `aria-describedby` auf den Fehlertext; nicht nur roter Rahmen (Z6).
Quelle: WIG Content, A11Y 3.3.1/3.3.3.

**FO4 (H) Submit-Button springt nicht.** Platz für Fehlermeldungen unter jedem Feld ist reserviert (feste Mindesthöhe der Hilfezeile) oder Fehler erscheinen ohne Layout-Verschiebung. Nach Submit mit Fehlern: Fokus auf erstes fehlerhaftes Feld, bei langen Formularen zusätzlich Zusammenfassung oben mit Sprung zu jedem Feld.
Prüfen: Screenshot vor und nach Fehleranzeige: Submit-Button an gleicher Position?
Quelle: R09, WIG Forms, A11Y Error Handling.

**FO5 (K) Ziffernfelder ohne `type="number"`.** PLZ, Codes, Telefonnummern, Kartennummern, IDs: `inputmode="numeric"` (Web) bzw. `keyboardType="number-pad"` (RN) bzw. `TextInputType.number` mit `FilteringTextInputFormatter.digitsOnly` (Flutter), Wert bleibt Text. `type="number"` nur für echte Mengen, und selbst dort wegen Scroll-Änderung, "e"-Eingabe und Spinner meist besser `inputmode="decimal"`.
Prüfen: Suchmuster `type="number"`, `keyboardType="numeric"` bei Codes, führende Nullen gehen verloren.
Quelle: R09, UDA 15, MN §4.

**FO6 (H) Dezimalzahlen akzeptieren Komma.** Deutschsprachige Nutzer tippen "72,5". Eingabe tolerant parsen (Komma und Punkt), Anzeige mit `Intl.NumberFormat` in der Nutzer-Locale. Tastatur: `inputmode="decimal"` bzw. `keyboardType="decimal-pad"`.
Prüfen: Testfall "72,5" eingeben: wird 72.5 gespeichert, nicht 72, 725 oder NaN?
Quelle: WIG Locale, R22 (formatierungstolerant), BU Numbers.

**FO7 (H) Richtige Tastatur, Autofill, keine Korrektur bei Kennungen.** E-Mail: `type="email"`, `autocomplete="email"`, `autocapitalize="none"`, `spellcheck=false`; Passwort: `autocomplete="current-password"`/`"new-password"`; Code: `autocomplete="one-time-code"`; Name: `autocomplete="name"`. Return-Taste benennt die Aktion (`enterkeyhint`, RN `returnKeyType`) und springt ins nächste Feld.
Prüfen: Jedes Auth- und Kontaktfeld hat `autocomplete`/`autoComplete`/`textContentType`/`autofillHints`. Fehlt es, Befund.
Quelle: WIG Forms, MN §4, UDA 15, A11Y 1.3.5.

**FO8 (K) Einfügen nie blockieren.** Kein `onPaste` mit `preventDefault`, kein `contextMenuHidden` auf Passwortfeldern. Passwort-Sichtbarkeitsschalter vorhanden.
Quelle: WIG, SU Password, A11Y 3.3.8.

**FO9 (M) Autofill-Zustand gestaltet.** Auf dunklen oder farbigen Flächen den Autofill-Hintergrund überschreiben (`input:-webkit-autofill { box-shadow: 0 0 0 1000px var(--surface) inset; -webkit-text-fill-color: var(--text); }`), Text bleibt lesbar.
Prüfen: Browser-Autofill auslösen, Screenshot im Dark Mode.
Quelle: R09.

**FO10 (M) Pflichtfelder markiert, Optionales gekennzeichnet.** Konsistent eine Konvention: entweder Pflicht mit "*" plus Legende oder Optionales mit "(optional)". Felder, die man nicht braucht, gar nicht abfragen.
Quelle: R22, SU Minimize Fields.

**FO11 (M) Längenlimit sichtbar.** Feld mit `maxLength` zeigt den Zähler beim Tippen ("38/50"), spätestens ab 80 % des Limits. Frontend-Limit = Backend-Limit.
Quelle: R22, BU Phase 1.

**FO12 (M) Vorbefüllen, was bekannt ist.** Eingeloggt: E-Mail, Name, letzte Werte nicht erneut abfragen. Sinnvolle Defaults (heutiges Datum, letzte Einheit). Was sich ableiten lässt, wird abgeleitet statt abgefragt (Tesler): Ort aus der PLZ vorschlagen (bleibt änderbar, weil in AT eine PLZ mehrere Orte abdecken kann), Kartenmarke aus den ersten Ziffern, Land und Vorwahl aus dem Locale.
Prüfen: Fragt das Formular nach PLZ und Ort, ohne den Ort vorzuschlagen? Fragt es die Kartenmarke ab? Befund.
Quelle: R22, A11Y 3.3.7, SU, R75 (Tesler, Praxis).

**FO13 (H) Eingaben überleben Fehler und Navigation.** Formular wird bei Fehler nicht geleert; Verlassen mit ungespeicherten Änderungen fragt nach oder speichert als Entwurf (Web `beforeunload`/Router-Guard, RN `usePreventRemove`/`beforeRemove`, Flutter `PopScope`).
Quelle: SU Error Handling, WIG Forms, UDA 12.

**FO14 (H) Eingabefelder bleiben über der Tastatur sichtbar.** Fokussiertes Feld und Submit-Button werden nicht von der Software-Tastatur verdeckt (RN `KeyboardAvoidingView`/`keyboard-controller`, Flutter `Scaffold.resizeToAvoidBottomInset`, Web `interactive-widget=resizes-content` plus `dvh`).
Prüfen: Auf Gerät/Emulator unterstes Feld fokussieren.
Quelle: MN Baseline, UDA 14.

**FO15 (H) Schrift in Web-Inputs mindestens 16 px.** Sonst zoomt iOS Safari beim Fokus. Nie per `maximum-scale=1` oder `user-scalable=no` lösen.
Quelle: MN §4, WIG Anti-patterns.

**FO16 (N) Formatierung tolerant.** Telefonnummer mit oder ohne Leerzeichen, Bindestrich, Klammern; E-Mail mit Leerzeichen am Ende; Tippfehler-Hinweis bei bekannten Domains ("gmial.com"). Angenommen wird unordentlich, gespeichert wird sauber (Postel): Leerzeichen trimmen, IBAN in Großbuchstaben ohne Leerzeichen, Telefonnummer im internationalen Format (E.164); angezeigt wird wieder gruppiert (N9).
Quelle: R22, SU Email, R75 (Postel).

**FO17 (H) Datei-Upload antwortet in jedem Schritt.** Dropzone reagiert schon beim Darüberziehen (Rahmen, Fläche, Text wechselt auf "Loslassen zum Hochladen"); Fortschritt als Prozent bzw. Balken, bei großen Dateien mit Restzeit, statt Spinner; Abbruch nennt den Grund ("Datei größer als 10 MB", "Format nicht unterstützt") und bietet "Erneut versuchen" inline, ohne die Datei neu wählen zu müssen; nach dem Upload Vorschau mit Thumbnail, Dateiname, Typ und Größe. Mehrere Dateien: jede mit eigenem Fortschritt und eigenem Retry, ein Fehler blockiert die anderen nicht. Format- und Größenlimit stehen vor der Auswahl sichtbar und werden vor dem Upload geprüft.
Prüfen: Testfälle zu große Datei, falsches Format, Netz während des Uploads trennen, 10 Dateien mit einer defekten. Fehlt ein Zustand, Befund.
Quelle: R49, R47.

---

## T. Touch und Mobile

**T1 (K) Trefferfläche mindestens 44 × 44 pt (iOS/Web) bzw. 48 × 48 dp (Android/Material).** Untergrenze nach WCAG 2.2 AA: 24 × 24 CSS-px oder ein 24-px-Kreis ohne Überlappung mit dem Nachbarn. Das sichtbare Icon darf kleiner sein; die Fläche wächst über Padding, `hitSlop` oder ein Pseudo-Element (W7). Ausgenommen: Links im Fließtext.
Prüfen: Fläche messen (`getBoundingClientRect`, `onLayout`, Flutter Inspector) inklusive `hitSlop`. Icon-Button mit `width: 24` ohne Padding/hitSlop ist ein Befund. Schließen-X direkt neben anderem Button ohne Abstand: Befund K.
Quelle: R11, R20, UDA 13, A11Y 2.5.8, SU Mobile.

**T2 (H) Trefferflächen überlappen nicht und haben mindestens 8 px Abstand.**
Quelle: UDA 13.

**T3 (H) Safe Areas.** Fixierte Header, Tab-Bars, Sheets, Toasts halten Abstand zu Notch, Dynamic Island, Home-Indikator. Web: `viewport-fit=cover` plus `env(safe-area-inset-*)`; RN: `useSafeAreaInsets`; Flutter: `SafeArea`.
Prüfen: Gerät/Emulator mit Notch und Gestennavigation, auch Querformat.
Quelle: UDA 14, MN §7, WIG.

**T4 (H) `dvh`/`svh` statt `100vh`** für App-Shells und unten fixierte Elemente.
Quelle: MN §3, UDA 14.

**T5 (M) Kein Tap-Highlight-Blitz, kein 300-ms-Delay, kein Textmarkieren auf Buttons.** `-webkit-tap-highlight-color: transparent` (nur zusammen mit eigenem `:active`), `touch-action: manipulation`, `user-select: none` nur auf Controls, nie auf `body`.
Quelle: MN §2, §5, §8, WIG Touch.

**T6 (M) Scroll-Verkettung in Sheets und Modalen gestoppt** (`overscroll-behavior: contain`). Seitenweites `overscroll-behavior: none` nur bei App-Shells mit eigenen Scroll-Containern (W13).
Quelle: MN §6, WIG Touch.

**T7 (H) Jede Geste hat eine Tap- und Tastatur-Alternative.** Swipe-to-delete, Drag-to-reorder, Pull-to-dismiss: zusätzlich Button oder Menüeintrag.
Quelle: A11Y 2.5.7, WIG Touch, UDA 10.

**T8 (M) Sheets lassen sich wegwischen und haben einen Schließen-Button.** Wischen folgt dem Finger 1:1, entscheidet nach Distanz oder Geschwindigkeit (> ca. 0,11 px/ms).
Quelle: UDA 10, EMIL Gestures, APL §2.

**T9 (M) Primäraktion im Daumenbereich.** Auf Mobile liegt die Hauptaktion unten (mittig erreicht sie linke und rechte Hand auch auf großen Geräten) oder ist als fixe Leiste erreichbar; häufig genutzte Aktionen (Hinzufügen) nie allein oben in der Ecke, selten genutzte (Export, Einstellungen) dürfen oben bleiben; eine fixe Leiste verdeckt nie den fokussierten Inhalt (A11Y 2.4.11).
Quelle: SU Mobile (Sticky CTA), A11Y 2.4.11.

**T10 (H) Systemschriftgröße wird respektiert.** Web: Zoom bis 200 % ohne Verlust; RN: kein globales `allowFontScaling={false}`, höchstens `maxFontSizeMultiplier` an engen Stellen; Flutter: kein fixer `TextScaler.noScaling`. Layout wächst mit (keine festen Höhen um Text).
Prüfen: Größte Systemschrift bzw. 200 % Zoom: abgeschnittener Text, überlappende Elemente?
Quelle: APL §15, A11Y 1.4.4, BU Environment.

**T11 (M) Wisch-Gesten folgen dem Finger, zählen den Flick und vollenden sich selbst.** Gilt für Karten, Listenzeilen, Toasts, Sheets und die Zurück-Geste von der Bildschirmkante. (1) Das Element folgt dem Finger ohne Verzögerung (M11). (2) Beim Loslassen entscheidet Tempo oder Strecke: ein kurzer, schneller Flick (ab ca. 0,11 px/ms wie in T8) zählt als Wischen, auch wenn die Strecke kurz war; langsam gezogen entscheidet die Strecke (Richtwert: mehr als die Hälfte der Elementbreite bzw. -höhe). (3) Ist entschieden, läuft die Bewegung von selbst zu Ende, mit dem Tempo des Loslassens (M11): das Element fliegt weiter hinaus bzw. kehrt per Spring zurück; es springt nie ruckartig zurück, wenn die Schwelle erreicht war. (4) Löscht oder verwirft die Geste etwas, gilt Z5; jede Geste hat eine Tap-Alternative (T7).
Prüfen: Karte langsam knapp über die Hälfte ziehen und loslassen: verlässt sie den Bildschirm von selbst? Kurz und schnell flicken (unter der Hälfte): zählt es? Langsam bis etwa ein Drittel ziehen und loslassen: kehrt sie weich zurück? Beim Ziehen: ist ein Abstand zwischen Finger und Element (Verzögerung) zu sehen? Befund.
Quelle: R59, R65, T8, M11 (Schwellen: T8 belegt, Hälfte Praxis).

**T12 (M) Führt eine Listenzeile oder Karte zu genau einem Ziel, ist die ganze Fläche die Trefferfläche,** nicht nur ein kleiner "Ansehen"-Link am Rand. Web: ein echtes `<a>` um den Namen, per `::after { position: absolute; inset: 0 }` über die Zeile gestreckt (Zeile `position: relative`); Hover und Fokus zeigen sich an der ganzen Zeile, ein Chevron darf den Weg andeuten. Kein `onClick` auf `div` oder `tr` als einziger Weg (A2, N5). Ausnahmen: Hat die Zeile eigene Bedienelemente (Checkbox, Menü, Button), bleiben das getrennte Ziele, die über der gestreckten Fläche liegen (`position: relative; z-index: 1`) und nie im `<a>` stehen (HTML verbietet interaktive Inhalte darin). Müssen Werte markiert und kopiert werden (Datentabelle mit Nummern oder Adressen), wird nur die Namenszelle verlinkt, weil die gestreckte Fläche das Markieren verhindert.
Prüfen: Auf eine leere Stelle der Zeile klicken: öffnet sich das Ziel? Mit Tab: ein Fokusschritt je Zeile plus je eigenem Bedienelement? Ist der Linkname der Name des Eintrags und nicht der ganze Zeileninhalt? Lässt sich Text markieren, den Nutzer kopieren wollen?
Quelle: R92, HTML Living Standard (Inhaltsmodell von `a`), Inclusive Components "Cards" (gestrecktes Pseudo-Element und seine Grenze beim Markieren).

---

## N. Navigation und Entscheidungen

**N1 (H) Eine Hauptaktion pro Screen.** Sie ist visuell am stärksten (Füllung, Farbe, Größe); keine zwei Buttons gleich gewichtet nebeneinander. Sekundäres als Outline/Text-Button.
Prüfen: Screenshot: Lässt sich in 1 s sagen, was die Hauptaktion ist? Zwei gefüllte Buttons in derselben Gruppe: Befund.
Quelle: R17 (Hick's Law), APL §16 Simplicity, ON One Goal.

**N2 (M) Erweiterte Optionen versteckt, bis sie gebraucht werden** (Progressive Disclosure). Nicht relevante Optionen gar nicht zeigen statt deaktiviert.
Quelle: R17, APL §16, SU Use Case.

**N3 (M) Wegfindung.** Jeder Screen beantwortet: Wo bin ich (Titel, aktiver Tab), wohin kann ich, wie komme ich zurück. Kein Screen ohne Zurück oder Schließen.
Quelle: APL §16 Wayfinding, A11Y 2.4.2/2.4.8.

**N4 (M) Konkrete Labels.** Buttons nennen die Aktion ("Mahlzeit speichern", nicht "Weiter"/"OK"); Navigation nennt Inhalte.
Quelle: WIG Content, APL §16.

**N5 (M) Web: Zustand in der URL.** Filter, Tabs, Paginierung, offene Detailansicht per URL teilbar und mit Zurück-Taste erreichbar. Navigation über `<a>`/`<Link>`, nie `onClick` mit `router.push` auf einem `div`.
Quelle: WIG Navigation.

**N6 (M) Konsistenz.** Gleiche Aktion, gleiches Label, gleicher Ort, gleiches Verhalten auf allen Screens.
Quelle: APL §16 Familiarity, A11Y 3.2.3/3.2.4.

**N7 (M) Onboarding: erster Erfolg ohne Umweg.** Kein Pflicht-Tutorial vor dem Kern; Touren höchstens 3 bis 5 Schritte, jederzeit überspringbar, nicht automatisch wiederholt, aber manuell wieder aufrufbar (RT3).
Quelle: ON.

**N8 (M) Gewohnte Muster vor eigenen (Jakob's Law).** Warenkorb oben rechts, Logo links führt zur Startseite, Suche mit Lupe, Einstellungen mit Zahnrad, Plattform-Navigation (Tab-Bar unten auf iOS, Zurück-Geste und Predictive Back auf Android). Abweichung nur mit Grund. Vor dem Bauen eines üblichen Screens (Kasse, Einstellungen, Posteingang) denselben Screen in zwei bis drei ausgelieferten Produkten ansehen und übernehmen, was alle gleich lösen (etwa Gesamtbetrag direkt beim Bestell-Button, für Verbraucher ohnehin CV2). Verbreitung rechtfertigt nie ein Muster aus `verboten.md`.
Quelle: R32, APL §16 Familiarity, R92.

**N9 (M) Inhalte in Häppchen (Chunking):** lange Formulare in Abschnitte oder Schritte, Zahlen gruppiert (IBAN, Telefon, Kartennummer in Blöcken), Listen mit Zwischenüberschriften. Keine starre "höchstens 7 Menüpunkte"-Regel (Mythos, `mythen.md`).
Quelle: R32, NNG.

**N10 (M) Tap auf den aktiven Tab führt nach oben.** Tippt jemand in der mobilen Tab-Leiste den bereits aktiven Tab an, scrollt dessen Inhalt an den Anfang; liegt der Nutzer tiefer im Stack dieses Tabs, geht er zuerst zur Wurzel des Tabs. Praxis: verbreitete iOS-Konvention; eine ausdrückliche Vorgabe in den Plattformrichtlinien wurde nicht gefunden.
Prüfen: Liste scrollen, aktiven Tab antippen: Sprung an den Anfang? In eine Detailansicht gehen, aktiven Tab antippen: Rückkehr zur Wurzel des Tabs?
Quelle: R65, N8.

**N11 (M) Wiedererkennen statt Erinnern.** Was der Nutzer wählen kann, steht zur Auswahl da, statt aus dem Gedächtnis getippt zu werden: zuletzt verwendete Einträge, Vorschläge, Suche mit Autovervollständigung, sichtbare Optionen statt Kürzel. Was ein Schritt braucht, steht im Schritt selbst, z. B. (Praxis) Passwortregeln am Feld, Bestellsumme im Zahlungsschritt, Originalnachricht beim Antworten, Referenzwert neben dem Eingabefeld. Kein Wechsel auf einen anderen Screen, nur um nachzusehen.
Prüfen: Muss der Nutzer in einem Flow einen Wert von einem früheren Screen abschreiben oder sich merken (Bestellnummer, Code, Regel)? Befund. Freitextfeld für eine Auswahl aus bekannter, kurzer Liste: Befund.
Quelle: R70, NNG (Memory Recognition and Recall, Heuristik 6; nur der Grundsatz, Beispiele Praxis).

**N12 (M) Höchstens ein Dialog zur Zeit.** Kein Modal öffnet ein weiteres Modal. Ein Teilschritt kommt in denselben Dialog (Auswahlfeld mit Vorschlägen und Chips, aufklappender Abschnitt, Schritt mit "Zurück") oder die Aufgabe bekommt eine eigene Seite. Ausnahmen: die Rückfrage, bevor beim Schließen Eingaben verloren gehen (Z5), und Dialoge des Systems (Dateiauswahl, Berechtigung, Zahlungsbestätigung). Popover, Menü oder Combobox im Dialog sind kein zweites Modal.
Prüfen: Jeden Button im Dialog auslösen: Liegt danach ein zweites Overlay mit eigener Abdunklung darüber? Befund. Esc schließt immer nur die oberste Ebene.
Quelle: R92, Apple HIG "Modality" (ein Modal schließen, bevor das nächste erscheint).

---

## L. Laden und gefühlte Geschwindigkeit

**L1 (H) Inhalt lädt mit Skeleton in Inhaltsform, nicht mit zentralem Spinner.** Skeleton hat die Maße des echten Inhalts (kein Layout Shift): Zeilenzahl, Bildformat und Abstände entsprechen dem, was kommt, sodass beim Eintreffen nichts springt. Spinner nur für Aktionen (im Button) und unbestimmte Kurzvorgänge; ein einzelnes Modul fester Größe (Karte, Video) darf einen Spinner in seiner eigenen Fläche zeigen (W22). Skeleton gilt für Wartezeiten bis ca. 10 s; dauert es länger oder ist der Fortschritt messbar (Upload, Export, Import), zeigt ein Fortschrittsbalken Prozent bzw. Restzeit (FO17). Animation dezent: Shimmer von links nach rechts (Richtwert ca. 1,5 bis 2 s pro Durchlauf) oder dezentes Pulsieren, kein hektisches Blinken (Praxis); bei Reduced Motion statisch (M7).
Prüfen: Netz drosseln, Screen öffnen: Spinner mitten im Inhalt (`ActivityIndicator`, `CircularProgressIndicator`, `<Spinner/>`) als einziger Ladezustand beim Laden einer ganzen Seite bzw. eines ganzen Screens ist ein Befund **H**; bei einem Teilbereich oder kurzer Wartezeit (ca. 2 bis 10 s, NN/g hält Spinner dort für passend) höchstens **M** oder Hinweis. Layout-Sprung beim Eintreffen der Daten: Befund. Netz so drosseln, dass das Laden länger als 10 s dauert: läuft das Skeleton weiter, ohne Fortschritt oder Hinweis? Befund (spätestens das Timeout aus E3 beendet es).
Ein Ladevorgang zeigt einen Platzhalter, vom Start bis zum Inhalt: keine Folge aus Spinner, anders geformtem Skeleton und Inhalt, und nie den Empty State (E1) oder "0 Einträge", bevor die Antwort da ist (**H**, weil es etwas Falsches behauptet). Unabhängige Bereiche dürfen je ihren eigenen Platzhalter haben und einzeln eintreffen; bereits bekannte Daten bleiben stehen (L3).
Prüfen: Netz drosseln, Screen neu laden und aufnehmen: Erscheinen nacheinander verschiedene Platzhalter oder kurz "Noch keine Einträge"? Befund. Im Code: Der Leerzweig prüft auch, dass das Laden beendet ist (`!isLoading && items.length === 0`), nicht nur die Länge.
Quelle: R01 (Skeleton), UDA 1, R24, BU States, R71, NNG Skeleton Screens 101 (unter 10 s, darüber Fortschrittsbalken; Animation Praxis, W22), R92.

**L2 (M) Unter ca. 200 ms nichts zeigen.** Inhalts-Ladeindikatoren (Skeleton, Spinner) erst nach Verzögerung oder mit Mindestdauer, damit nichts flackert. Gedrückt-Zustand und Sperre (Z1, Z2) kommen trotzdem sofort; nur der Spinner im Button darf verzögert erscheinen.
Quelle: UDA 1.

**L3 (H) Bekanntes sofort zeigen (Stale-while-revalidate).** Zurücknavigieren zeigt die letzten Daten sofort und aktualisiert im Hintergrund; kein Ladezustand bei jedem Tab-Wechsel.
Quelle: UDA 6.

**L4 (M) Suche entprellt (ca. 250 bis 300 ms), gleiche Requests nicht doppelt,** unabhängige Requests parallel, lange Listen paginiert oder virtualisiert (ab ca. 50 Einträgen), KI-Antworten gestreamt.
Quelle: R24, WIG Performance.

**L5 (M) Bilder mit festen Maßen bzw. `aspect-ratio` und Platzhalter;** below the fold lazy, LCP-Bild priorisiert.
Quelle: UDA 8, WIG Images.

**L6 (M) Pull-to-Refresh oder Aktualisieren-Weg** auf Listen mit Serverdaten (Mobile).
Quelle: Plattformkonvention; MN §6 (nicht kaputtmachen).

**L7 (M) Pull-to-Refresh antwortet in drei Schritten.** (1) Der Indikator erscheint, sobald der Finger zieht, und folgt ihm (M11; Gestenfeedback, nicht von der Verzögerung in L2 betroffen); über der Schwelle löst das Loslassen aus, davor bricht es ab. (2) Nach dem Laden steht sichtbar, wann zuletzt aktualisiert wurde ("Gerade aktualisiert", "Aktualisiert vor 2 Min.", E8), auch wenn nichts Neues kam. (3) Neue Einträge gleiten ein oder sind markiert, statt dass die Liste still ausgetauscht wird (M13); schlägt der Abruf fehl, bleibt die alte Liste stehen und eine Meldung mit "Erneut versuchen" erscheint (E2).
Prüfen: Liste ziehen: Indikator in höchstens 100 ms (Z1)? Nach dem Ende ein Zeitstempel sichtbar? Neue Einträge erkennbar? Netz aus und ziehen: alte Liste plus Meldung?
Quelle: R58, L6, E2, E8, M13 (Schwelle und Fehlerfall Praxis).

---

## E. Leer-, Fehler- und Extremzustände

**E1 (H) Jede Liste hat einen Empty State:** erklärt den Bereich, zeigt eine Hauptaktion zum ersten Eintrag. Leere Suche hat einen eigenen Text ("Nichts gefunden für …") mit Ausweg.
Prüfen: Testfall 0 Einträge. RN `FlatList` ohne `ListEmptyComponent`, `.map()` ohne Leerzweig: Befund.
Quelle: ON Empty States, WIG Content, BU Collections.

**E2 (K) Fehlerzustand für jeden Datenabruf** mit verständlichem Text und "Erneut versuchen". Nie rohe Fehlermeldungen (`TypeError…`, Postgres-Codes) zeigen.
Prüfen: Testfall Netz aus bzw. Server-Fehler.
Quelle: BU States, WIG Content.

**E3 (H) Offline erkennbar.** Ohne Netz sagt die App das, statt endlos zu laden; Eingaben gehen nicht verloren. Jeder Abruf hat ein Timeout (benannte Konstante im Code, Wert begründet) und endet danach im Fehlerzustand mit "Erneut versuchen" (E2), nie in einem endlos laufenden Ladezustand.
Prüfen: Antwort hängen lassen (Proxy oder gedrosseltes Netz, Verbindung bleibt offen): erscheint nach der Timeout-Zeit der Fehlerzustand statt eines endlos laufenden Skeletons oder Spinners? Konstante im Code finden und die Frist im Test abwarten.
Quelle: R24 (schlechtes Netz testen), R68 (Timeouts; im Reel für externe API-Aufrufe, hier auf jeden Abruf der Oberfläche übertragen).

**E4 (H) Lange Texte brechen nichts.** `min-width: 0` an Flex-Kindern mit Text, `overflow-wrap: anywhere` bei E-Mails/URLs, `flex-shrink: 0` an Icons/Avataren/Aktionen. RN: `numberOfLines` plus `flexShrink: 1`; Flutter: `Expanded`/`Flexible` plus `overflow: TextOverflow.ellipsis`. Entscheidung je Feld: umbrechen, Ende kürzen, Mitte kürzen, klemmen; Zahlen und Beträge nie kürzen. Dateinamen, Pfade, URLs, IDs und Hashes in der Mitte kürzen, damit Endung, Version und das unterscheidende Ende sichtbar bleiben (`Q3 Board Deck … v12.pdf`); Titel und Beschreibungen am Ende. Der volle Text bleibt erreichbar (Tooltip bzw. `title`, Detailansicht, zugänglicher Name). Web hat keine CSS-Kürzung in der Mitte: Anfang mit `text-overflow: ellipsis` plus festes Ende in eigenem Element mit `flex-shrink: 0`; RN `ellipsizeMode="middle"` (einzeilig); Flutter eigene Kürzung.
Prüfen: Extremdatensatz aus `verifikation.md` laden. Zwei lange Dateinamen, die sich nur in Version oder Endung unterscheiden: sind sie in der Liste unterscheidbar? Sonst Befund.
Quelle: BU (CATALOG: Dateiname, URL, UUID), WIG Content, R73.

**E5 (M) Zahlen und Plural korrekt.** "1 Eintrag"/"2 Einträge" über `Intl.PluralRules` oder getrennte Strings; Tausendertrennzeichen und Dezimalkomma über `Intl.NumberFormat('de-AT')`; nie `NaN`, `undefined`, `null`, `0.30000000000000004` sichtbar.
Quelle: BU Numbers, WIG Locale.

**E6 (N) Wechselnde Zahlen mit Tabellenziffern** (`tabular-nums`, RN `fontVariant: ['tabular-nums']`, Flutter `FontFeature.tabularFigures()`).
Quelle: UDA 16, WIG Typography.

**E7 (M) Fehlende Optionalfelder hinterlassen keine Lücken** (kein verwaistes "—" oder leere Zeile), fehlende Bilder haben Fallback (Initialen, Icon).
Quelle: BU.

**E8 (M) Zeit korrekt.** Relative Zeit über `Intl.RelativeTimeFormat`, ab ca. einer Woche absolutes Datum; Tagesgrenzen in der Zeitzone des Nutzers (Mitternacht!).
Quelle: BU Time, WIG Locale.

---

## A. Barrierefreiheit (Pflichtteil; Vollaudit über `accessibility`)

**A1 (K) Sichtbarer Fokus.** Nie `outline: none`/`outline-none` ohne `:focus-visible`-Ersatz mit mindestens 3:1 Kontrast. Fokus wird nicht von Sticky-Elementen verdeckt.
Prüfen: Tastatur-Durchlauf (Tab) über den ganzen Screen: Fokus jederzeit sichtbar?
Quelle: A11Y 2.4.7/2.4.11, WIG Focus.

**A2 (K) Alles per Tastatur bedienbar, logische Reihenfolge, keine Falle.** Echte `<button>`/`<a>` statt `div onClick`; Modale halten den Fokus und geben ihn beim Schließen an den Auslöser zurück; Esc schließt.
Quelle: A11Y 2.1.1/2.1.2/2.4.3, WIG.

**A3 (K) Jedes Bedienelement hat einen Namen und eine Rolle.** Icon-Buttons: `aria-label` bzw. `accessibilityLabel`/`role="button"` bzw. Flutter `Semantics(label:)`/`tooltip:`. Dekorative Icons versteckt (`aria-hidden`, `accessible={false}`, `ExcludeSemantics`). Sichtbarer Text ist im Namen enthalten (2.5.3).
Quelle: A11Y 4.1.2, WIG.

**A4 (K) Kontrast:** Text 4,5:1, großer Text (ab 24 px bzw. 18,66 px fett, W14) 3:1, UI-Elemente (Feldrahmen bzw. Feldfläche gegen den Hintergrund, Checkbox-Rand, Icon-Buttons) und Fokusring 3:1. Auch Placeholder, deaktivierte Labels mit Inhalt, Text auf Bildern und Glas-Flächen.
Quelle: A11Y 1.4.3/1.4.11, APL §12.

**A5 (H) Statusmeldungen werden angesagt.** Toasts, Inline-Fehler, "Gespeichert": `role="status"`/`aria-live="polite"`, Fehler `role="alert"`; RN `accessibilityLiveRegion` (Android) bzw. `AccessibilityInfo.announceForAccessibility`; Flutter `SemanticsService.announce`.
Quelle: A11Y 4.1.3, WIG.

**A6 (H) Zustände sind programmatisch gesetzt:** `aria-pressed`, `aria-expanded`, `aria-selected`, `aria-busy`, `disabled`; RN `accessibilityState={{ selected, disabled, busy, checked }}`.
Quelle: A11Y 4.1.2.

**A7 (H) Zoom nicht gesperrt, Reflow bei 320 px ohne horizontales Scrollen.**
Quelle: A11Y 1.4.4/1.4.10, MN Hard Rule 4.

**A8 (M) Bilder mit Inhalt haben Alternativtext, Seiten einen Titel und `lang`.**
Quelle: A11Y 1.1.1/2.4.2/3.1.1.

---

## M. Motion (Vollreview über `review-animations`)

**M1 (H) Bewegung hat einen Zweck** (Orientierung, Zustand, Feedback, Erklärung); Aktionen, die 100-mal am Tag oder per Tastatur passieren, animieren nicht.
Quelle: EMIL, RA 1/2.

**M2 (H) Dauer:** Press-Feedback 100 bis 160 ms, Tooltip 125 bis 200 ms, Dropdown 150 bis 250 ms, Modal/Drawer 200 bis 500 ms, sonstige UI unter 300 ms. Exit 20 bis 35 % kürzer als Enter (W5, W6).
Quelle: EMIL, R10, MD timing.

**M3 (H) Easing:** Ein- und Ausblenden `ease-out` mit starker Kurve (`cubic-bezier(0.23, 1, 0.32, 1)`), Bewegung auf dem Screen `ease-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`), nie `ease-in` auf UI (W4). `linear` nur für gleichförmige Dauerbewegung (Spinner, Fortschrittsbalken, Marquee, Halten-zum-Bestätigen), nie für Ein- und Ausblenden oder Bewegung von A nach B.
Quelle: EMIL, RA 3, R10, R72.

**M4 (M) Nie aus `scale(0)`.** Start bei 0,9 bis 0,97 plus Opacity; Popover bei 0,95 aus dem Auslöser (`transform-origin` am Trigger), Modale zentriert. Press-Feedback `scale(0.97)` (W8). Schließen kehrt das Öffnen um: gleicher Ursprung, gleiche Richtung zurück (Menü schrumpft in seinen Button, Sheet gleitet nach unten weg), nur kürzer nach M2; kein Menü, das aus dem Button wächst und nach oben wegfliegt.
Prüfen: Menü bzw. Popover öffnen und schließen: wächst es aus dem Auslöser und kehrt dorthin zurück? Exit-Dauer kürzer als Enter?
Quelle: EMIL, R10, RA 5, R72.

**M5 (M) Nur `transform` und `opacity` animieren;** nie `transition: all`.
Quelle: EMIL, WIG Animation, RA 7.

**M6 (H) Unterbrechbar:** Zustandswechsel per Transition oder Spring vom aktuellen Wert, nicht per Keyframe von vorn; Eingaben während einer Animation werden nie blockiert.
Quelle: APL §3, EMIL, UDA 11.

**M7 (H) `prefers-reduced-motion` respektiert:** Bewegung entfällt, Überblendungen bleiben (W12). RN: `AccessibilityInfo.isReduceMotionEnabled` bzw. Reanimated `useReducedMotion`/`ReduceMotion.System`; Flutter `MediaQuery.disableAnimationsOf`.
Quelle: A11Y 2.3, APL §14, EMIL, UDA.

**M8 (M) Springs ohne Bounce als Standard;** Bounce (bis ca. 0,2) nur nach Gesten mit Schwung (Flick, Drag-Release) (W10).
Quelle: APL §4, R10, EMIL.

**M9 (N) Listen-Stagger 30 bis 80 ms pro Eintrag, Gesamtdauer unter 500 ms,** blockiert keine Interaktion.
Quelle: EMIL, R10 (30 ms), MD.

**M10 (H) Endlos- oder Autoplay-Bewegung über 5 s pausierbar,** nichts blinkt öfter als 3-mal pro Sekunde.
Quelle: A11Y 2.2.2/2.3.1, WIG.

**M11 (M) Was am Finger hängt, wird nicht getweent.** Drag, Slider, Sheet folgen dem Zeiger 1:1 ohne Easing; erst beim Loslassen übernimmt eine Spring mit der Wurfgeschwindigkeit. Über Grenzen hinaus Rubber-Band statt hartem Stopp; Slider-Griff darf sich beim Ziehen leicht strecken (ca. 12 %).
Quelle: R10, APL §2/§3, EMIL.

**M12 (N) Zustandswechsel lesbar machen:** Icons per Crossfade mit leichter Skalierung (0,9 bis 1) und Blur wechseln statt hart zu tauschen; Erfolg mit kurzem Puls bestätigen; geteilte Elemente zwischen Screens als Shared-Element- bzw. View-Transition (eine Karte öffnet sich aus ihrer Position zur Detailansicht, damit der Nutzer den Ort nicht verliert). Marketing-Reveals unter 1 s, ganze Szenen knapp über 1 s; Produkt-UI bleibt bei M2.
Quelle: R10, R34, R55, W6.

**M13 (M) Listen schließen Lücken weich.** Ein gelöschter Eintrag blendet aus (Opacity, leicht verkleinert), danach rücken die übrigen per Layout-Animation nach, statt zu springen; Undo nach Z5. Ebenso beim Einfügen und Umsortieren; beim Drag-and-drop weichen die übrigen Einträge schon während des Ziehens aus, nicht erst nach dem Loslassen. Undo setzt den Eintrag an seinen alten Platz zurück, nicht ans Listenende. Web: FLIP bzw. `motion` `layout`/`AnimatePresence`, View Transitions; RN: Reanimated `exiting`/`layout`, `LayoutAnimation`; Flutter `AnimatedList`.
Prüfen: Eintrag in der Mitte löschen: springen die Nachbarn ohne Übergang? Befund. Eintrag ziehen: machen die Nachbarn schon vor dem Loslassen Platz? Löschen und Rückgängig: kehrt der Eintrag an seine alte Position zurück?
Quelle: R43, R55.

**M14 (M) Richtung und Fehler sind Bewegung, nicht nur Farbe.** Schritte im Stepper oder Wizard gleiten in Laufrichtung (vor: von rechts, zurück: von links) statt zu überblenden. Falsches Passwort bzw. abgelehnter Code: Feld schüttelt kurz horizontal (ca. 360 ms, abklingend 0, −10, 10, −6, 6, −3, 0 px) zusätzlich zu Rot und Fehlertext (FO3); bei Reduced Motion nur Farbe und Text (M7).
Quelle: R50.

**M15 (M) Akkordeons öffnen auf echte Höhe, nicht per Sprung.** Web, überall lauffähig: `grid-template-rows: 0fr → 1fr` mit Transition; zusätzlich `:root { interpolate-size: allow-keywords }` für Transition auf `height: auto` (Stand 11/2026 nur Chromium, anderswo springt es ohne Schaden), `<details>` per `::details-content` (Baseline 2025). Kein `max-height: 9999px`-Trick (falsches Timing).
Quelle: R50.

**M16 (N) Theme-Wechsel ohne Transition-Gewitter.** Während Hell/Dunkel umschaltet, alle Transitions für einen Frame aus (`.theme-switching * { transition: none !important }`), sonst blenden hunderte Elemente gleichzeitig unterschiedlich schnell um.
Quelle: R50.

**M17 (N) Hervorhebungen wandern, Kennzahlen zählen.** Ein Auswahlmarker (Tab-Indikator, Segment-Pille, aktive Navigation) gleitet zum neuen Ziel, statt zu springen (Dauer nach M2; bei Tastaturbedienung und hochfrequenten Wechseln entfällt die Bewegung nach M1). Ein Zähler oder eine Kennzahl, die sich durch eine Aktion ändert (Warenkorbzähler, Streak, Dashboard-Wert), zählt vom alten zum neuen Wert (Tabellenziffern E6, als Badge Z11); Screenreader hören nur einmal den Endwert (A5), bei Reduced Motion wechselt der Wert direkt (M7). Preise und Beträge, die bezahlt werden, wechseln ohne Zählanimation und sind sofort exakt (eigene Schutzregel, Praxis; CV2, CV3).
Prüfen: Tab wechseln: gleitet der Marker (Transition vorhanden) oder springt er? Menge ändern: zählt der Zähler, wird nur der Endwert angesagt, und steht der Preis ohne Zählen sofort da?
Quelle: R55 (Praxis).

**M18 (N) Klickbare Karten heben sich beim Hover kaum merklich.** Vergrößerung 1 bis 2 %, dazu ein etwas tieferer Schatten, ca. 300 ms mit sofort anlaufender Kurve. Vorbild Apple Store (gemessen 25.12.2026, alle 80 Karten): `scale(1.01)`, `0.3s cubic-bezier(0, 0, .5, 1)`, Schatten von `2px 4px 12px rgb(0 0 0 / .08)` auf `2px 4px 16px rgb(0 0 0 / .16)`. Ab etwa 5 % springt die Karte und Text wird unscharf. Nur mit Zeiger (Z8), derselbe Zustand bei Tastaturfokus (A1). Karten ohne Klickziel bekommen keinen Hover-Effekt.
Prüfen: `hover:scale-105` oder größer auf Karten ist ein Befund; ebenso Hover-Anhebung auf Karten, die nirgends hinführen.
Quelle: R80, eigene Messung auf apple.com/store.

---

## X. Texte und Mikrocopy

**X1 (M) Ladetexte mit Verb und Auslassungszeichen:** "Wird gespeichert…", "Lädt…" (echtes "…", nicht "...").
Quelle: WIG Typography.

**X2 (H) Fehlertexte sagen, was passiert ist und was jetzt zu tun ist,** ohne Schuldzuweisung und ohne Fachjargon. "Keine Verbindung. Deine Eingabe ist gespeichert, wir senden sie, sobald du online bist." statt "Network Error".
Quelle: WIG Content, SU.

**X3 (M) Eine Anrede, eine Sprache, ein Ton** im ganzen Produkt (du oder Sie, nicht gemischt); keine englischen Reste in deutscher UI ("Loading…", "Submit").
Quelle: APL §16 Familiarity, A11Y 3.2.4.

**X4 (M) Buttons und Links benennen das Ergebnis** (N4); keine "Hier klicken"-Links.
Quelle: WIG Content, A11Y 2.4.4.

**X5 (N) Typografie:** typografische Anführungszeichen („…“), geschützte Leerzeichen zwischen Zahl und Einheit (`72&nbsp;kg`), Überschriften `text-wrap: balance`, Absätze `text-wrap: pretty`.
Quelle: WIG Typography, UDA 17.

**X6 (N) Keine Platzhalter-Reste:** kein "Lorem ipsum", kein "Vite + React" im Tab-Titel, kein Standard-Favicon, eigene 404-Seite (LA1 bis LA4).
Quelle: R36, LA.

**X7 (M) Kein Template-Ton:** Headlines und Buttons ohne "Revolutionize", "Supercharge", "Unlock", "All-in-one", "Seamless", keine Emoji als Icons, keine Funkel-Symbole. Konkrete Aussage statt Superlativ. Für das Aussehen siehe `design-unslop`.
Quelle: globale Anti-Slop-Regel, WD19.

---

## Q. Quality of Life (Politur, die man erst merkt, wenn sie fehlt)

Vollständige Umsetzung je Detail in `ux-details-audit`, falls installiert. Hier die Mindestmenge.

**Q1 (M) Optimistic Updates mit Rollback (Z4) und Stale-while-revalidate (L3)** für alles Häufige; Prefetch bzw. Pre-Rendering der wahrscheinlich nächsten Route (Hover/Viewport-Prefetch).
Quelle: R35, UDA 2/6.

**Q2 (M) Power-User-Wege in Web-Apps mit vielen Aktionen:** Befehlspalette (`Strg/⌘ + K`), sichtbare Tastenkürzel-Hinweise in Menüs und Tooltips, `/` fokussiert die Suche, `Esc` schließt.
Quelle: R35, UDA.

**Q3 (M) Verschachtelte Hover-Menüs mit Safe Triangle** (diagonale Mausbewegung zum Untermenü schließt es nicht), alternativ kurze Schließverzögerung (ca. 300 ms).
Quelle: R35 (Amazon Mega-Menü).

**Q4 (N) Kontinuierliche Ecken (Squircle) für große Radien** auf Apple-nahen Oberflächen (`corner-shape: squircle` mit Fallback bzw. SVG-Maske); innere Radien nach Q11.
Quelle: R30, R35, UDA.

**Q5 (N) Listenende fühlt sich wie ein Ende an:** Overscroll-Bounce bzw. Glow nicht abschalten (außer W13-App-Shell), Ladeende sichtbar ("Alle 42 Einträge geladen").
Quelle: R30.

**Q6 (M) Einmalcodes per Autofill** (`autocomplete="one-time-code"`, Android SMS Retriever / iOS `textContentType="oneTimeCode"`), Code-Eingabe als ein Feld mit Einfügen, nicht sechs Einzelfelder ohne Paste.
Quelle: R35, FO7, FO8.

**Q7 (N) Bilder mit Platzhalter** (BlurHash/LQIP in Bildform) statt grauem Kasten oder Sprung (L5).
Quelle: R35.

**Q8 (M) Idempotency Keys für alles, was Geld kostet oder Daten anlegt** (Z2, CV21).
Quelle: R35, UDA 19.

**Q9 (N) Tooltips: nur der erste wartet.** Erster Tooltip nach ca. 400 bis 600 ms Verweilzeit; ist einer offen, erscheinen benachbarte sofort und ohne Animation, bis der Zeiger die Gruppe verlässt. Zulässige Variante in einer Werkzeugleiste: ein einziger Tooltip gleitet zum nächsten Button (unter 200 ms, Text sofort lesbar).
Quelle: R50, EMIL, R81.

**Q10 (N) Scrollbereiche zeigen, dass es weitergeht.** Horizontale Leisten und Listen mit abgeschnittenem Inhalt bekommen an der Kante eine weiche Ausblendung (`mask-image: linear-gradient(...)`) oder einen angeschnittenen nächsten Eintrag, statt hart abzuschneiden. Die Ausblendung verschwindet am Ende.
Quelle: R51.

**Q11 (N) Verschachtelte Rundungen sind konzentrisch.** Eine gerundete Fläche in einer gerundeten Fläche teilt sich den Kreismittelpunkt der Ecke mit ihr: innerer Radius = äußerer Radius minus Rand minus Innenabstand (Karte 12, Rand 1, Abstand 4: Button 7). Bei sehr großem Innenabstand nicht unter den halben äußeren Radius gehen (Richtwert); voll gerundete Pillen sind ausgenommen. Derselbe Radius an beiden Ebenen lässt die Lücke an den Ecken größer wirken als an den Seiten.
Prüfen: Radien per `getComputedStyle` lesen: weicht der innere Radius um mehr als 1 px von `max(R - Rand - Abstand, R / 2)` ab (z. B. `rounded-xl` in `rounded-xl` bei 4 px Abstand), ist das ein Befund.
Quelle: R62, R51; Radius minus Abstand belegt (Cloud Four, 30 seconds of code), der Randterm folgt aus derselben Geometrie, die Untergrenze (halber Radius) stammt nur aus R62 (Richtwert, nicht belegt).
