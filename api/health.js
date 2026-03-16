import { initDB } from '../lib/db.js';

export default async function handler(req, res) {
  try {
    await initDB();
    return res.status(200).json({ ok: true, message: 'Calendário de Estágios API online', timestamp: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
