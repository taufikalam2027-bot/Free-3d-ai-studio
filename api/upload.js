import formidable from "formidable";
import fs from "node:fs/promises";
export const config = {api:{bodyParser:false}};
const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({error:"Image upload is unavailable until the site owner configures TRIPO_API_KEY."});
  let tempPath;
  try {
    const form = formidable({maxFiles:1,maxFileSize:4*1024*1024,allowEmptyFiles:false,filter:({mimetype})=>["image/png","image/jpeg"].includes(mimetype)});
    const [,files] = await form.parse(req);
    const uploaded = Array.isArray(files.image) ? files.image[0] : files.image;
    if (!uploaded) return res.status(400).json({error:"Choose a PNG or JPG image. Large images are compressed in your browser before upload."});
    tempPath = uploaded.filepath;
    const bytes = await fs.readFile(tempPath);
    const uploadForm = new FormData();
    uploadForm.append("file",new Blob([bytes],{type:uploaded.mimetype}),uploaded.originalFilename || "reference-image.jpg");
    const response = await fetch(API_BASE+"/files",{method:"POST",headers:{Authorization:"Bearer "+apiKey},body:uploadForm});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.code !== 0 || !data.data || !data.data.file_token) return res.status(response.status >= 400 ? response.status : 502).json({error:data.message || data.error || "The AI provider could not upload this image."});
    return res.status(200).json({fileToken:data.data.file_token});
  } catch (error) {
    const message = error && error.httpCode === 413 ? "Image too large. Please choose a smaller image." : (error.message || "Image upload failed.");
    return res.status(400).json({error:message});
  } finally { if (tempPath) await fs.unlink(tempPath).catch(() => {}); }
}