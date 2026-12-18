// Als `eval` im eingeloggten Browser auf chatgpt.com ausfuehren (agentfenster-Browser oder eigene Konsole).
// Vorher ersetzen: __ID__ (Konversations-ID aus der URL chatgpt.com/c/<id>), __NAME__ (Dateiname ohne Endung).
// Ergebnis landet als Blob-Download in ~/Downloads, weil eval-Rueckgaben bei ca. 4000 Zeichen abgeschnitten werden.
// Das Token bleibt im Seitenkontext; es wird weder zurueckgegeben noch gespeichert.
// Getestet am 18.12.2026 im eingeloggten agentfenster-Browser: Bearer aus /api/auth/session, dann
// /backend-api/conversation/<id>, 88 KB JSON als Download. Inoffizielle Schnittstelle, kann brechen.
(async () => {
  const s = await (await fetch('/api/auth/session', { credentials: 'include' })).json();
  if (!s.accessToken) return 'NICHT EINGELOGGT';
  const r = await fetch('/backend-api/conversation/__ID__', {
    headers: { Authorization: 'Bearer ' + s.accessToken }, credentials: 'include' });
  if (!r.ok) return 'HTTP ' + r.status;
  const txt = await r.text();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
  a.download = '__NAME__.json';
  document.body.appendChild(a); a.click();
  return 'ok ' + txt.length + ' Zeichen';
})()
