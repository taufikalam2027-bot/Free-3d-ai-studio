
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.TRIPO_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "TRIPO_API_KEY is not configured."
      });
    }

    const taskId = req.query?.taskId;

    if (!taskId) {
      return res.status(400).json({
        error: "Missing taskId."
      });
    }

    const response = await fetch(
      `${process.env.TRIPO_API_BASE || "https://api.tripo3d.ai/v2/openapi"}/task/${encodeURIComponent(taskId)}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || "Could not retrieve task status.",
        details: data
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Internal server error."
    });
  }
}
