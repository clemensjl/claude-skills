---
name: ki-sichtbarkeit
description: Use when the user wants to know why a brand, product or website is or is not mentioned or cited in ChatGPT answers with web search, e.g. "warum empfiehlt ChatGPT uns nicht", "KI-Sichtbarkeit prüfen", "AI search ranking prüfen", "welche Seiten zitiert ChatGPT", "Fan-out-Queries", "ChatGPT Quellen auswerten", "wo müssen wir gelistet sein, damit KI uns empfiehlt". Evaluates the raw conversation JSON behind an answer (search queries, fetched pages, cited pages, discarded pages) and derives a ranked list of measures. For general AEO/GEO content work use ai-seo, for classic on-page SEO seo-audit, for structured data schema.
license: MIT
metadata:
  version: "0.2.0"
  status: "Abruf und Parser am 18.12.2026 gegen ein echtes ChatGPT-JSON getestet (ein Prompt)"
---

# KI-Sichtbarkeit (ChatGPT mit Websuche)

Klärt anhand der Rohdaten hinter einer Antwort, **warum** eine Marke oder Seite in ChatGPT vorkommt oder fehlt. Die Antwort selbst sagt dazu wenig. Das Konversations-JSON zeigt, welche Suchanfragen ChatGPT im Hintergrund gestellt hat (Query Fan-out), welche Seiten es abgerufen, welche es zitiert und welche es verworfen hat. Daraus folgt, auf welchen fremden Seiten man gelistet sein muss und welche eigenen Seiten für welche Anfragen fehlen.

Ergänzt `ai-seo`: Dieser Skill misst, `ai-seo` liefert die allgemeinen Regeln für extrahierbare Inhalte, llms.txt und Plattformvergleich. Strukturierte Daten: `schema`. Technischer Zustand der Seite: `seo-audit`.

## Vorbereitung

1. Marke, Domain und Wettbewerber festhalten.
2. 5 bis 10 Prompts festlegen, die echte Kunden stellen würden ("beste X für Y", "X Alternativen", "X vs Z", Problemfragen). Ein Prompt allein zeigt Zufall, erst mehrere zeigen Muster. Jeden Prompt in einem **neuen Chat mit Websuche** stellen, ohne Gedächtnis-Vorprägung (temporärer Chat), sonst verfälscht frühere Konversation die Quellen.
3. Antworten dürfen sich zwischen Läufen unterscheiden. Wichtige Prompts 2 bis 3 Mal wiederholen und die Treffer als Häufigkeit lesen.

## Rohdaten holen

Nur im **eigenen** Konto.

### Weg A: automatisch (eingeloggter Browser)

1. `chatgpt.com` im eingeloggten Browser öffnen (z. B. agentfenster `browser`, action `open`). Prüfen, ob `/api/auth/session` ein `accessToken` liefert. Ohne Login: abbrechen und Weg B nehmen. Nie selbst anmelden lassen, nie Tokens ausgeben oder in Dateien schreiben.
2. Prompt stellen (Websuche aktiv), Antwort abwarten, Konversations-ID aus der URL `chatgpt.com/c/<id>` lesen.
3. `scripts/fetch-konversation.js` mit `__ID__` und `__NAME__` füllen und per `eval` im Seitenkontext ausführen. Es holt das Token aus `/api/auth/session`, ruft `/backend-api/conversation/<id>` auf und speichert das JSON als Blob-Download in `~/Downloads` (eval-Rückgaben werden bei etwa 4000 Zeichen gekürzt, deshalb der Download).
4. Dateien in einen Arbeitsordner verschieben. Nach der Auswertung das JSON löschen, wenn es nicht ausdrücklich bleiben soll: es enthält den vollständigen Chat.

### Weg B: manuell (Fallback)

1. Frage in chatgpt.com stellen, DevTools öffnen (F12), Reiter **Network**.
2. Nach der Konversations-ID filtern (steht in der URL nach `/c/`).
3. Die Anfrage `backend-api/conversation/<id>` anklicken, Reiter **Response**, den gesamten JSON-Text kopieren und als `prompt-1.json` speichern. Reiter Preview ist ungeeignet, er kürzt.
4. Für jeden Prompt wiederholen.

## Auswerten

```bash
python -I scripts/fanout.py prompt-1.json prompt-2.json ... -o fanout.md
```

Der Bericht enthält je Prompt die Fan-out-Queries, zitierte Seiten sowie abgerufene, aber verworfene Seiten (mit Domain), danach über alle Prompts: Domains nach Häufigkeit (zitiert, abgerufen, verworfen), mehrfach zitierte URLs, wiederkehrende Queries.

Wo die Daten im JSON stehen (Stand 18.12.2026): abgerufene Seiten in `mapping.*.message.metadata.search_result_groups[].entries[]`, zitierte Seiten in `metadata.content_references[]` (`safe_urls`, `items`, `sources`) und in den Karten der Antwort (`metadata.model_dil_v2.appData`). **Fan-out-Queries standen im getesteten JSON nicht als Text**, nur als Hinweis "9 Websites durchsucht"; der Parser liest sie, wenn `metadata.search_model_queries` oder `search_queries` vorhanden sind (ältere Struktur). Fehlen Queries, Fan-out aus den abgerufenen Titeln und den Themen der Antwort ableiten und das so benennen.

Zeile "Gefundene Felder" zuerst lesen. Fehlen dort Felder oder sind Abschnitte leer, obwohl ChatGPT gesucht hat, hat sich die Struktur geändert: ein JSON öffnen, die Schlüssel unter `mapping.*.message.metadata` ansehen und `fanout.py` anpassen. Nichts erfinden.

## Analyse-Prompt

Den Bericht `fanout.md` plus Marke, Domain und Wettbewerber geben und verlangen:

1. **Wo kommt die Marke vor?** Je Prompt: genannt, zitiert, abgerufen und verworfen, abwesend. Ehrlich, auch wenn es nichts ist.
2. **Was gewinnt?** Welche Domains und Seitentypen werden zitiert (Vergleichsartikel, Listen "beste X", Foren, Wikipedia, Herstellerseiten, Bewertungsportale, YouTube)? Zahlen nennen, nicht Eindrücke.
3. **Warum fällt die eigene Seite raus?** Bei abgerufen und verworfen: Was unterscheidet sie von den zitierten (Titel passt nicht zur Query, Inhalt hinter Skript, keine direkte Antwort, veraltet, kein Vergleich)? Nur aus den Daten ableiten, Vermutungen als solche kennzeichnen.
4. **Fan-out-Lücken.** Welche Hintergrund-Queries bedient keine eigene Seite?
5. **Rangliste der Maßnahmen**, nach erwartetem Effekt geteilt durch Aufwand sortiert, jede mit Beleg aus dem Bericht:
   - *Listing:* auf welchen bestehenden, oft zitierten Fremdseiten die Marke auftauchen sollte (Listicles, Verzeichnisse, Vergleichsportale, Foren), mit konkreter URL und dem Weg dorthin (Kontakt, Eintrag, Gastbeitrag, echte Bewertung). Nichts Gekauftes oder Gefälschtes vorschlagen.
   - *Neue Seiten:* welche Seite für welche Fan-out-Query gebaut wird, mit Seitentyp, Titel, Gliederung, direkter Antwort in den ersten Sätzen, Vergleichstabelle, Datum.
   - *Bestehende Seiten:* was geändert wird, damit sie nicht mehr verworfen werden.
6. **Messung.** Dieselben Prompts nach der Umsetzung (frühestens nach einigen Wochen) erneut laufen lassen und die Zitierquote vergleichen.

## Grenzen

- **Inoffizielle Schnittstelle.** `backend-api/conversation` ist nicht dokumentiert und kann sich jederzeit ändern oder gesperrt werden. Feldnamen im Parser sind am 18.12.2026 an einem einzigen echten JSON geprüft (Konto ohne Plus, deutsche Oberfläche); andere Modelle, Konten und Länder können anders aufgebaut sein.
- **Zitiert ist eine Näherung.** Die neue Antwortdarstellung (Karten, Entity-Links) trennt "zitiert" nicht sauber von "gezeigt". Der Parser zählt jede URL, die in `content_references` oder in den Karten der Antwort steht. Unterschiedliche Plattform-Varianten derselben Seite (App Store, Google Play) erscheinen getrennt.
- **Antwort kann leer ausgehen.** ChatGPT kann je nach Konto und Frage Listen ablehnen oder umformulieren; die Quellen sind trotzdem im JSON.
- **Nur eigener Account**, eigene Konversationen, in kleinem Umfang. Automatisiertes Abrufen im großen Stil oder fremder Konten verstößt gegen die Nutzungsbedingungen von OpenAI und ist nicht gedeckt. Das Token nie ausgeben, speichern oder weitergeben.
- **Stichprobe, keine Statistik.** Antworten schwanken je Lauf, Standort, Konto und Modell. Zitate sind eine Momentaufnahme.
- Gilt für ChatGPT mit Websuche. Perplexity, Gemini, Claude und Google AI Overviews liefern andere Rohdaten: dafür `ai-seo`.
- Der Export enthält den ganzen Chat. Keine privaten Inhalte in Test-Prompts, JSON nach der Auswertung löschen und nicht ins Repo einchecken.
