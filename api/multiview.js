const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
const MODEL_VERSION = process.env.TRIPO_MODEL || "v3.5-20261108";
const TEXTURE_VERSION = "v3.5-20260815";

function geometryLimits() {
  if (MODEL_VERSION === "v3.5-20261108") {
    return { standard: 2000000, detailed: 5000000, high: 3500000 };
  }
  if (MODEL_VERSION === "v3.1-20260211") {
    return { standard: 1500000, detailed: 2000000, high: 1800000 };
  }
  return { standard: 1000000, detailed: 2000000, high: 1800000 };
}

function qualitySettings(quality, style) {
  const limits = geometryLimits();
  let settings;
  switch (quality) {
    case "Ultra":
      settings = { geometry_quality: "detailed", texture_quality: "extreme", face_limit: limits.detailed };
      break;
    case "High":
      settings = { geometry_quality: "detailed", texture_quality: "detailed", face_limit: limits.high };
      break;
    default:
      settings = { geometry_quality: "standard", texture_quality: "standard", face_limit: limits.standard };
  }
  if (style === "lowpoly") settings.face_limit = 50000;
  if (style === "game") settings.face_limit = 100000;
  return settings;
}

function optionalSeed(value) {
  if (value === undefined || value === null || value === "") return {};
  const seed = Number(value);
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 2147483647) {
    throw new Error("Seed must be a whole number from 0 to 2147483647.");
  }
  return { model_seed: seed };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI generation is not configured. Add TRIPO_API_KEY in Vercel." });

  try {
    const {
      views,
      quality = "Standard",
      style = "realistic",
      preserveColors = true,
      enhanceImage = true,
      autoSize = false,
      modelSeed
    } = req.body || {};

    if (!["Standard", "High", "Ultra"].includes(quality)) return res.status(400).json({ error: "Choose a valid quality level." });
    if (!["realistic", "lowpoly", "cartoon", "game", "architectural"].includes(style)) return res.status(400).json({ error: "Choose a valid model style." });

    const allowed = ["front", "left", "back", "right"];
    if (!views || typeof views !== "object" || Array.isArray(views)) return res.status(400).json({ error: "Provide reference images from different views." });

    const keys = Object.keys(views);
    if (!views.front || keys.length < 2 || keys.length > 4 ||
        keys.some(key => !allowed.includes(key) || typeof views[key] !== "string" || !/^file_[a-zA-Z0-9_-]+$/.test(views[key]))) {
      return res.status(400).json({ error: "Upload 2–4 valid images of the same object. A front view is required." });
    }

    const inputs = allowed.filter(view => views[view]).map(view => ({ [view]: views[view] }));
    const body = {
      model: MODEL_VERSION,
      inputs,
      texture: true,
      pbr: true,
      texture_version: TEXTURE_VERSION,
      delight: false,
      texture_alignment: preserveColors !== false ? "original_image" : "geometry",
      orientation: "default",
      export_uv: true,
      auto_size: autoSize === true,
      ...qualitySettings(quality, style),
      ...optionalSeed(modelSeed)
    };

    // H3.5 alone supports the input upscaling switch.
    if (MODEL_VERSION === "v3.5-20261108") body.upscale = enhanceImage !== false;

    const response = await fetch(API_BASE + "/generation/multiview-to-model", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.code !== 0 || !data.data?.task_id) {
      const status = response.status >= 400 && response.status < 600 ? response.status : 502;
      return res.status(status).json({
        error: data.message || data.error || data.data?.message || "The AI provider could not start multi-view generation. Check model access, request settings and credits."
      });
    }

    return res.status(200).json({ taskId: data.data.task_id, model: MODEL_VERSION, quality });
  } catch (error) {
    const status = error.message && error.message.startsWith("Seed must") ? 400 : 502;
    return res.status(status).json({ error: error.message || "Could not connect to the 3D generation service." });
  }
}
