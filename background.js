importScripts('defaults.js');

async function call(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

// Default: the OpenAI transcription format (OpenAI, Groq, xAI, Cohere, local Whisper servers…).
async function openaiStyle({ url, headers, model, audio }) {
  const form = new FormData();
  form.append('model', model);
  if (url.includes('cohere.com')) form.append('language', 'auto'); // required by Cohere; others reject "auto"
  form.append('file', audio, 'audio.wav'); // file last: xAI and Cohere require it
  return (await call(url, { method: 'POST', headers, body: form })).text;
}

async function elevenlabs({ url, headers, model, audio }) {
  const form = new FormData();
  form.append('model_id', model);
  form.append('file', audio, 'audio.wav');
  return (await call(url, { method: 'POST', headers, body: form })).text;
}

async function deepgram({ url, headers, model, audio }) {
  const u = new URL(url);
  u.searchParams.set('model', model);
  u.searchParams.set('smart_format', 'true');
  u.searchParams.set('detect_language', 'true');
  const json = await call(u, { method: 'POST', headers: { ...headers, 'Content-Type': 'audio/wav' }, body: audio });
  return json.results?.channels?.[0]?.alternatives?.[0]?.transcript;
}

// AssemblyAI is asynchronous: upload, create a transcript job, then poll it.
async function assemblyai({ url, headers, model, audio }) {
  const base = new URL(url).origin;
  const { upload_url } = await call(`${base}/v2/upload`, { method: 'POST', headers, body: audio });
  let job = await call(`${base}/v2/transcript`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio_url: upload_url, speech_models: [model], language_detection: true }),
  });
  for (let i = 0; job.status !== 'completed'; i++) {
    if (job.status === 'error') throw new Error(job.error);
    if (i === 120) throw new Error('AssemblyAI took over 2 minutes.');
    await new Promise((r) => setTimeout(r, 1000));
    job = await call(`${base}/v2/transcript/${job.id}`, { headers });
  }
  return job.text;
}

const ADAPTERS = { 'api.elevenlabs.io': elevenlabs, 'api.deepgram.com': deepgram, 'api.assemblyai.com': assemblyai };

// Runs here, not in content.js, so host_permissions let us call any API without CORS issues.
async function transcribe(dataUrl) {
  const { url, key, model } = await chrome.storage.local.get(DEFAULTS);
  if (!key) {
    chrome.action.openPopup().catch(() => {});
    throw new Error('Add your API key: click the yap2x icon in the browser toolbar.');
  }
  const audio = await (await fetch(dataUrl)).blob();
  const adapter = ADAPTERS[new URL(url).hostname] ?? openaiStyle;
  return ((await adapter({ url, headers: authHeaders(url, key), model, audio })) ?? '').trim();
}

chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  transcribe(msg.audio).then((text) => send({ text }), (e) => send({ error: e.message }));
  return true;
});
