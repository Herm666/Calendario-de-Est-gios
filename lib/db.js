import { sql } from '@vercel/postgres';

export async function initDB() {
  await sql`
    CREATE TABLE IF NOT EXISTS grupos (
      id          SERIAL PRIMARY KEY,
      codigo      TEXT NOT NULL,
      turma       TEXT NOT NULL,
      local       TEXT NOT NULL,
      professor   TEXT DEFAULT '',
      horario     TEXT DEFAULT '08:00-17:00',
      datas       TEXT[] NOT NULL DEFAULT '{}',
      alunos      TEXT[] NOT NULL DEFAULT '{}',
      vagas_total INTEGER DEFAULT 0,
      vagas_abertas INTEGER DEFAULT 0,
      vagas_preenchidas INTEGER DEFAULT 0,
      sheet       TEXT DEFAULT '',
      criado_em   TIMESTAMPTZ DEFAULT NOW(),
      atualizado_em TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}

export async function getAllGrupos() {
  const { rows } = await sql`SELECT * FROM grupos ORDER BY datas[1] ASC, codigo ASC`;
  return rows.map(formatRow);
}

export async function getGrupo(id) {
  const { rows } = await sql`SELECT * FROM grupos WHERE id = ${id}`;
  return rows[0] ? formatRow(rows[0]) : null;
}

export async function createGrupo(data) {
  const { rows } = await sql`
    INSERT INTO grupos (codigo, turma, local, professor, horario, datas, alunos, vagas_total, vagas_abertas, vagas_preenchidas, sheet)
    VALUES (
      ${data.id || data.codigo},
      ${data.turma},
      ${data.local},
      ${data.professor || ''},
      ${data.horario || '08:00-17:00'},
      ${data.datas},
      ${data.alunos || []},
      ${data.vagas_total || 0},
      ${data.vagas_abertas || 0},
      ${data.vagas_preenchidas || 0},
      ${data.sheet || data.turma}
    )
    RETURNING *
  `;
  return formatRow(rows[0]);
}

export async function updateGrupo(id, data) {
  const { rows } = await sql`
    UPDATE grupos SET
      codigo = ${data.id || data.codigo},
      turma = ${data.turma},
      local = ${data.local},
      professor = ${data.professor || ''},
      horario = ${data.horario || '08:00-17:00'},
      datas = ${data.datas},
      alunos = ${data.alunos || []},
      vagas_total = ${data.vagas_total || 0},
      vagas_abertas = ${data.vagas_abertas || 0},
      vagas_preenchidas = ${data.vagas_preenchidas || 0},
      sheet = ${data.sheet || data.turma},
      atualizado_em = NOW()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? formatRow(rows[0]) : null;
}

export async function deleteGrupo(id) {
  await sql`DELETE FROM grupos WHERE id = ${id}`;
}

export async function bulkInsert(grupos) {
  await sql`DELETE FROM grupos`;
  for (const g of grupos) {
    await createGrupo(g);
  }
}

function formatRow(row) {
  return {
    _dbId: row.id,
    id: row.codigo,
    turma: row.turma,
    local: row.local,
    professor: row.professor || '',
    horario: row.horario || '08:00-17:00',
    datas: row.datas || [],
    alunos: row.alunos || [],
    vagas_total: row.vagas_total || 0,
    vagas_abertas: row.vagas_abertas || 0,
    vagas_preenchidas: row.vagas_preenchidas || 0,
    sheet: row.sheet || '',
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  };
}
