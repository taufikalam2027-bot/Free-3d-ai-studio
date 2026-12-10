const ENGINE_URL = (process.env.OWN_3D_AI_URL || "").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  if (!ENGINE_URL) return res.status(503).json({ error: "Your own 3D AI engine is not connected yet." });
  const taskId = req.query?.taskId;
  if (!taskId || typeof taskId !== "string") return res.status(400).json({ error: "Missing taskId." });
  try {
    const response = await fetch(`${ENGINE_URL}/v1/tasks/${encodeURIComponent(taskId)}`, {
      headers: process.env.OWN_3D_AI_KEY ? { Authorization: `Bearer ${process.env.OWN_3D_AI_KEY}` } : {}
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.task) return res.status(response.status >= 400 ? response.status : 502).json({ error: data.error || "Could not retrieve task status." });
    return res.status(200).json({ task: data.task });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not connect to your AI engine." });
  }
}
