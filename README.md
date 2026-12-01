# meLinkedInDownloader

Download and transcribe public LinkedIn videos you own or have permission to use. Paste the address of a native video post or a LinkedIn share link, then select **Find video**.

[Open meLinkedInDownloader](https://melinkedindownloader.cnerd.ai/)

![meLinkedInDownloader with its blue Download tab](docs/images/linkedin-downloader.png)

## Use the app

- Download MP4, WebM, MP3, or M4A. Use **Details only** to collect the post text, metadata, and transcript without downloading a media file.
- **Captions first** uses available source captions and falls back to whisper.cpp. **Always transcribe audio** generates a fresh transcript from the audio. Choose the spoken language if auto-detection misidentifies it.
- The **Library** keeps post links, details, and transcripts in the current browser. Copy the content or save it in TXT, Markdown, or JSON. The browser manages downloaded audio and video files.
- **Settings** controls default format, quality, and transcript collection. The upper-left menu links to the YouTube, Facebook, and LinkedIn downloaders. Each app has its own Library and Settings.

Use public personal and company video posts. Private posts, LinkedIn Learning and third-party embeds are outside the supported workflows.

## Run locally

Install Node.js 22+, FFmpeg, and yt-dlp, then run:

```sh
npm ci
npm run dev:full
```

Open <http://127.0.0.1:3020>. The development API uses port 3021. For local audio transcription, install whisper.cpp and configure `WHISPER_BINARY` and `WHISPER_MODEL`. Set `WHISPER_LANGUAGE_MODEL` to a multilingual `ggml-tiny.bin` file to enable language detection across multiple parts of longer clips. Use `YTDLP_BINARY` to select a particular executable. See [.env.example](.env.example) for supported settings.

## Self-host with Docker

```sh
cp .env.example .env
npm ci
npm run build
docker compose up -d --build
```

The Docker service binds to loopback on port 3020. It includes FFmpeg, a checksum-verified yt-dlp, and whisper.cpp with the multilingual small transcription model and the Tiny model for language detection. Set the `YTDLP_REFRESH_DATE` build argument to refresh yt-dlp. To publish your deployment, put it behind an HTTPS reverse proxy or tunnel and apply access controls or rate limits appropriate to your server's capacity. Optional outbound proxy credentials go in the server's environment.

## Checks

Run `npm run lint`, `npm test`, and `npm run build`. The `smoke:download` script tests a real source through the running API. Set `SMOKE_VIDEO_URL`, `SMOKE_FORMAT`, and `SMOKE_DETAILS=1` to choose a test case. The `scripts/smoke-details-only.mjs` and `scripts/smoke-audio-mode.mjs` scripts check transcripts without media delivery.

[MIT License](LICENSE). Developed by CNerd dba of LandWorks Services LLC by Michael Kintner.
