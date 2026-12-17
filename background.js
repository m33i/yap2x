importScripts('defaults.js');

// Runs here, not in content.js, so host_permissions let us call any API without CORS issues.
async function transcribe(audio) {
  const { url, key, model } = await chrome.storage.local.get(DEFAULTS);
  if (!key) {
    chrome.action.openPopup().catch(() => {});
    throw new Error('Add your API key: click the yap2x icon in the browser toolbar.');
  }
  const form = new FormData();
  form.append('model', model);
  if (url.includes('cohere.com')) form.append('language', 'auto'); // required by Cohere; others reject "auto"
  form.append('file', await (await fetch(audio)).blob(), 'audio.wav'); // file last: xAI and Cohere require it
  const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).text?.trim() ?? '';
}

chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  transcribe(msg.audio).then((text) => send({ text }), (e) => send({ error: e.message }));
  return true;
});
