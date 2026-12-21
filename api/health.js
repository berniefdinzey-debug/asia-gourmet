import pg from 'pg';

const { Pool } = pg;

function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!globalThis.__asiaGourmetPool) {
    globalThis.__asiaGourmetPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
    });
  }
  return globalThis.__asiaGourmetPool;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const pool = getPool();
  if (!pool) {
    return res.status(503).json({
      ok: false,
      database: 'not_configured',
      message: 'DATABASE_URL is not configured on the server.',
    });
  }

  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      ok: true,
      database: 'connected',
      service: 'ASIA GOURMET API',
    });
  } catch {
    return res.status(503).json({
      ok: false,
      database: 'unavailable',
      message: 'The database connection could not be established.',
    });
  }
}
