const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "TRIPO_API_KEY is not configured in Vercel." });

    const { views, quality = "Standard" } = req.body || {};
    if (!views || typeof views !== "object" || Array.isArray(views)) {
      return res.status(400).json({ error: "Provide view image tokens." });
    }

    const allowed = ["front", "left", "back", "right"];
    const keys = Object.keys(views);
    if (keys.some(key => !allowed.includes(key))) {
      return res.status(400).json({ error: "Only front, left, back and right views are supported." });
    }
    if (!views.front || typeof views.front !== "string" || !views.front.startsWith("file_")) {
      return res.status(400).json({ error: "A front-view image is required." });
    }
    if (keys.length < 2 || keys.length > 4 || keys.some(key => typeof views[key] !== "string" || !views[key].startsWith("file_"))) {
      return res.status(400).json({ error: "Upload 2–4 valid images of the same object." });
    }

    const inputs = allowed
      .filter(view => views[view])
      .map(view => ({ [view]: views[view] }));

    const body = {
      inputs,
      model: "v3.1-20260211",
      texture: true,
      pbr: true,
      geometry_quality: quality === "High" || quality === "Ultra" ? "detailed" : "standard",
      texture_quality: quality === "Ultra" ? "detailed" : "standard"
    };

    const response = await fetch(`${API_BASE}/generation/multiview-to-model`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.code !== 0 || !data?.data?.task_id) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        error: data.message || data.error || "Tripo could not start the multi-view generation task."
      });
    }
    return res.status(200).json({ taskId: data.data.task_id });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Internal server error." });
  }
}
