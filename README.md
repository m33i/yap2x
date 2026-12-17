# yap2x

Dictate your posts on X. It adds a 🎙️ button to the post composer toolbar: click it, talk, click again, and the text lands in your post.

## Install

1. Clone this repo.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick this folder.
3. Click the yap2x icon in the browser toolbar, pick a provider and paste your API key. The model list fills in on its own.

## Models

The default is Grok (`https://api.x.ai/v1/stt`, model `grok-voice-transcribe-2.0`). In the popup you can change the URL, key and model to any API that takes a multipart `file` + `model` and returns `{ "text": ... }`:

| Provider | API URL | Model |
|---|---|---|
| Grok (xAI) | `https://api.x.ai/v1/stt` | `grok-voice-transcribe-2.0` |
| Groq | `https://api.groq.com/openai/v1/audio/transcriptions` | `whisper-large-v3-turbo` |
| OpenAI | `https://api.openai.com/v1/audio/transcriptions` | `gpt-4o-mini-transcribe` |
| Cohere | `https://api.cohere.com/v2/audio/transcriptions` | `cohere-transcribe-2.0` |

Audio is sent as 16 kHz mono WAV. Your key stays in the browser (`chrome.storage.local`). Audio is only sent to the URL you set.

MIT license.
