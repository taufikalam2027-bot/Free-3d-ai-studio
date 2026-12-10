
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
        error: "TRIPO_API_KEY is not configured in Vercel."
      });
    }

    const {
      prompt,
      mode = "text",
      fileToken,
      modelVersion = "v2.5-20250123"
    } = req.body || {};

    if (mode === "text" && !prompt?.trim()) {
      return res.status(400).json({
        error: "Please enter a 3D model prompt."
      });
    }

    if (mode === "image" && !fileToken) {
      return res.status(400).json({
        error: "An uploaded image file token is required."
      });
    }

    const endpoint =
      mode === "image"
        ? "image_to_model"
        : "text_to_model";

    const input =
      mode === "image"
        ? { file: { type: "png", file_token: fileToken } }
        : { prompt: prompt.trim() };

    const response = await fetch(
      `${process.env.TRIPO_API_BASE || "https://api.tripo3d.ai/v2/openapi"}/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          type: endpoint,
          model_version: modelVersion,
          ...input
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || "3D generation request failed.",
        details: data
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Internal server error."
    });
  }
}
