import { getAllGrupos, createGrupo, bulkInsert, initDB } from '../../lib/db.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  // Diagnóstico: verifica se a variável de ambiente existe
  if (!process.env.POSTGRES_URL) {
    return res.status(500).json({
      ok: false,
      error: 'Variável POSTGRES_URL não configurada. Vá em Settings → Environment Variables na Vercel e adicione a connection string do banco.'
    });
  }

  try {
    await initDB();

    if (req.method === 'GET') {
      const grupos = await getAllGrupos();
      return res.status(200).json({ ok: true, data: grupos });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

      if (Array.isArray(body)) {
        await bulkInsert(body);
        const grupos = await getAllGrupos();
        return res.status(200).json({ ok: true, imported: body.length, data: grupos });
      }

      const grupo = await createGrupo(body);
      return res.status(201).json({ ok: true, data: grupo });
    }

    return res.status(405).json({ ok: false, error: 'Método não permitido' });

  } catch (err) {
    console.error('[/api/grupos]', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
