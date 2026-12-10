export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  return res.status(200).json({
    service: "Free3D AI Studio",
    engine: "Private Free3D AI Engine",
    note: "Usage and compute capacity are managed by your own AI server."
  });
}
