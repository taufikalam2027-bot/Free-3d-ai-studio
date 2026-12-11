const API_BASE = (process.env.TRIPO_API_BASE || "https://openapi.tripo3d.ai/v3").replace(/\/$/, "");
const MODEL_VERSION = process.env.TRIPO_MODEL || "v3.5-20261108";
const TEXTURE_VERSION = "v3.5-20260815";

const STYLE_GUIDANCE = {
  realistic: "photorealistic product-quality 3D asset, believable proportions, precise surface details",
  lowpoly: "intentional low-poly 3D art, clean faceted surfaces, attractive simplified geometry",
  cartoon: "polished cartoon 3D style, expressive shapes, smooth rounded forms and appealing proportions",
  game: "production-ready game asset, clean silhouette, coherent parts and efficient readable forms",
  architectural: "architectural visualization, accurate structural proportions, crisp edges and carefully defined details"
};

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

  // Keep optimized styles within practical polygon budgets even in High/Ultra mode.
  if (style === "lowpoly") settings.face_limit = 50000;
  if (style === "game") settings.face_limit = 100000;
  return settings;
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maxLength) : "";
}

function buildDetailedPrompt(prompt, style, colors, materials) {
  const parts = [
    cleanText(prompt, 720),
    STYLE_GUIDANCE[style] || STYLE_GUIDANCE.realistic,
    colors ? "Color palette: " + cleanText(colors, 110) : "Use a rich, coherent full-color palette with clearly differentiated object parts.",
    materials ? "Surface materials: " + cleanText(materials, 110) : "Use physically plausible surface materials with visible material variation.",
    "Create one complete, coherent 3D object with a clear silhouette, accurate proportions, well-defined components, crisp edges and fine surface details. Use full-color PBR base-colour, roughness, metallic and normal detail maps. Do not make a plain gray clay model."
  ];

  let result = "";
  for (const part of parts) {
    if (!part) continue;
    const addition = (result ? ". " : "") + part;
    if (result.length + addition.length > 1024) {
      const remaining = 1024 - result.length - (result ? 2 : 0);
      if (remaining > 24) result += (result ? ". " : "") + part.slice(0, remaining);
      break;
    }
    result += addition;
  }
  return result.slice(0, 1024);
}

function optionalSeed(value) {
  if (value === undefined || value === null || value === "") return {};
  const seed = Number(value);
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 2147483647) {
    throw new Error("Seed must be a whole number from 0 to 2147483647.");
  }
  return { model_seed: seed };
}

function providerError(data, fallback) {
  return data?.message || data?.error || data?.data?.message || fallback;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.TRIPO_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "AI generation is not configured. The site owner must add TRIPO_API_KEY in Vercel Environment Variables." });
  }

  try {
    const {
      prompt = "",
      mode = "text",
      fileToken,
      style = "realistic",
      quality = "Standard",
      colorNotes = "",
      materialNotes = "",
      preserveColors = true,
      enhanceImage = true,
      autoSize = false,
      modelSeed
    } = req.body || {};

    if (!["text", "image"].includes(mode)) return res.status(400).json({ error: "Invalid generation mode." });
    if (!["Standard", "High", "Ultra"].includes(quality)) return res.status(400).json({ error: "Choose a valid quality level." });
    if (!Object.hasOwn(STYLE_GUIDANCE, style)) return res.status(400).json({ error: "Choose a valid model style." });

    if (mode === "text" && (typeof prompt !== "string" || prompt.trim().length < 3 || prompt.trim().length > 720)) {
      return res.status(400).json({ error: "Enter a model description between 3 and 720 characters." });
    }
    if (mode === "image" && (typeof fileToken !== "string" || !/^file_[a-zA-Z0-9_-]+$/.test(fileToken))) {
      return res.status(400).json({ error: "Upload a valid reference image first." });
    }

    const body = {
      model: MODEL_VERSION,
      texture: true,
      pbr: true,
      texture_version: TEXTURE_VERSION,
      delight: false,
      export_uv: true,
      auto_size: autoSize === true,
      ...qualitySettings(quality, style),
      ...optionalSeed(modelSeed)
    };

    let endpoint;
    if (mode === "text") {
      endpoint = "text-to-model";
      body.prompt = buildDetailedPrompt(prompt, style, colorNotes, materialNotes);
      body.negative_prompt = "blurry, low quality, broken mesh, missing parts, floating fragments, plain gray clay, monochrome, watermark, labels, text";
    } else {
      endpoint = "image-to-model";
      body.input = fileToken;
      body.enable_image_autofix = enhanceImage !== false;
      // Input upscaling is a H3.5-only parameter. Do not send it to fallback model versions.
      if (MODEL_VERSION === "v3.5-20261108") body.upscale = enhanceImage !== false;
      body.texture_alignment = preserveColors !== false ? "original_image" : "geometry";
      body.orientation = "default";
    }

    const response = await fetch(API_BASE + "/generation/" + endpoint, {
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
      return res.status(status).json({ error: providerError(data, "The AI provider could not start generation. Check model access, request settings and account credits.") });
    }

    return res.status(200).json({ taskId: data.data.task_id, model: MODEL_VERSION, quality });
  } catch (error) {
    const status = error.message && error.message.startsWith("Seed must") ? 400 : 502;
    return res.status(status).json({ error: error.message || "Could not connect to the 3D generation service." });
  }
}
