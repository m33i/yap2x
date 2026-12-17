# yap2x

Dictate your posts on X. It adds a mic button next to **Post** (and **Reply**) in every composer: click it, talk, click again, and the text lands in your post.

## Install

1. Download `yap2x.zip` from the [latest release](https://github.com/m33i/yap2x/releases/latest) and unzip it, or clone this repo.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick the folder.
3. Click the yap2x icon in the browser toolbar, pick a provider and paste your API key.

If you update the extension, reload any open x.com tabs.

## Models

The popup has three fields: API URL, API key and model. Grok is the default.

- **API URL:** pick one of the providers below, or type any API that takes a multipart `model` + `file`, uses a `Bearer` key and returns `{ "text": ... }` (the OpenAI transcription format). Picking a provider fills in its default model.
- **Model:** once the URL and key are set, the popup asks that API for its models (`GET …/v1/models` or `…/v2/models`) and lists the speech ones. If the API doesn't list them, type the model name.

| Provider | API URL | Model |
|---|---|---|
| Grok (xAI) | `https://api.x.ai/v1/stt` | `grok-voice-transcribe-2.0` |
| Groq (Whisper) | `https://api.groq.com/openai/v1/audio/transcriptions` | `whisper-large-v3-turbo` |
| OpenAI | `https://api.openai.com/v1/audio/transcriptions` | `gpt-transcribe` |
| Together (NVIDIA Parakeet) | `https://api.together.ai/v1/audio/transcriptions` | `nvidia/parakeet-tdt-0.6b-v3` |
| Cohere | `https://api.cohere.com/v2/audio/transcriptions` | `cohere-transcribe-2.0` |
| ElevenLabs | `https://api.elevenlabs.io/v1/speech-to-text` | `scribe_v2` |
| Deepgram | `https://api.deepgram.com/v1/listen` | `nova-3` |
| AssemblyAI | `https://api.assemblyai.com/v2/transcript` | `assemblyai-stt-3-7` |

ElevenLabs, Deepgram and AssemblyAI use their own request formats, so each has a small adapter in `background.js`. To add another such API, write one function there and add its auth header to `defaults.js`.

Tested end to end with Cohere. The others are set up from their API docs, and their request format is checked against a local mock; if one fails, the error shows on screen. Please open an issue with it.

Audio is sent as 16 kHz mono WAV. Your key stays in the browser (`chrome.storage.local`). Audio is only sent to the URL you set.

MIT license.
