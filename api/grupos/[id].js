import { getGrupo, updateGrupo, deleteGrupo, initDB } from '../../lib/db.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!process.env.POSTGRES_URL) {
    return res.status(500).json({
      ok: false,
      error: 'Variável POSTGRES_URL não configurada na Vercel.'
    });
  }

  const { id } = req.query;
  if (!id) return res.status(400).json({ ok: false, error: 'ID obrigatório' });

  try {
    await initDB();

    if (req.method === 'GET') {
      const grupo = await getGrupo(id);
      if (!grupo) return res.status(404).json({ ok: false, error: 'Não encontrado' });
      return res.status(200).json({ ok: true, data: grupo });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const grupo = await updateGrupo(id, body);
      if (!grupo) return res.status(404).json({ ok: false, error: 'Não encontrado' });
      return res.status(200).json({ ok: true, data: grupo });
    }

    if (req.method === 'DELETE') {
      await deleteGrupo(id);
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ ok: false, error: 'Método não permitido' });

  } catch (err) {
    console.error('[/api/grupos/[id]]', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
