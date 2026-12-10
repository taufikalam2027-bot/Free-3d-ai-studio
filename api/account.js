const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const apiKey = process.env.TRIPO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "TRIPO_API_KEY is not configured in Vercel." });

    const response = await fetch(`${API_BASE}/account/balance`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        error: data.message || "Could not retrieve account balance."
      });
    }
    return res.status(200).json({ account: data.data });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Account request failed." });
  }
}
