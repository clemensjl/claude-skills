# Mythen und Reel-Behauptungen, die nicht als Regel gelten

Wird eine davon als Argument genannt (vom Auftraggeber, aus einem Reel, aus dem eigenen Wissen), gilt die Spalte "Stattdessen".

| # | Behauptung | Befund | Stattdessen | Quelle |
|---|---|---|---|---|
| Y1 | 3-Klick-Regel | Keine Daten: kein Zusammenhang zwischen Klickzahl und Erfolg; viele Aufgaben brauchen mehr Klicks und gelingen trotzdem | klare Pfade, Wegfindung (N3, WD22). Gilt nicht für RT1: Dort ist "höchstens 3 Klicks bis zur Kündigung" eine Fairness-Obergrenze, keine Usability-Regel | NNG 3-Click Rule |
| Y2 | "Nutzer scrollen nicht, alles muss above the fold" | Nutzer scrollen; 57 % der Betrachtungszeit oben, 74 % in den ersten zwei Screens | Wichtigstes oben, Scrollen einladen (WD17) | NNG Scrolling and Attention |
| Y3 | F-Muster ist das Ziel-Layout | F-Muster ist Symptom unstrukturierter Texte | Zwischenüberschriften, Layer-Cake (WD15) | NNG |
| Y4 | Menüs höchstens 7 ± 2 Punkte | Miller betrifft Kurzzeitgedächtnis, nicht sichtbare Menüs | Menügröße nach Inhalt und Label-Klarheit (N9) | NNG |
| Y5 | Hamburger ist gelernt, auch am Desktop | Versteckte Navigation am Desktop 27 % genutzt vs. 48 bis 50 % sichtbar | Navigation sichtbar (WD22) | NNG Hamburger Menus |
| Y6 | Auto-Carousels steigern Aufmerksamkeit | Banner-Blindheit, kaum gesehen | statische Abschnitte (WD23) | NNG Auto-Forwarding |
| Y7 | `100vh` = Bildschirmhöhe am Handy | ragt hinter die Browserleiste | `svh`/`dvh` (T4, WD17) | web.dev Viewport Units |
| Y8 | Dark Mode = invertieren, reines Schwarz ist am besten | bricht Kontrast und Elevation | eigene Palette (WD9, WD10) | MAT2/MAT3 |
| Y9 | "Jede Sekunde kostet genau X % Conversion" | keine feste Schwelle; Richtung stimmt (1 s → 3 s: Absprung +32 %, Google) | Budgets einhalten (WD25), keine Zahl versprechen | NNG, Google |
| Y10 | "Disabled-Button, bis alles gültig ist, ist Best Practice" | nicht fokussierbar, erklärt nichts | aktiv lassen, Fehler beim Absenden zeigen (W1) | WIG, R22 selbst |
| Y11 | "Kündigung erschweren senkt Churn" | verschiebt Churn, erzeugt Chargebacks, rechtswidrig (D11) | Wert und Pause (RT-F) | § 1a UWG, Praxis |
| Y12 | "Mehr Pushes = mehr Retention" | Anbieterkorrelation mit Selektionsbias | Frequenz begrenzen, Opt-out messen (RT11) | Airship (Korrelation) |
| Y13 | "Jahresabo senkt Churn um 51 %" | selektionsverzerrt (Bindungsfreudige buchen jährlich) | Jahresplan als ehrliche Option (RT22) | Herstellerzahl |
| Y14 | Reel: "1 MB pro Bild ist die Grenze" | grobe Faustregel; above the fold deutlich weniger | ≤ 200 KB above the fold, Budget 500 KB (WD27) | R41, web.dev |
| Y15 | Reel: "Abo-Preis sinkt monatlich, Kündigung setzt zurück" verdoppelt Bindung | nur Anekdote, keine Daten | als Hypothese testen, transparent vorab (RT23) | R42 |
| Y16 | Reel: "Fehlende Barrierefreiheit kostet 104.500 $" | US-Zahl, Clickbait; in der EU gilt seit 28.06.2025 der European Accessibility Act für viele B2C-Dienste | A-Regeln einhalten, Vollaudit `accessibility` | Ddi5_OkoiDa, EAA |
| Y17 | "48 % brechen wegen Zusatzkosten ab" | veraltete Baymard-Zahl | aktuell 40 % (Stand 10/2026) | Baymard |
| Y18 | Reel: "Fehler sofort beim Falschtippen zeigen: 22 % mehr Abschlüsse" | Die Zahl stammt aus einer kleinen Studie (A List Apart 2009, 22 Teilnehmer, sechs Formularvarianten): die beste Inline-Variante erzielte gegenüber Prüfung nur beim Absenden 22 % höhere Erfolgsrate und 22 % weniger Fehler. Die schnellste Zeitvariante war die Prüfung nach dem Verlassen des Felds; Baymard (01/2024) rät von Prüfung vor fertiger Eingabe ab | FO2: beim Verlassen prüfen, bei Korrektur sofort ausblenden, feste Längen bei erreichter Länge; keine Prozentzahl versprechen | ALA 2009, Baymard |
| Y19 | Reel: "Apple Pay bringt rund 10 % mehr Zahlungen (Stripe)" | Herstellerzahl mit Spannweite: Stripe nennt in einem A/B-Test (Sessions 2024) etwa 10 % Uplift, im Stripe-Blog (04/2025) im Schnitt +22,3 % Conversion bei Checkouts, für die Apple Pay verfügbar war (Holdback-Test über Händler); hängt von Zielgruppe, Gerät und Warenkorb ab | CV23: Express-Wallet anbieten, Wirkung im eigenen Shop messen, keine Zahl versprechen | Stripe Sessions, Stripe Blog (Hersteller) |
| Y20 | Reel: "0,1 s schneller = 8 % mehr Käufe" | Stammt aus "Milliseconds Make Millions" (Deloitte im Auftrag von Google, Daten von 55 bzw. Fifty-Five): Retail +8,4 %, Reise +10,1 % Conversion bei 0,1 s schnellerer mobiler Seite, aber nur, wenn jede Seite des Kaufpfads in vier Metriken je 0,1 s besser wird; Auftragsstudie, keine Garantie für den eigenen Shop | Budgets einhalten (WD25), keine Zahl versprechen (Y9) | Deloitte, web.dev |
| Y21 | Reel: "Ein entferntes optionales Feld brachte Expedia 12 Mio. $ im Jahr" | Nur Selbstauskunft (Expedia-Analytics-Chef Megibow 2010, von ZDNet berichtet), kein Test veröffentlicht. Ursache war das Feld "Company", in das Kunden den Namen ihrer Bank schrieben, worauf die Adressprüfung der Karte scheiterte; keine allgemeine Aussage über optionale Felder | CV16, FO10: nur abfragen, was gebraucht wird; Feldverwechslungen im Test suchen | Megibow (sekundär) |
| Y22 | Reel: "Mehrstufiges Anfrageformular: Conversion von 1,3 auf 8,2 %" | Nicht belegt: Der Originalartikel nennt (Stand 04/2026) 0,96 auf 8,1 %, eine ältere Fassung 1,3 auf 8,2 %; Eigenversuch auf der eigenen Seite (eine ältere Fassung nennt das Formulartool Leadformly) ohne Angabe zu Stichprobe oder Dauer | WD32 bleibt Praxis; Wirkung im eigenen Kontext messen, keine Zahl versprechen | Venture Harbour (Eigenangabe) |
