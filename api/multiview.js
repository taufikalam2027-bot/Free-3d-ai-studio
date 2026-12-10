const ENGINE_URL = (process.env.OWN_3D_AI_URL || "").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!ENGINE_URL) return res.status(503).json({ error: "Your own 3D AI engine is not connected yet. Configure OWN_3D_AI_URL in Vercel." });
  try {
    const { views, style = "realistic", quality = "Standard" } = req.body || {};
    const allowed = ["front", "left", "back", "right"];
    if (!views || typeof views !== "object" || Array.isArray(views)) return res.status(400).json({ error: "Provide view image tokens." });
    const keys = Object.keys(views);
    if (!views.front || keys.length < 2 || keys.length > 4 || keys.some(k => !allowed.includes(k) || typeof views[k] !== "string")) {
      return res.status(400).json({ error: "Upload 2–4 images. Front view is required." });
    }
    const response = await fetch(`${ENGINE_URL}/v1/multiview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.OWN_3D_AI_KEY ? { Authorization: `Bearer ${process.env.OWN_3D_AI_KEY}` } : {})
      },
      body: JSON.stringify({ views, style, quality })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.taskId) return res.status(response.status >= 400 ? response.status : 502).json({ error: data.error || "Your AI engine could not start multi-view generation." });
    return res.status(200).json({ taskId: data.taskId });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not connect to your own AI engine." });
  }
}
