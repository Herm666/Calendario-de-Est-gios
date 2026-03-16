import { initDB } from '../lib/db.js';

export default async function handler(req, res) {
  const hasUrl = !!process.env.POSTGRES_URL;

  if (!hasUrl) {
    return res.status(500).json({
      ok: false,
      error: 'POSTGRES_URL não configurada',
      fix: 'Vá em Vercel → Projeto → Settings → Environment Variables e adicione POSTGRES_URL com a connection string do banco PostgreSQL.'
    });
  }

  try {
    await initDB();
    return res.status(200).json({
      ok: true,
      message: 'Calendário de Estágios — API online',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
