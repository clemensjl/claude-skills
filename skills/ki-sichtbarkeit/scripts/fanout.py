#!/usr/bin/env python3
"""Wertet exportierte ChatGPT-Konversations-JSONs (backend-api/conversation/<id>) aus.

Aufruf:  python fanout.py <json> [<json> ...] [-o bericht.md]

STATUS: Feldnamen am echten JSON aus chatgpt.com (Stand 18.12.2026, Konto ohne Plus, Deutsch)
ermittelt, ein Prompt getestet. Gesucht wird in:
  metadata.search_result_groups[].entries[]   abgerufene Seiten (an tool- und assistant-Nachrichten)
  metadata.content_references[]               zitierte Seiten (safe_urls, items, sources)
  metadata.citations[].metadata.url           zitierte Seiten (aeltere Struktur)
  metadata.model_dil_v2.appData...            Seiten, die in Karten/Links der Antwort stehen
  metadata.search_model_queries / search_queries   Fan-out-Queries (aeltere Struktur)
In der getesteten Antwort standen KEINE Query-Texte im JSON (nur "9 Websites durchsucht").
Bleibt ein Abschnitt leer, obwohl ChatGPT gesucht hat, zeigt "Gefundene Felder" im Bericht,
was der Parser gesehen hat; dann Struktur neu ansehen.
"""
import argparse, json, re, sys
from collections import Counter, defaultdict
from urllib.parse import urlparse


def domain(url):
    try:
        h = urlparse(url).netloc.lower()
    except Exception:
        return ""
    return h[4:] if h.startswith("www.") else h


def norm(url):
    """URL ohne Tracking-Parameter und Fragment, damit abgerufen/zitiert zusammenpassen."""
    try:
        u = urlparse(url)
    except Exception:
        return url
    q = "&".join(p for p in u.query.split("&") if p and not p.lower().startswith(("utm_", "ref=", "source=", "hl=", "platform=")))
    return f"{u.scheme}://{domain(url)}{u.path.rstrip('/')}" + (f"?{q}" if q else "")


def ordered_messages(conv):
    mapping = conv.get("mapping") or {}
    chain, node, seen = [], conv.get("current_node"), set()
    while node and node in mapping and node not in seen:
        seen.add(node)
        chain.append(mapping[node])
        node = mapping[node].get("parent")
    chain.reverse()
    # Nebenäste (z. B. Regenerierungen) ergänzen, falls vorhanden
    rest = [n for k, n in mapping.items() if k not in seen and n.get("message")]
    rest.sort(key=lambda n: (n["message"].get("create_time") or 0))
    return [n["message"] for n in chain + rest if n.get("message")]


def walk(obj):
    """Alle dict-Knoten rekursiv."""
    if isinstance(obj, dict):
        yield obj
        for v in obj.values():
            yield from walk(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk(v)


QUERY_RE = re.compile(r'search\((?:query=)?["\'](.+?)["\']\)|"q"\s*:\s*"(.+?)"')


def analyse(path):
    conv = json.load(open(path, encoding="utf-8"))
    r = {"datei": path, "titel": conv.get("title"), "prompt": None, "queries": [], "abgerufen": {},
         "zitiert": {}, "felder": set(), "nachrichten": 0}
    for m in ordered_messages(conv):
        r["nachrichten"] += 1
        role = (m.get("author") or {}).get("role")
        content = m.get("content") or {}
        meta = m.get("metadata") or {}
        parts = content.get("parts") or []
        if role == "user" and r["prompt"] is None:
            r["prompt"] = " ".join(p for p in parts if isinstance(p, str))[:300]
        # Fan-out-Queries
        smq = meta.get("search_model_queries")
        if isinstance(smq, dict):
            r["felder"].add("metadata.search_model_queries")
            r["queries"] += [q for q in smq.get("queries", []) if isinstance(q, str)]
        sq = meta.get("search_queries")
        if isinstance(sq, list):
            r["felder"].add("metadata.search_queries")
            r["queries"] += [q.get("q") for q in sq if isinstance(q, dict) and q.get("q")]
        if role == "assistant" and (m.get("recipient") or "") not in ("", "all"):
            txt = content.get("text") or " ".join(p for p in parts if isinstance(p, str))
            for a, b in QUERY_RE.findall(txt or ""):
                r["queries"].append(a or b)
                r["felder"].add("assistant->tool text (search(...))")
        # Abgerufene Seiten
        for g in meta.get("search_result_groups") or []:
            r["felder"].add("metadata.search_result_groups")
            for e in g.get("entries") or []:
                if e.get("url"):
                    r["abgerufen"].setdefault(norm(e["url"]), {"url": e["url"], "titel": e.get("title"), "domain": domain(e["url"]) or g.get("domain") or ""})
        # Zitierte Seiten
        def add_cited(u, titel=None):
            if isinstance(u, str) and u.startswith("http") and "images.openai.com" not in u:
                r["zitiert"].setdefault(norm(u), {"url": u, "titel": titel, "domain": domain(u)})
        for ref in meta.get("content_references") or []:
            r["felder"].add("metadata.content_references")
            for it in list(ref.get("items") or []) + list(ref.get("sources") or []):
                if isinstance(it, dict):
                    add_cited(it.get("url"), it.get("title"))
            for u in ref.get("safe_urls") or []:
                add_cited(u)
            add_cited(ref.get("url"), ref.get("title"))
        for c in meta.get("citations") or []:
            r["felder"].add("metadata.citations")
            cm = c.get("metadata") or {}
            add_cited(cm.get("url"), cm.get("title"))
        if meta.get("model_dil_v2"):
            for n in walk(meta["model_dil_v2"].get("appData") or {}):
                for key in ("url", "source_url", "href"):
                    if n.get(key):
                        r["felder"].add("metadata.model_dil_v2.appData")
                        add_cited(n[key], n.get("title"))
        for blk in (meta.get("inline_cot_expandable_content") or {}).get("search_result_groups") or []:
            for e in blk.get("entries") or []:
                if e.get("url"):
                    r["abgerufen"].setdefault(norm(e["url"]), {"url": e["url"], "titel": e.get("title"), "domain": domain(e["url"])})
    # Fallback: nichts gefunden -> grob alle Suchergebnis-Knoten im ganzen JSON
    if not r["abgerufen"]:
        for n in walk(conv):
            if n.get("type") == "search_result" and n.get("url"):
                r["felder"].add("Fallback: type=search_result")
                r["abgerufen"].setdefault(norm(n["url"]), {"url": n["url"], "titel": n.get("title"), "domain": domain(n["url"])})
    seen = set()
    r["queries"] = [q for q in r["queries"] if not (q in seen or seen.add(q))]
    for k, v in r["zitiert"].items():  # zitiert ist immer auch abgerufen
        if k in r["abgerufen"]:
            v["titel"] = v.get("titel") or r["abgerufen"][k].get("titel")
        else:
            r["abgerufen"][k] = v
    r["verworfen"] = {k: v for k, v in r["abgerufen"].items() if k not in r["zitiert"]}
    return r


def table(counter, head, n=15):
    out = [f"| {head} | Anzahl |", "|---|---|"]
    out += [f"| {k} | {v} |" for k, v in counter.most_common(n)]
    return "\n".join(out) if len(out) > 2 else "(keine)"


def report(results):
    L = ["# Fan-out-Auswertung", ""]
    L.append(f"{len(results)} Konversation(en). Gefundene Felder: " +
             (", ".join(sorted(set().union(*[r['felder'] for r in results]))) or "KEINE (Struktur unbekannt, Parser prüfen)") + "\n")
    dom_abg, dom_zit, dom_verw, url_zit = Counter(), Counter(), Counter(), Counter()
    for i, r in enumerate(results, 1):
        L += [f"## {i}. {r['prompt'] or r['titel'] or r['datei']}", "",
              f"Datei: `{r['datei']}`, Nachrichten: {r['nachrichten']}", "",
              f"### Fan-out-Queries ({len(r['queries'])})", ""]
        L += [f"{j}. {q}" for j, q in enumerate(r["queries"], 1)] or ["(keine gefunden)"]
        for title, d in (("Zitiert", r["zitiert"]), ("Abgerufen, aber verworfen", r["verworfen"])):
            L += ["", f"### {title} ({len(d)})", ""]
            L += [f"- {v['domain']}: [{v.get('titel') or v['url']}]({v['url']})" for v in d.values()] or ["(keine)"]
        for v in r["abgerufen"].values():
            dom_abg[v["domain"]] += 1
        for k, v in r["zitiert"].items():
            dom_zit[v["domain"]] += 1; url_zit[v["url"]] += 1
        for v in r["verworfen"].values():
            dom_verw[v["domain"]] += 1
        L.append("")
    L += ["## Über alle Prompts", "", "### Domains zitiert", "", table(dom_zit, "Domain"), "",
          "### Domains abgerufen", "", table(dom_abg, "Domain"), "",
          "### Domains abgerufen und verworfen", "", table(dom_verw, "Domain"), "",
          "### URLs, die in mehreren Prompts zitiert werden", ""]
    mult = [(u, c) for u, c in url_zit.most_common() if c > 1]
    L += [f"- {u} ({c}x)" for u, c in mult] or ["(keine)"]
    qc = Counter(q.lower() for r in results for q in r["queries"])
    L += ["", "### Wiederkehrende Queries", ""] + ([f"- {q} ({c}x)" for q, c in qc.most_common() if c > 1] or ["(keine)"])
    return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json", nargs="+")
    ap.add_argument("-o", "--out")
    a = ap.parse_args()
    md = report([analyse(p) for p in a.json])
    if a.out:
        open(a.out, "w", encoding="utf-8").write(md)
        print("geschrieben:", a.out)
    else:
        sys.stdout.buffer.write(md.encode("utf-8"))


if __name__ == "__main__":
    main()
