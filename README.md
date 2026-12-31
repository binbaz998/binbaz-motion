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
- The free public website is a static build. It reads `client/public/videos.json` and plays videos from the GitHub Release `portfolio-media`.
- A folder on your laptop is not automatically synchronized with the public website.
- GitHub cannot store the portfolio videos inside the repository. Nineteen current files are larger than GitHub’s 100 MB file limit, and the library is about 5.9 GB. The repository keeps the website code, folder structure, small poster images, and the static video index. The MP4/WebM files are published as GitHub Release assets.

## Free public deployment

The public site can run for free as a static website. The pages are hosted on Render Static Sites. The videos are hosted on this repository’s GitHub Release, because free static hosts cannot keep a 5.9 GB media folder.

1. Keep the videos in the local category folders.
2. Rebuild the static index:

```bash
npm run build:static-index
```

3. Upload the videos to the GitHub Release:

```bash
npm run upload:media
```

4. Commit `client/public/videos.json`, the copied hero posters, and the website code, then push to `main`.
5. Deploy the repository as a Render Static Site:
   - Build command: `npm install --prefix client --include=dev && npm run build --prefix client`
   - Publish directory: `client/dist`

The included `render.yaml` file prepares that free static site.

## Adding videos to the free public site

1. Drop the new MP4 or WebM file into the matching local folder, for example `media/videos/ugc/`.
2. Run `npm run build:static-index`.
3. Run `npm run upload:media`.
4. Commit the updated `client/public/videos.json` and push to GitHub.

Files that exist only on your computer are not public until they are uploaded to the `portfolio-media` release and listed in `videos.json`.

## Optional paid Node hosting

The original Node/Express server can still run locally or on a paid host with a persistent disk. That setup keeps runtime folder scanning. It is not required for the free public website.

Set `MEDIA_ROOT` to the persistent disk or mounted media directory in that paid production setup. Keep that directory separate from `client/dist` so a frontend rebuild does not overwrite uploaded videos.

## Contact details used by the site

- WhatsApp: https://wa.me/923162627405
- Email: mailto:binbaz998@gmail.com
