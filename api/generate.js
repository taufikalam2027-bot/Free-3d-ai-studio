const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "TRIPO_API_KEY is not configured in Vercel." });

    const { prompt = "", mode = "text", fileToken, style = "realistic", quality = "Standard" } = req.body || {};
    if (!["text", "image"].includes(mode)) return res.status(400).json({ error: "Invalid generation mode." });
    if (mode === "text" && (typeof prompt !== "string" || prompt.trim().length < 3)) {
      return res.status(400).json({ error: "Please enter a model description (at least 3 characters)." });
    }
    if (mode === "text" && prompt.trim().length > 1024) {
      return res.status(400).json({ error: "Prompt must be 1024 characters or fewer." });
    }
    if (mode === "image" && (typeof fileToken !== "string" || !fileToken.startsWith("file_"))) {
      return res.status(400).json({ error: "Upload a reference image first." });
    }

    const styleHints = {
      realistic: "realistic detailed 3D asset",
      lowpoly: "low-poly 3D style, clean simple topology",
      cartoon: "stylized cartoon 3D style",
      game: "game-ready 3D asset",
      architectural: "architectural visualization 3D model"
    };
    const qualitySettings = quality === "Ultra"
      ? { geometry_quality: "detailed", texture_quality: "detailed" }
      : quality === "High"
        ? { geometry_quality: "detailed", texture_quality: "standard" }
        : { geometry_quality: "standard", texture_quality: "standard" };

    const body = {
      model: "v3.5-20261108",
      texture: true,
      pbr: true,
      ...qualitySettings,
      ...(mode === "text"
        ? { prompt: `${prompt.trim()}, ${styleHints[style] || styleHints.realistic}` }
        : { input: fileToken })
    };

    const endpoint = mode === "image" ? "image-to-model" : "text-to-model";
    const response = await fetch(`${API_BASE}/generation/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.code !== 0 || !data?.data?.task_id) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        error: data.message || data.error || "Tripo could not start the generation task."
      });
    }
    return res.status(200).json({ taskId: data.data.task_id });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Internal server error." });
  }
}
