
import formidable from "formidable";
import fs from "node:fs/promises";

export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.TRIPO_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "TRIPO_API_KEY is not configured."
      });
    }

    const form = formidable({
      maxFiles: 1,
      maxFileSize: 10 * 1024 * 1024,
      allowEmptyFiles: false,
      filter: ({ mimetype }) =>
        ["image/png", "image/jpeg", "image/webp"].includes(mimetype)
    });

    const [fields, files] = await form.parse(req);
    const uploaded = files.image?.[0];

    if (!uploaded) {
      return res.status(400).json({
        error: "Please upload a PNG, JPG, or WEBP image."
      });
    }

    const imageBuffer = await fs.readFile(uploaded.filepath);

    const uploadForm = new FormData();

    uploadForm.append(
      "file",
      new Blob([imageBuffer], {
        type: uploaded.mimetype
      }),
      uploaded.originalFilename || "image.png"
    );

    const base =
      process.env.TRIPO_API_BASE ||
      "https://api.tripo3d.ai/v2/openapi";

    const response = await fetch(`${base}/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body: uploadForm
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || "Image upload failed.",
        details: data
      });
    }

    const fileToken =
      data?.data?.image_token ||
      data?.data?.file_token;

    if (!fileToken) {
      return res.status(502).json({
        error: "Upload succeeded but no image token was returned.",
        details: data
      });
    }

    return res.status(200).json({
      success: true,
      fileToken
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Image upload failed."
    });
  }
}
