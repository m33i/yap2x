const $ = (id) => document.getElementById(id);
const save = (name) => chrome.storage.local.set({ [name]: $(name).value.trim() });

function status(text, error = false) {
  $('status').textContent = text;
  $('status').classList.toggle('error', error);
}

// The models list lives next to the API version: .../v2/audio/transcriptions -> .../v2/models.
let lookup = 0; // only the latest lookup may touch the UI; an older, slower one must not overwrite it
async function loadModels() {
  const id = ++lookup;
  const url = $('url').value.trim();
  const key = $('key').value.trim();
  const listUrl = url.replace(/(\/v\d+)\/.*$/, '$1/models');
  $('models').replaceChildren();
  if (!key) return status('Paste your API key to see the available models.');
  if (listUrl === url) return status('');
  status('Looking for models…');
  try {
    const res = await fetch(`${listUrl}?page_size=1000`, { headers: authHeaders(url, key) });
    if (id !== lookup) return;
    if (res.status === 404) return status('This API does not list models. Type the model name.');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (id !== lookup) return;
    // Shapes: OpenAI/Groq {data:[{id}]}, Cohere {models:[{name,endpoints}]}, Deepgram {stt:[{canonical_name}]}, ElevenLabs [{model_id}].
    const list = Array.isArray(json) ? json : json.stt ?? json.data ?? json.models ?? [];
    const name = (m) => m.canonical_name ?? m.id ?? m.name ?? m.model_id;
    const ids = [...new Set(list
      .filter((m) => json.stt || m.endpoints?.includes('transcriptions') || /transcri|whisper|stt|speech|scribe|parakeet|asr/i.test(name(m)))
      .map(name))];
    $('models').replaceChildren(...ids.map((id) => new Option(id, id)));
    if (!ids.length) return status('This API does not list speech models. Type the model name.');
    if (!ids.includes($('model').value.trim())) {
      $('model').value = ''; // an empty field lets the dropdown show every option
      save('model');
      return status(`Pick a model: ${ids.length} available.`);
    }
    status(`${ids.length} speech models available.`);
  } catch (e) {
    if (id === lookup) status(`Could not list models (${e.message}). Check the URL and key.`, true);
  }
}

chrome.storage.local.get(DEFAULTS).then((config) => {
  for (const name of Object.keys(DEFAULTS)) {
    $(name).value = config[name];
    $(name).addEventListener('input', () => save(name));
  }
  $('url').addEventListener('change', () => {
    const preset = [...$('providers').options].find((o) => o.value === $('url').value.trim());
    if (preset) {
      $('model').value = preset.dataset.model;
      save('model');
    }
    loadModels();
  });
  $('key').addEventListener('change', loadModels);
  loadModels();
});
