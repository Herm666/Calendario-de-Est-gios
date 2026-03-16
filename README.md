# Calendário de Estágios — Deploy na Vercel

## Estrutura do projeto

```
epc-calendario/
├── api/
│   ├── health.js          → GET  /api/health
│   └── grupos/
│       ├── index.js       → GET  /api/grupos  (listar todos)
│       │                  → POST /api/grupos  (criar ou importar em lote)
│       └── [id].js        → GET  /api/grupos/:id
│                          → PUT  /api/grupos/:id  (editar)
│                          → DELETE /api/grupos/:id (excluir)
├── lib/
│   └── db.js              → Conexão e helpers do PostgreSQL
├── public/
│   └── index.html         → Frontend completo (single page app)
├── package.json
├── vercel.json
└── README.md
```

---

## 1. Pré-requisitos

- Conta na [Vercel](https://vercel.com) (gratuita)
- [Node.js 18+](https://nodejs.org) instalado localmente
- [Vercel CLI](https://vercel.com/cli): `npm i -g vercel`

---

## 2. Criar banco de dados PostgreSQL

### Opção A — Vercel Postgres (recomendado, integrado)

1. Acesse [vercel.com/dashboard](https://vercel.com/dashboard)
2. Vá em **Storage** → **Create Database** → **Postgres**
3. Dê um nome (ex: `estagios-db`) e clique em **Create**
4. Na aba **`.env.local`**, copie as variáveis de ambiente

### Opção B — Neon (gratuito, compatível)

1. Acesse [neon.tech](https://neon.tech) e crie uma conta
2. Crie um novo projeto e um banco de dados
3. Copie a **Connection String** no formato:
   ```
   postgres://user:password@host/database?sslmode=require
   ```

---

## 3. Deploy na Vercel

### Via GitHub (recomendado)

```bash
# 1. Crie um repositório no GitHub e suba o projeto
git init
git add .
git commit -m "Calendário de Estágios v1"
git remote add origin https://github.com/SEU_USUARIO/epc-calendario.git
git push -u origin main

# 2. Acesse vercel.com → New Project → importe o repositório
# 3. Configure as variáveis de ambiente (ver seção abaixo)
# 4. Clique em Deploy
```

### Via CLI

```bash
cd epc-calendario
npm install
vercel login
vercel --prod
```

---

## 4. Variáveis de ambiente

Configure no painel da Vercel em **Settings → Environment Variables**:

| Variável | Valor | Obrigatório |
|---|---|---|
| `POSTGRES_URL` | URL de conexão do banco | ✅ |
| `POSTGRES_URL_NON_POOLING` | URL sem pooling (Vercel Postgres) | ✅ |

> **Vercel Postgres**: as variáveis são configuradas automaticamente ao linkar o banco ao projeto.
>
> **Neon**: adicione manualmente `POSTGRES_URL=postgres://...`

---

## 5. Inicializar o banco

O banco é criado automaticamente na primeira requisição à API (via `initDB()`).
Para verificar, acesse: `https://SEU-DOMINIO.vercel.app/api/health`

Resposta esperada:
```json
{ "ok": true, "message": "Calendário de Estágios API online" }
```

---

## 6. Testar localmente

```bash
# Crie o arquivo .env.local com as variáveis
cp .env.example .env.local
# (edite com sua connection string)

npm install
vercel dev
# Acesse http://localhost:3000
```

---

## 7. Arquivo .env.local (local apenas, não envie ao GitHub)

```env
POSTGRES_URL=postgres://user:password@host/database?sslmode=require
POSTGRES_URL_NON_POOLING=postgres://user:password@host/database?sslmode=require
```

---

## 8. API REST

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/health` | Status da API |
| `GET` | `/api/grupos` | Listar todos os grupos |
| `POST` | `/api/grupos` | Criar grupo (objeto) ou importar em lote (array) |
| `GET` | `/api/grupos/:id` | Buscar grupo por ID |
| `PUT` | `/api/grupos/:id` | Atualizar grupo |
| `DELETE` | `/api/grupos/:id` | Remover grupo |

### Exemplo de grupo (POST /api/grupos)

```json
{
  "id": "EPC-01",
  "turma": "ENF57",
  "local": "Hospital Dom Hélder",
  "professor": "Gabriella",
  "horario": "08:00–17:00",
  "datas": ["2026-03-30"],
  "alunos": ["Maria Silva", "João Santos"],
  "vagas_total": 4,
  "vagas_preenchidas": 2,
  "vagas_abertas": 2
}
```

---

## 9. Backup e importação

- **Exportar**: clique em 📤 Exportar JSON no app → baixa `estagios_backup_YYYY-MM-DD.json`
- **Importar**: clique em 📥 Importar JSON → substitui todos os dados no banco
- **Cache offline**: o app funciona sem internet usando o cache do navegador (localStorage)

---

## Suporte

- Vercel Docs: https://vercel.com/docs
- Vercel Postgres: https://vercel.com/docs/storage/vercel-postgres
- Neon: https://neon.tech/docs
