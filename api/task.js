const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({error:"Method not allowed"});
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({error:"AI generation is not configured yet."});
  const taskId = req.query && req.query.taskId;
  if (!taskId || typeof taskId !== "string" || taskId.length > 200) return res.status(400).json({error:"Missing or invalid taskId."});
  try {
    const response = await fetch(API_BASE+"/tasks/"+encodeURIComponent(taskId),{headers:{Authorization:"Bearer "+apiKey}});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data.data) return res.status(response.status >= 400 ? response.status : 502).json({error:data.message || "Could not retrieve generation progress."});
    return res.status(200).json({task:data.data});
  } catch (error) { return res.status(502).json({error:error.message || "Could not connect to the generation service."}); }
}