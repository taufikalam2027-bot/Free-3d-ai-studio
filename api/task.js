const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "TRIPO_API_KEY is not configured in Vercel." });

    const taskId = req.query?.taskId;
    if (!taskId || typeof taskId !== "string") return res.status(400).json({ error: "Missing taskId." });

    const response = await fetch(`${API_BASE}/tasks/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data.data) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        error: data.message || "Could not retrieve task status."
      });
    }
    return res.status(200).json({ task: data.data });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Internal server error." });
  }
}
