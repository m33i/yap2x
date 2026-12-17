# yap2x

Dictate your posts on X. It adds a mic button next to **Post** (and **Reply**) in every composer: click it, talk, click again, and the text lands in your post.

## Install

1. Download `yap2x.zip` from the [latest release](https://github.com/m33i/yap2x/releases/latest) and unzip it, or clone this repo.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick the folder.
3. Click the yap2x icon in the browser toolbar, pick a provider and paste your API key.

If you update the extension, reload any open x.com tabs.

## Models

The popup has three fields: API URL, API key and model. Grok is the default.

- **API URL:** pick one of the providers below, or type any API that takes a multipart `model` + `file`, uses a `Bearer` key and returns `{ "text": ... }`. Picking a provider fills in its default model.
- **Model:** once the URL and key are set, the popup asks that API for its models (`GET …/v1/models` or `…/v2/models`) and lists the speech ones. If the API doesn't list them, type the model name.

| Provider | API URL | Model |
|---|---|---|
| Grok (xAI) | `https://api.x.ai/v1/stt` | `grok-voice-transcribe-2.0` |
| Groq | `https://api.groq.com/openai/v1/audio/transcriptions` | `whisper-large-v3-turbo` |
| OpenAI | `https://api.openai.com/v1/audio/transcriptions` | `gpt-4o-mini-transcribe` |
| Cohere | `https://api.cohere.com/v2/audio/transcriptions` | `cohere-transcribe-2.0` |

Tested end to end with Cohere. The others are set up from their API docs; if one fails, the error shows on screen. Please open an issue with it.

Audio is sent as 16 kHz mono WAV. Your key stays in the browser (`chrome.storage.local`). Audio is only sent to the URL you set.

MIT license.
