import formidable from "formidable";
import fs from "node:fs/promises";

export const config = { api: { bodyParser: false } };
const ENGINE_URL = (process.env.OWN_3D_AI_URL || "").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!ENGINE_URL) return res.status(503).json({ error: "Your own 3D AI engine is not connected yet." });
  let tempPath;
  try {
    const form = formidable({
      maxFiles: 1, maxFileSize: 20 * 1024 * 1024, allowEmptyFiles: false,
      filter: ({ mimetype }) => ["image/png", "image/jpeg"].includes(mimetype)
    });
    const [, files] = await form.parse(req);
    const uploaded = Array.isArray(files.image) ? files.image[0] : files.image;
    if (!uploaded) return res.status(400).json({ error: "Choose a PNG or JPG image (maximum 20 MB)." });
    tempPath = uploaded.filepath;
    const bytes = await fs.readFile(tempPath);
    const body = new FormData();
    body.append("image", new Blob([bytes], { type: uploaded.mimetype }), uploaded.originalFilename || "reference-image");
    const response = await fetch(`${ENGINE_URL}/v1/uploads`, {
      method: "POST",
      headers: process.env.OWN_3D_AI_KEY ? { Authorization: `Bearer ${process.env.OWN_3D_AI_KEY}` } : {},
      body
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.fileToken) return res.status(response.status >= 400 ? response.status : 502).json({ error: data.error || "Your AI engine could not accept the image." });
    return res.status(200).json({ fileToken: data.fileToken });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Image upload failed." });
  } finally {
    if (tempPath) await fs.unlink(tempPath).catch(() => {});
  }
}
