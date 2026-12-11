# Free3DModelGenerator.com

A Vercel-hosted 3D creation studio with text-to-3D, image-to-3D, multi-view reconstruction, an interactive Three.js viewer, PBR-aware GLB export, OBJ geometry export and a browser-local model gallery.

## Generation engine

The hosted generation backend currently uses the Tripo H3.5 Preview API (v3.5-20261108). This is an external model service connected to this project; the website is not itself a newly trained foundation 3D model.

H3.5 supports text, image and multi-view generation, PBR materials, high-resolution input upscaling, and up to 5 million mesh faces when detailed geometry is selected.

### Quality and geometry budgets

| Preset | Geometry | Texture | H3.5 maximum face budget |
| --- | --- | --- | ---: |
| Standard | Standard | Standard | Up to 2 million |
| High | Detailed | Detailed / HD | Up to 3.5 million |
| Ultra | Detailed | Extreme / 8K | Up to 5 million |

These are request limits, not a promise that every output will use the full face count. The AI may choose fewer faces based on the input and object. Game style caps geometry at 100,000 faces and Low Poly at 50,000 to avoid creating unnecessarily heavy files.

### Colour, materials and reconstruction

- Every generation requests texture maps and PBR materials.
- Text prompts include explicit shape, proportion, part-detail, colour and surface-material guidance.
- Image and multi-view requests can prioritize the source-image colour palette with texture_alignment: original_image.
- Image auto-fix is enabled by default; H3.5 input upscaling can also be toggled.
- The optional model seed lets a user reproduce the same geometry with the same input. A different seed can explore another result.
- Optional auto-size asks the AI to scale the object in metres. It is an estimate, not a guarantee of real-world measurement accuracy.

No AI service can guarantee a perfect reconstruction from one image. A single image cannot show hidden sides, and multi-view results depend on consistent angles, lighting and object visibility. Clean reference images and 2–4 well-aligned views usually provide more useful information to the model.

## H3.5 API usage and cost

H3.5 is a preview model and its pricing/capabilities may change. The provider's current published preview schedule lists approximately:

- Standard geometry + standard texture: 40 credits.
- Detailed geometry + detailed texture (High): 65 credits.
- Detailed geometry + Extreme 8K texture (Ultra): 75 credits.

This corresponds to about US$0.40, US$0.65 and US$0.75 respectively at the current published rate; verify the live provider billing page before use. Trial credits, if offered to an account, are promotional and not guaranteed. The service is not unlimited or permanently free.

Official documentation:
- H3.5 model and limits: https://developers.tripo3d.ai/en/models/v3-5
- Text-to-3D: https://developers.tripo3d.ai/en/docs/generation-text-to-model/standard
- Image-to-3D: https://developers.tripo3d.ai/en/docs/generation-image-to-model/standard
- Multi-view-to-3D: https://developers.tripo3d.ai/en/docs/generation-multiview-to-model/standard

## Other no-credit 3D tools

These are independent alternatives, not APIs integrated into this website. Their pricing, availability, and claims can change.

- **3D AI Studio** (https://3daistudio.pro/en): the website currently advertises anonymous text/image-to-3D generation with no signup and no credits, using Hunyuan3D-2. This is the site's own claim.
- **Hi3D.pro** (https://hi3d.pro/): its homepage currently advertises free image-to-3D use with no signup and no credit meter. This is a separate third-party website; its operator and relationship to other similarly named products are not independently verified. Do not upload private images.
- **Modly 3D** (https://www.modly3d.com/): a free local desktop app. Generation runs on the user's own computer after downloading the application and model files, so there are no per-generation cloud API credits. It is not a browser-only website and needs compatible hardware and disk space.
- **Microsoft TRELLIS.2** (https://github.com/microsoft/TRELLIS.2): an open-source 3D generation project with full PBR material support. It is a developer/self-host route, not a free hosted web service; its published setup is Linux-based and expects a high-memory NVIDIA GPU (24 GB VRAM minimum in the repository's instructions).

## API setup

1. Create an API key in the Tripo developer console: https://developers.tripo3d.ai/en/keys
2. In Vercel, open Project → Settings → Environment Variables.
3. Add TRIPO_API_KEY with the private API key. Never put the key in browser code, chat messages, or GitHub.
4. Optional environment variables: TRIPO_API_BASE=https://openapi.tripo3d.ai/v3 and TRIPO_MODEL=v3.5-20261108.
5. Redeploy after changing environment variables.

The API key belongs to the site owner. Public visitors' generations use the owner's provider credits. Before opening the site broadly, add authentication, abuse prevention and billing safeguards. The browser does not impose a per-user generation counter, but the provider's credits are finite.

For H3.5 accounts that do not have model access, an older model can be selected using TRIPO_MODEL=v3.1-20260211. The backend automatically adjusts face budgets for that older model and does not send the H3.5-only upscale flag.

## Image upload

The browser accepts PNG, JPEG and WebP. Large images are resized and converted to JPEG before upload so the request remains under the usual Vercel function payload threshold. The uploaded reference is limited to about 3.35 MB after browser-side compression.

Multi-view mode accepts two to four images, requires a front view, and sends each view using the documented semantic view-key format.

## Viewer and export

The 3D viewport uses Three.js with studio environment lighting, colour-managed rendering, soft shadows, orbit controls, automatic framing and mesh/material/triangle statistics.

GLB is the recommended export format because it can retain supported colour textures and PBR materials in one file. OBJ export provides mesh geometry but does not package the complete PBR texture set.

The model gallery is stored in the visitor's browser only. Provider download and preview URLs may expire, so export important models promptly after generation.

## Tests and deployment

Run the syntax/configuration check and simulated generation API tests with:

```bash
npm install
npm run check
```

The GitHub Actions workflow runs these checks on pushes and pull requests. Vercel deploys the static site and serverless API endpoints when connected to the repository.

## Local development

Requires Node.js 20 or newer.

1. Run npm install.
2. Copy .env.example to .env.
3. Add a private TRIPO_API_KEY.
4. Run npm run dev.
