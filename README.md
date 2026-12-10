# Free3DModelGenerator.com

A Vercel-hosted 3D creation studio with text-to-3D, image-to-3D, multi-view reconstruction, an interactive 360-degree Three.js viewer, PBR-aware GLB export, OBJ geometry export and a browser-local model gallery.

## Generation engine and quality

The default generation model is Tripo H3.5 Preview (`v3.5-20261108`). The site requests PBR materials and full-colour texture maps for every generation mode.

- **Standard** — standard geometry and standard texture quality.
- **High** — detailed geometry and detailed / HD textures.
- **Ultra** — detailed geometry and the Extreme 8K texture tier.

Text-to-3D prompts include separate colour and surface-material guidance, along with mesh-detail instructions. Image and multi-view generation can prioritize the original reference colours using `texture_alignment: original_image`. Image enhancement and H3.5 input upscaling are enabled by default in the browser UI.

H3.5 is a preview release. Model availability, output behaviour and credit prices can change. The published preview pricing currently lists 40 credits for Standard, 65 credits for High (detailed geometry + detailed textures), and 75 credits for Ultra (detailed geometry + Extreme textures). Always check the provider's live billing page before making spending decisions. A preview/API account may or may not receive promotional trial credits.

If an API account does not yet have access to H3.5 Preview, set `TRIPO_MODEL=v3.1-20260211` in Vercel to use the earlier H3.1 model. In that case, confirm current texture parameter compatibility in the provider documentation.

## API setup

1. Create an API key in the Tripo developer console: https://developers.tripo3d.ai/en/keys
2. In Vercel, open **Project → Settings → Environment Variables**.
3. Add `TRIPO_API_KEY` with the private API key. Never put the key in browser code, share it in chat, or commit it to GitHub.
4. Optional environment variables:
   - `TRIPO_API_BASE=https://openapi.tripo3d.ai/v3`
   - `TRIPO_MODEL=v3.5-20261108`
5. Redeploy after changing environment variables.

The API key belongs to the site owner. Public visitors' generations use the owner's provider credits. Before opening the site broadly, add appropriate authentication, abuse prevention and billing safeguards. The browser interface does not impose a per-user generation counter, but provider credits are still finite and are not unlimited.

## Image upload

The browser accepts PNG, JPEG and WebP. Large images are resized and converted to JPEG before upload so the request remains under the usual Vercel function payload threshold. The generated reference-image upload is limited to about 3.35 MB after browser-side compression.

Multi-view mode accepts two to four images, requires a front view, and sends each view using the documented view-key format.

## Viewer and export

The 3D viewport uses Three.js with studio environment lighting, colour-managed rendering, soft shadows, orbit controls, automatic framing and mesh/material/triangle statistics.

**GLB is the recommended export format** because it can retain supported colour textures and PBR materials in one file. OBJ export provides mesh geometry but does not package the complete PBR texture set.

The model gallery is stored in the visitor's browser only. Provider download and preview URLs may expire, so export important models promptly after generation.

## Deploy

Import this repository into Vercel. No build command is required. Set the environment variables and redeploy.

## Local development

Requires Node.js 20 or newer.

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Add a private `TRIPO_API_KEY`.
4. Run `npm run dev`.

