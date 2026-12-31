# BINBAZ MOTION

AI Video Studio portfolio and lead-generation website for Shahbaz Mushtaq.

This project uses a React + TypeScript frontend and a Node.js + Express backend. Videos are discovered from real folders at runtime. Adding a file to a category folder is enough for it to appear in the gallery.

## Requirements

- Node.js 18 or newer
- Optional: FFmpeg and FFprobe, only for the metadata/poster utility

## Install

```bash
npm run install:all
```

Copy `.env.example` to `.env` if you want to change the port, media root, or site URL.

## Development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

The Vite dev server proxies `/api` and `/media` to the backend.

## Production

```bash
npm run build
npm start
```

The production server serves the built frontend, the media API, and media files from `MEDIA_ROOT`.

Default production URL: http://localhost:3000

## Adding videos

Drop an MP4 or WebM file into the matching folder:

```text
media/videos/ugc/
media/videos/claymation/
media/videos/3d-animation/
media/videos/drama/
media/videos/music-videos/
media/videos/skeleton-explainers/
media/videos/youtube-long-form/
media/videos/short-form/
media/videos/showreel/
```

Examples:

```text
media/videos/ugc/skincare-product-ad.mp4
media/videos/claymation/coffee-story.mp4
media/videos/ugc/ar/product-demo.mp4
```

Language can also be set with optional subfolders: `en`, `es`, or `ar`. Nested project folders are supported.

A showreel file in `media/videos/showreel/` enables the Watch Showreel button. Showreel files do not appear as normal portfolio cards.

The gallery refreshes automatically. A finished copy usually appears within about 15 seconds. You do not need to rebuild the frontend after adding videos.

## Optional sidecar files

For `skincare-product-ad.mp4`, you may add:

```text
skincare-product-ad.poster.webp
skincare-product-ad.json
skincare-product-ad.en.vtt
skincare-product-ad.preview.mp4
```

Metadata is optional. If it is missing, the site derives a title from the filename and still plays the video.

Example metadata (`media/examples/skincare-product-ad.json`):

```json
{
  "title": "Skincare Product Ad",
  "description": "A short creator-style product video.",
  "language": "en",
  "tags": ["skincare", "ugc", "product"],
  "featured": false,
  "sortOrder": 10
}
```

Place the JSON file next to the video, using the same basename.

Preview clips are used only for muted hover previews. They are not listed as separate projects.

If MP4 and WebM versions share the same basename, they are grouped as alternate sources for one project.

## Optional poster and metadata extraction

If FFmpeg and FFprobe are installed:

```bash
npm run extract-metadata
```

This can create missing `.poster.webp` files and write technical duration/size fields. Basic playback does not depend on FFmpeg.

## Local vs live media

- Changing files in the local `media` folder updates the local website.
- Changing the live website requires uploading files to the live server’s media folder.
- The live host must run this Node backend and provide persistent media storage.
- A static-only deployment cannot discover folders at runtime.
- A folder on your laptop is not automatically synchronized with the public website.
- GitHub cannot store the portfolio videos. Nineteen current files are larger than GitHub’s 100 MB file limit, and the library is about 5.9 GB. The repository keeps the website code, folder structure, and small poster images. The MP4/WebM files stay on the production media disk.

Set `MEDIA_ROOT` to the persistent disk or mounted media directory in production. Keep that directory separate from `client/dist` so a frontend rebuild does not overwrite uploaded videos.

## Deployment

This site is a Node/Express app. It needs `/api/videos`, `/media` range requests, and runtime folder scanning. GitHub Pages cannot host it.

1. Install dependencies with `npm run install:all`.
2. Run `npm run build`.
3. Set `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT`, and `MEDIA_ROOT`.
4. Start with `npm start`.
5. Attach a persistent disk of at least 15 GB and mount it so `MEDIA_ROOT` lives on that disk.
6. Upload the category folders and videos to that media directory.
7. Set `SITE_URL` only after you have a real public domain.

The included `render.yaml` file prepares a Render web service with a 15 GB persistent disk mounted at `/var/data` and `MEDIA_ROOT=/var/data/media`. A paid Render instance is required for that disk. Free or static hosts cannot keep the portfolio videos after a restart.

On the live host, upload future videos to:

```text
MEDIA_ROOT/videos/ugc/
MEDIA_ROOT/videos/claymation/
MEDIA_ROOT/videos/3d-animation/
MEDIA_ROOT/videos/drama/
MEDIA_ROOT/videos/music-videos/
MEDIA_ROOT/videos/skeleton-explainers/
MEDIA_ROOT/videos/youtube-long-form/
MEDIA_ROOT/videos/short-form/
MEDIA_ROOT/videos/showreel/
```

On the prepared Render disk, that path is:

```text
/var/data/media/videos/<category>/
```

If `MEDIA_ROOT` is left at the default `./media`, that path is `media/videos/<category>/` on the live server. Files that exist only on your computer are not deployed. Hero poster images from the repository are copied onto an empty persistent media disk at startup. The MP4/WebM files still have to be uploaded to that disk.

## Contact details used by the site

- WhatsApp: https://wa.me/923162627405
- Email: mailto:binbaz998@gmail.com
