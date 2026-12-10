# Free3DModelGenerator.com

A Vercel-hosted website branded as **Free3DModelGenerator.com**, with a private, owner-operated 3D AI engine adapter.

## Studio features

- Text-to-3D interface
- Single-image-to-3D interface (PNG/JPEG, up to 20 MB)
- Multi-view-to-3D interface (2–4 angles; front view required)
- Interactive 360° viewer (drag to orbit, scroll to zoom)
- GLB and OBJ export
- Browser-local model gallery

## Important: your own AI engine is a separate server

This repository contains the website and secure server-side adapter. It does **not** contain or train a 3D AI neural network, and Vercel is not the GPU inference host. Real generation will not work until you deploy your own compatible 3D model/inference server on a GPU machine and configure its URL and access token in Vercel.

No third-party generation provider is hard-coded in the application. The private engine contract is documented in [docs/AI_ENGINE_API.md](docs/AI_ENGINE_API.md).

## Configure Vercel

In **Project → Settings → Environment Variables**, add:

- `OWN_3D_AI_URL`: base URL of your private GPU inference server (no trailing slash)
- `OWN_3D_AI_KEY`: private bearer token accepted by that server

Keep the token secret. Never place it in frontend code or commit it to GitHub. Redeploy after setting or changing environment variables.

## Private engine requirements

Your GPU server must implement the endpoints and response formats in [docs/AI_ENGINE_API.md](docs/AI_ENGINE_API.md). It must run actual text/image/multi-view 3D generation and return a GLB model URL when a task succeeds.

## Run the website locally

Requirements: Node.js 20+.

```bash
npm install
cp .env.example .env
npm run dev
```

Set the private engine values in your local `.env` file before testing generation.

## Project structure

```text
.
├── api/
│   ├── account.js
│   ├── generate.js
│   ├── multiview.js
│   ├── health.js
│   ├── task.js
│   └── upload.js
├── docs/
│   └── AI_ENGINE_API.md
├── index.html
├── .env.example
├── package.json
└── vercel.json
```

## Current limitations

- This repository is the website and adapter, not the trained AI model or GPU runtime.
- User accounts, persistent cloud galleries, payments, quotas and abuse prevention are not included yet.
- The gallery is saved in the visitor's current browser only.
- Model files must be served from storage reachable by the browser; temporary URLs can expire.
