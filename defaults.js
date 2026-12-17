const DEFAULTS = { url: 'https://api.x.ai/v1/stt', model: 'grok-voice-transcribe-2.0', key: '' };

// APIs that don't use "Authorization: Bearer <key>". Shared by the popup (model list) and background (transcribe).
const AUTH = {
  'api.elevenlabs.io': (key) => ({ 'xi-api-key': key }),
  'api.deepgram.com': (key) => ({ Authorization: `Token ${key}` }),
  'api.assemblyai.com': (key) => ({ Authorization: key }),
};
const authHeaders = (url, key) => (AUTH[new URL(url).hostname] ?? ((k) => ({ Authorization: `Bearer ${k}` })))(key);
