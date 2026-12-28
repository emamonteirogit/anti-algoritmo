export default async function handler(req, res) {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
      return res.status(500).json({ error: "Faltan variables en Vercel: SUPABASE_URL o SUPABASE_ANON_KEY. Ponelas en Settings > Environment Variables y hacé Redeploy." });
    }
    if (req.method === "GET") {
      const r = await fetch(`${url}/rest/v1/pa_plans?select=*&order=created_at.desc`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      const text = await r.text();
      if (!r.ok) return res.status(r.status).json({ error: "Supabase respondió " + r.status + ": " + text.slice(0,500) + " - Revisá que exista la tabla pa_plans y las policies." });
      return res.status(200).json(JSON.parse(text || "[]"));
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const r = await fetch(`${url}/rest/v1/pa_plans`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify(body)
      });
      const text = await r.text();
      if (!r.ok) return res.status(r.status).json({ error: "Supabase respondió " + r.status + ": " + text.slice(0,500) });
      return res.status(r.status).json(JSON.parse(text || "[]"));
    }
    return res.status(405).json({ error: "Método no permitido" });
  } catch (e) {
    return res.status(500).json({ error: "Error en api/plans.js: " + (e && e.message ? e.message : String(e)) });
  }
}
