const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
const MODEL_VERSION = "v3.1-20260211";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({error:"AI generation is not configured. Add TRIPO_API_KEY in Vercel."});
  try {
    const {views,quality="Standard"} = req.body || {};
    const allowed = ["front","left","back","right"];
    if (!views || typeof views !== "object" || Array.isArray(views)) return res.status(400).json({error:"Provide view image tokens."});
    const keys = Object.keys(views);
    if (!views.front || keys.length < 2 || keys.length > 4 || keys.some(k => !allowed.includes(k) || typeof views[k] !== "string" || !views[k].startsWith("file_"))) return res.status(400).json({error:"Upload 2–4 valid images of the same object. Front view is required."});
    const inputs = allowed.filter(v => views[v]).map(v => ({[v]:views[v]}));
    const detailed = quality === "High" || quality === "Ultra";
    const body = {model:MODEL_VERSION,inputs,texture:true,pbr:true,geometry_quality:detailed ? "detailed" : "standard",texture_quality:quality === "Ultra" ? "detailed" : "standard"};
    const response = await fetch(API_BASE+"/generation/multiview-to-model",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+apiKey},body:JSON.stringify(body)});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data.data || !data.data.task_id) return res.status(response.status >= 400 ? response.status : 502).json({error:data.message || data.error || "The AI provider could not start multi-view generation."});
    return res.status(200).json({taskId:data.data.task_id});
  } catch (error) { return res.status(502).json({error:error.message || "Could not connect to the 3D generation service."}); }
}