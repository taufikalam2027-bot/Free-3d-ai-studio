const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI generation is not configured yet." });

  const taskId = req.query && req.query.taskId;
  if (typeof taskId !== "string" || !/^[a-zA-Z0-9_-]{3,200}$/.test(taskId)) {
    return res.status(400).json({ error: "Missing or invalid taskId." });
  }

  try {
    const response = await fetch(API_BASE + "/tasks/" + encodeURIComponent(taskId), {
      method: "GET",
      headers: { Authorization: "Bearer " + apiKey },
      signal: AbortSignal.timeout(20000)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.code !== 0 || !data.data) {
      const status = response.status >= 400 && response.status < 600 ? response.status : 502;
      return res.status(status).json({
        error: data.message || data.error || data.data?.message || "Could not retrieve generation progress."
      });
    }

    return res.status(200).json({ task: data.data });
  } catch (error) {
    const message = error.name === "TimeoutError"
      ? "The AI provider took too long to respond. Please check again."
      : (error.message || "Could not connect to the generation service.");
    return res.status(502).json({ error: message });
  }
}
