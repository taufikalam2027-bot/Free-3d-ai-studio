export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const configured = Boolean(process.env.OWN_3D_AI_URL);
  return res.status(200).json({
    ok: true,
    service: "Free3D AI Studio",
    engineConfigured: configured,
    engine: "Private Free3D AI Engine",
    message: configured ? "Your own AI engine endpoint is configured." : "Connect your own GPU inference server using OWN_3D_AI_URL."
  });
}
