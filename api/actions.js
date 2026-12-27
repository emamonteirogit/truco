const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function db(...comando) {
  const r = await fetch(URL_DB, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(comando)
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || "Error de base de datos");
  return j.result;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });
  if (!URL_DB || !TOKEN) return res.status(500).json({ error: "Falta conectar la base de datos" });
  try {
    const { action, args = {} } = req.body || {};
    if (action === "records.list") {
      const filas = await db("HVALS", "truco");
      return res.json({ data: { records: filas.map(f => JSON.parse(f)) } });
    }
    if (action === "records.create" || action === "records.replace") {
      const id = String(args.id || args.idempotency_key || Date.now());
      const registro = { id, value: args.value };
      const texto = JSON.stringify(registro);
      if (texto.length > 50000) return res.status(413).json({ error: "Sala demasiado grande" });
      await db("HSET", "truco", id, texto);
      await db("EXPIRE", "truco", 86400);
      return res.json({ data: registro });
    }
    res.status(400).json({ error: "Acción desconocida" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "No se pudo guardar la sala" });
  }
};
