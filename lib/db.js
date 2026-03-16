import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

async function query(text, params) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}

export async function initDB() {
  await query(`
    CREATE TABLE IF NOT EXISTS grupos (
      id                SERIAL PRIMARY KEY,
      codigo            TEXT NOT NULL,
      turma             TEXT NOT NULL,
      local             TEXT NOT NULL,
      professor         TEXT DEFAULT '',
      horario           TEXT DEFAULT '08:00-17:00',
      datas             TEXT[] NOT NULL DEFAULT '{}',
      alunos            TEXT[] NOT NULL DEFAULT '{}',
      vagas_total       INTEGER DEFAULT 0,
      vagas_abertas     INTEGER DEFAULT 0,
      vagas_preenchidas INTEGER DEFAULT 0,
      sheet             TEXT DEFAULT '',
      criado_em         TIMESTAMPTZ DEFAULT NOW(),
      atualizado_em     TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

export async function getAllGrupos() {
  const { rows } = await query(
    `SELECT * FROM grupos ORDER BY datas[1] ASC NULLS LAST, codigo ASC`
  );
  return rows.map(formatRow);
}

export async function getGrupo(id) {
  const { rows } = await query(`SELECT * FROM grupos WHERE id = $1`, [id]);
  return rows[0] ? formatRow(rows[0]) : null;
}

export async function createGrupo(data) {
  const { rows } = await query(
    `INSERT INTO grupos
      (codigo, turma, local, professor, horario, datas, alunos, vagas_total, vagas_abertas, vagas_preenchidas, sheet)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [
      data.id || data.codigo,
      data.turma,
      data.local,
      data.professor || '',
      data.horario || '08:00-17:00',
      data.datas || [],
      data.alunos || [],
      data.vagas_total || 0,
      data.vagas_abertas || 0,
      data.vagas_preenchidas || 0,
      data.sheet || data.turma || '',
    ]
  );
  return formatRow(rows[0]);
}

export async function updateGrupo(id, data) {
  const { rows } = await query(
    `UPDATE grupos SET
      codigo            = $1,
      turma             = $2,
      local             = $3,
      professor         = $4,
      horario           = $5,
      datas             = $6,
      alunos            = $7,
      vagas_total       = $8,
      vagas_abertas     = $9,
      vagas_preenchidas = $10,
      sheet             = $11,
      atualizado_em     = NOW()
     WHERE id = $12
     RETURNING *`,
    [
      data.id || data.codigo,
      data.turma,
      data.local,
      data.professor || '',
      data.horario || '08:00-17:00',
      data.datas || [],
      data.alunos || [],
      data.vagas_total || 0,
      data.vagas_abertas || 0,
      data.vagas_preenchidas || 0,
      data.sheet || data.turma || '',
      id,
    ]
  );
  return rows[0] ? formatRow(rows[0]) : null;
}

export async function deleteGrupo(id) {
  await query(`DELETE FROM grupos WHERE id = $1`, [id]);
}

export async function bulkInsert(grupos) {
  await query(`DELETE FROM grupos`);
  for (const g of grupos) {
    await createGrupo(g);
  }
}

function formatRow(row) {
  return {
    _dbId:             row.id,
    id:                row.codigo,
    turma:             row.turma,
    local:             row.local,
    professor:         row.professor || '',
    horario:           row.horario   || '08:00-17:00',
    datas:             row.datas     || [],
    alunos:            row.alunos    || [],
    vagas_total:       row.vagas_total       || 0,
    vagas_abertas:     row.vagas_abertas     || 0,
    vagas_preenchidas: row.vagas_preenchidas || 0,
    sheet:             row.sheet     || '',
    criado_em:         row.criado_em,
    atualizado_em:     row.atualizado_em,
  };
}
