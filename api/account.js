const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({error:"Method not allowed"});
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({error:"The site owner has not configured the generation API key."});
  try {
    const response = await fetch(API_BASE+"/account/balance",{headers:{Authorization:"Bearer "+apiKey}});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0) return res.status(response.status >= 400 ? response.status : 502).json({error:data.message || "Could not read API account balance."});
    return res.status(200).json({account:data.data});
  } catch (error) { return res.status(502).json({error:error.message || "Account request failed."}); }
}