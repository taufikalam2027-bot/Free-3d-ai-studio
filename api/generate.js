const ENGINE_URL = (process.env.OWN_3D_AI_URL || "").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!ENGINE_URL) return res.status(503).json({ error: "Your own 3D AI engine is not connected yet. Configure OWN_3D_AI_URL in Vercel." });
  try {
    const { prompt = "", mode = "text", fileToken, style = "realistic", quality = "Standard" } = req.body || {};
    if (!["text", "image"].includes(mode)) return res.status(400).json({ error: "Invalid generation mode." });
    if (mode === "text" && (typeof prompt !== "string" || prompt.trim().length < 3 || prompt.length > 1024)) {
      return res.status(400).json({ error: "Enter a description between 3 and 1024 characters." });
    }
    if (mode === "image" && (typeof fileToken !== "string" || !fileToken)) {
      return res.status(400).json({ error: "Upload a reference image first." });
    }
    const response = await fetch(`${ENGINE_URL}/v1/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.OWN_3D_AI_KEY ? { Authorization: `Bearer ${process.env.OWN_3D_AI_KEY}` } : {})
      },
      body: JSON.stringify({ mode, prompt: prompt.trim(), fileToken, style, quality })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.taskId) return res.status(response.status >= 400 ? response.status : 502).json({ error: data.error || "Your AI engine could not start generation." });
    return res.status(200).json({ taskId: data.taskId });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not connect to your own AI engine." });
  }
}
