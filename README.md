# Free3D AI Studio

A Vercel-ready browser-based 3D creation studio with:
- Text-to-3D generation
- Image-to-3D generation (PNG/JPEG, up to 20 MB)
- Multi-view image-to-3D generation using 2–4 angles (front required)
- Interactive 360° viewer (drag to orbit, scroll to zoom)
- GLB and OBJ export
- My Models gallery (saved in this browser)

## Important: generation costs

The website code and Vercel deployment can be used on free tiers, subject to their limits. **AI generation is not guaranteed to be free or unlimited.** This project connects to the Tripo API, which uses provider credits. Check the current Tripo billing page and your account balance before generating. Standard quality is the default; higher quality can consume more credits.

The app never puts the Tripo API key in browser JavaScript. Keep it in Vercel Environment Variables.

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Keep the project root as the repository root. No custom build command is required.
3. In **Project → Settings → Environment Variables**, add:
   - Name: `TRIPO_API_KEY`
   - Value: your private Tripo API key
   - Environments: Production, Preview, and Development as needed
4. Optional: add `TRIPO_API_BASE` with value `https://openapi.tripo3d.ai/v3`. The code already uses this default.
5. Redeploy after adding or changing environment variables.

Create an API key in the Tripo developer console: https://developers.tripo3d.ai/en/keys

## Run locally

Requirements: Node.js 20+.

```bash
npm install
cp .env.example .env
```

Put your own key in `.env` (never commit it), then run:

```bash
npm run dev
```

## Project structure

```text
.
├── api/
│   ├── account.js    # Provider balance endpoint
│   ├── generate.js   # Starts text/image generation tasks
│   ├── multiview.js  # Starts 2–4 view generation tasks
│   ├── health.js     # App/API configuration health check
│   ├── task.js       # Polls a generation task
│   └── upload.js     # Server-side image upload
├── index.html        # Frontend, Three.js viewer, exports, gallery
├── .env.example
├── .gitignore
├── package.json
└── vercel.json
```

## Notes

- The gallery uses browser `localStorage`; it is local to the current browser/device, not cloud-synced.
- Generated model URLs are temporary. Download important GLB/OBJ files promptly. The gallery stores task IDs and attempts to refresh links while the provider retains the task.
- OBJ export contains mesh geometry; use GLB if you need one file with materials and textures.
- Configure `TRIPO_API_KEY` in Vercel before real AI generation works.
- The website can be visited by the public after deployment. The multi-view workflow uploads 2–4 views (front, left, back, right) and starts a Tripo task.
- Important before promoting it as a public service: generation endpoints currently use the owner's Tripo API key and do not include customer accounts, per-user quotas, payment handling, or durable rate limiting. A public visitor could consume your provider credits. Add authentication and server-side usage controls before opening unrestricted access.
- The gallery is browser-local; it does not create separate cloud accounts for visitors.

## Official API references

- [Tripo API quick start](https://developers.tripo3d.ai/en/docs/quick-start)
- [Text-to-3D](https://developers.tripo3d.ai/en/docs/generation-text-to-model/standard)
- [Image-to-3D](https://developers.tripo3d.ai/en/docs/generation-image-to-model/standard)
- [Multi-view-to-3D](https://developers.tripo3d.ai/en/docs/generation-multiview-to-model/standard)
- [File upload](https://developers.tripo3d.ai/en/docs/files)
- [Billing](https://platform.tripo3d.ai/docs/billing)
