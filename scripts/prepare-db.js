const fs = require('fs');
const path = require('path');

// Load .env if present (without failing if dotenv isn't installed)
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
}

// Picks the Prisma provider from DATABASE_URL:
//   file:./dev.db            -> sqlite (local use)
//   postgres(ql)://...       -> postgresql (Neon, Render, university server)
// For PostgreSQL behind a connection pooler (Neon "-pooler" host), also set
// DIRECT_URL to the direct connection so `prisma db push` works.
const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
const isPostgres = dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://');
const targetProvider = isPostgres ? 'postgresql' : 'sqlite';
const useDirectUrl = isPostgres && !!process.env.DIRECT_URL;

const schemaPath = path.join(process.cwd(), 'prisma', 'schema.prisma');
const schema = fs.readFileSync(schemaPath, 'utf8');

const datasource = [
  'datasource db {',
  `  provider = "${targetProvider}"`,
  '  url      = env("DATABASE_URL")',
  ...(useDirectUrl ? ['  directUrl = env("DIRECT_URL")'] : []),
  '}',
].join('\n');

const updated = schema.replace(/datasource db \{[\s\S]*?\}/, datasource);

if (updated !== schema) {
  fs.writeFileSync(schemaPath, updated, 'utf8');
  console.log(`🔧 Prisma datasource set to: ${targetProvider}${useDirectUrl ? ' (with DIRECT_URL)' : ''}`);
} else {
  console.log(`✅ Prisma datasource ready: ${targetProvider}`);
}
