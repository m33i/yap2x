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

Built-in providers, picked from the [Artificial Analysis speech-to-text leaderboard](https://artificialanalysis.ai/speech-to-text) (December 2026). WER is the share of words transcribed wrong (lower is better); speed is seconds of audio per second; price is USD per 1,000 minutes.

| Provider | API URL | Model | WER | Speed | Price |
|---|---|---|---|---|---|
| Grok (xAI), default | `https://api.x.ai/v1/stt` | `grok-voice-transcribe-2.0` | 2.23% | 201× | $1.67 |
| ElevenLabs Scribe | `https://api.elevenlabs.io/v1/speech-to-text` | `scribe_v3` | 1.87% | 92× | $3.33 |
| Mistral Voxtral | `https://api.mistral.ai/v1/audio/transcriptions` | `voxtral-mini-transcribe-3` | 2.00% | 98× | $3.50 |
| AssemblyAI | `https://api.assemblyai.com/v2/transcript` | `assemblyai-stt-3-7` | 2.44% | 112× | $3.50 |
| OpenAI | `https://api.openai.com/v1/audio/transcriptions` | `gpt-transcribe` | 3.25% | 51× | $4.50 |
| NVIDIA Parakeet (Together) | `https://api.together.ai/v1/audio/transcriptions` | `nvidia/parakeet-tdt-0.6b-v3` | 4.48% | 572× | $1.50 |
| Whisper (Groq) | `https://api.groq.com/openai/v1/audio/transcriptions` | `whisper-large-v3-turbo` | 4.48% | 402× | $0.67 |
| Cohere | `https://api.cohere.com/v2/audio/transcriptions` | `cohere-transcribe-2.0` | n/a¹ | | |
| Deepgram | `https://api.deepgram.com/v1/listen` | `nova-3` | 5.10% | 649× | $4.30 |

¹ Not on the leaderboard yet; its previous model, `transcribe-03-2026`, scores 4.52%.

OpenAI's `whisper-1` and `gpt-4o-*-transcribe` are deprecated and shut down on February 26, 2027; use `gpt-transcribe`. Any other API in the OpenAI format works too: type its URL.

ElevenLabs, Deepgram and AssemblyAI use their own request formats, so each has a small adapter in `background.js`. To add another such API, write one function there and add its auth header to `defaults.js`.

> **Only Cohere has been tested with a real API key.** The other providers are built from their official API docs and checked against a local mock of each request format, but not against the real service. If one doesn't work, the error shows on screen when you dictate. Feel free to fix it and make a PR.

Audio is sent as 16 kHz mono WAV. Your key stays in the browser (`chrome.storage.local`). Audio is only sent to the URL you set.

## Contributing

I built this out of boredom, so if you want to fix or improve anything, I'm totally open to it. PRs are welcome and I'll merge anything that works, for example:

- A fix for a provider that fails (please paste the error you got).
- A new provider or model.
- Anything else that makes it better.

No build step: edit the files, reload the extension in `chrome://extensions`, reload x.com and test.

## License

MIT
