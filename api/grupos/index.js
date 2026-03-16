import { getAllGrupos, createGrupo, initDB } from '../../lib/db.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await initDB();

    if (req.method === 'GET') {
      const grupos = await getAllGrupos();
      return res.status(200).json({ ok: true, data: grupos });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

      // Bulk import
      if (Array.isArray(body)) {
        const { bulkInsert } = await import('../../lib/db.js');
        await bulkInsert(body);
        const grupos = await getAllGrupos();
        return res.status(200).json({ ok: true, imported: body.length, data: grupos });
      }

      const grupo = await createGrupo(body);
      return res.status(201).json({ ok: true, data: grupo });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });

  } catch (err) {
    console.error('[/api/grupos]', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
