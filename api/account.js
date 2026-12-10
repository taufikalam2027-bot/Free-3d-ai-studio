export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({error:"Method not allowed"});
  return res.status(200).json({provider:"Tripo API",configured:Boolean(process.env.TRIPO_API_KEY),message:"Account balance is kept private."});
}