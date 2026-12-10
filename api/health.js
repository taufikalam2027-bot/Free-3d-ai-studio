export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  return res.status(200).json({
    ok: true,
    service: "Free3D AI Studio",
    providerConfigured: Boolean(process.env.TRIPO_API_KEY),
    provider: "Tripo API v3"
  });
}
