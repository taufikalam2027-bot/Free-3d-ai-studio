import formidable from "formidable";
import fs from "node:fs/promises";

export const config = { api: { bodyParser: false } };
const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  let tempPath;
  try {
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "TRIPO_API_KEY is not configured in Vercel." });

    const form = formidable({
      maxFiles: 1,
      maxFileSize: 20 * 1024 * 1024,
      allowEmptyFiles: false,
      filter: ({ mimetype }) => ["image/png", "image/jpeg", "image/webp"].includes(mimetype)
    });
    const [fields, files] = await form.parse(req);
    const uploaded = Array.isArray(files.image) ? files.image[0] : files.image;
    if (!uploaded) return res.status(400).json({ error: "Choose a PNG, JPG, or WEBP image (maximum 20 MB)." });
    tempPath = uploaded.filepath;

    const imageBuffer = await fs.readFile(tempPath);
    const uploadForm = new FormData();
    uploadForm.append("file", new Blob([imageBuffer], { type: uploaded.mimetype }), uploaded.originalFilename || "reference-image");

    const response = await fetch(`${API_BASE}/files`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: uploadForm
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data?.data?.file_token) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        error: data.message || "Image upload failed."
      });
    }
    return res.status(200).json({ fileToken: data.data.file_token });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Image upload failed." });
  } finally {
    if (tempPath) await fs.unlink(tempPath).catch(() => {});
  }
}
