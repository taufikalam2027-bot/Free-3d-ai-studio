const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
const MODEL_VERSION = "v3.1-20260211";
function qualitySettings(q) {
  if (q === "Ultra") return { geometry_quality:"detailed", texture_quality:"detailed" };
  if (q === "High") return { geometry_quality:"detailed", texture_quality:"standard" };
  return { geometry_quality:"standard", texture_quality:"standard" };
}
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({error:"AI generation is not configured. The site owner must add TRIPO_API_KEY in Vercel Environment Variables."});
  try {
    const {prompt="", mode="text", fileToken, style="realistic", quality="Standard"} = req.body || {};
    if (!["text","image"].includes(mode)) return res.status(400).json({error:"Invalid generation mode."});
    if (mode === "text" && (typeof prompt !== "string" || prompt.trim().length < 3 || prompt.trim().length > 1024)) return res.status(400).json({error:"Enter a description between 3 and 1024 characters."});
    if (mode === "image" && (typeof fileToken !== "string" || !fileToken.startsWith("file_"))) return res.status(400).json({error:"Upload a reference image first."});
    const styles = {realistic:"realistic detailed 3D asset",lowpoly:"low-poly 3D style, clean simple topology",cartoon:"stylized cartoon 3D style",game:"game-ready 3D asset",architectural:"architectural visualization 3D model"};
    const finalPrompt = (prompt.trim()+", "+(styles[style] || styles.realistic)).slice(0,1024);
    const body = {model:MODEL_VERSION,texture:true,pbr:true,...qualitySettings(quality),...(mode === "text" ? {prompt:finalPrompt} : {input:fileToken,enable_image_autofix:true})};
    const endpoint = mode === "image" ? "image-to-model" : "text-to-model";
    const response = await fetch(API_BASE+"/generation/"+endpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+apiKey},body:JSON.stringify(body)});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data.data || !data.data.task_id) return res.status(response.status >= 400 ? response.status : 502).json({error:data.message || data.error || "The AI provider could not start generation."});
    return res.status(200).json({taskId:data.data.task_id});
  } catch (error) { return res.status(502).json({error:error.message || "Could not connect to the 3D generation service."}); }
}