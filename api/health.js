const MODEL_VERSION = process.env.TRIPO_MODEL || "v3.5-20261108";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const configured = Boolean(process.env.TRIPO_API_KEY);
  return res.status(200).json({
    ok: true,
    service: "Free3DModelGenerator.com",
    provider: "Tripo API",
    model: MODEL_VERSION,
    providerConfigured: configured,
    message: configured
      ? "3D generation API is configured."
      : "Add TRIPO_API_KEY in Vercel Environment Variables to enable generation."
  });
}
