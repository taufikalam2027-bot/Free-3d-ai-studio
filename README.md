# Free3DModelGenerator.com

A Vercel-hosted 3D creation website with text-to-3D, image-to-3D, multi-view-to-3D, an interactive 360-degree viewer, GLB/OBJ export and a browser-local model gallery.

## AI generation setup

Generation is powered by the Tripo API. New API accounts may receive trial credits depending on current eligibility and promotions. API generation consumes credits and is not unlimited.

1. Create an API key in the Tripo developer console: https://developers.tripo3d.ai/en/keys
2. In Vercel, open Project → Settings → Environment Variables.
3. Add TRIPO_API_KEY with your private API key. Never put this key in frontend code or commit it to GitHub.
4. Optionally add TRIPO_API_BASE=https://openapi.tripo3d.ai/v3.
5. Redeploy after adding or changing environment variables.

The API key belongs to the site owner. Public visitors' generations use the owner's API credits. Add authentication and abuse prevention before opening the service to everyone.

## Image upload

The browser compresses large images before upload because Vercel Functions have a smaller default request-body limit than the AI provider's 20 MB image limit. Uploads are compressed to around 3.4 MB or less.

## Deploy

Import this repository into Vercel. No build command is required. Set TRIPO_API_KEY in the Vercel project and redeploy.

## Local development

Node.js 20+: run npm install, copy .env.example to .env, add your API key, then run npm run dev.

The model gallery is stored in the visitor's browser only. Generated model URLs may expire; download important files promptly.