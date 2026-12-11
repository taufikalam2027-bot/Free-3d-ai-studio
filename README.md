# Free3DModelGenerator.com

A Vercel-hosted 3D creation studio with text-to-3D, image-to-3D, an interactive Three.js viewer, GLB import/export, OBJ geometry export and a browser-local model gallery.

## Open-source AI engines embedded in the website

The website now provides two hosted open-source model demos that work without a Tripo API key:

### 1. Text-to-3D — TRELLIS Text XL

- Public Hugging Face Space: https://huggingface.co/spaces/vpyr/TRELLIS-text-xlarge-demo
- Model family: Microsoft TRELLIS text-conditioned generation.
- Output: colourized GLB with interactive preview.
- Hosting: community-operated Hugging Face ZeroGPU Space.
- The model weights are published under the TRELLIS MIT license; check the Space and model cards for current details.

### 2. Image-to-3D — Microsoft TRELLIS.2 4B

- Public Hugging Face Space: https://huggingface.co/spaces/microsoft/TRELLIS.2
- Model: Microsoft TRELLIS.2-4B, a 4-billion-parameter image-to-3D model.
- Output: high-fidelity GLB with PBR attributes such as base colour, roughness, metallic and opacity.
- The model and code are MIT licensed.
- Runtime: the model requires an NVIDIA GPU with at least 24 GB VRAM; the public Space currently runs using Hugging Face ZeroGPU.

The website embeds these public Spaces directly. The AI inference runs on Hugging Face's shared GPU infrastructure, not on the Vercel frontend/serverless functions. The user must enter the prompt or upload the image again inside the embedded AI panel. After generation, download the GLB and use **Import GLB** in the website's viewer to inspect, rotate and export the asset.

### Free GPU usage limits

ZeroGPU is shared infrastructure, not an unlimited free compute service. Hugging Face currently documents:
- Unauthenticated users: 2 minutes of GPU time per day.
- Free accounts: 5 minutes of GPU time per day.
- Queues and temporary capacity shortages may occur.

These quotas are subject to change and apply to the ZeroGPU provider/account usage. The website does not own or control this third-party quota.

## Optional Tripo API mode

The original custom generation panel can still use the Tripo API if the site owner configures `TRIPO_API_KEY` in Vercel Environment Variables. If no key is configured or Tripo generation fails, the Generate button opens the appropriate open-source TRELLIS panel instead.

The Tripo model is an external generation API, not a model trained by this website. Provider credits are finite and costs can change.

### Tripo H3.5 quality controls

- Standard — standard geometry and texture.
- High — detailed geometry and detailed texture.
- Ultra — detailed geometry and Extreme texture.
- Style-specific face budgets, optional model seed, optional approximate auto-sizing and image colour preservation.

These are request settings and do not guarantee a specific geometry quality or exact measurements.

## Viewer and export

The 3D viewer uses Three.js with studio environment lighting, colour-managed rendering, soft shadows, orbit controls, automatic framing and mesh/material/triangle statistics.

- Import a downloaded GLB using **Import GLB**.
- Export GLB to preserve supported textures and PBR materials.
- OBJ export provides geometry but does not package the complete PBR texture set.

The gallery is stored in the visitor's browser only. Provider download URLs may expire, so download important models promptly.

## Image upload

The optional Tripo image-upload path accepts PNG, JPEG and WebP. Large images are resized and converted to JPEG before upload to stay under the Vercel function payload threshold.

## Tests and deployment

Run syntax/configuration checks and simulated generation API tests:

```bash
npm install
npm run check
```

GitHub Actions runs these checks on pushes and pull requests. Vercel deploys the frontend and API when connected to the repository.

## Local development

Requires Node.js 20 or newer.

1. Run `npm install`.
2. Optional: copy `.env.example` to `.env` and add a private Tripo API key.
3. Run `npm run dev`.

