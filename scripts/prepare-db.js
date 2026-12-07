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

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
const targetProvider =
  dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')
    ? 'postgresql'
    : 'sqlite';

const schemaPath = path.join(process.cwd(), 'prisma', 'schema.prisma');
let schema = fs.readFileSync(schemaPath, 'utf8');

const updated = schema.replace(
  /provider\s*=\s*"(sqlite|postgresql)"/,
  `provider = "${targetProvider}"`
);

if (updated !== schema) {
  fs.writeFileSync(schemaPath, updated, 'utf8');
  console.log(`🔧 Prisma datasource provider switched to: ${targetProvider}`);
} else {
  console.log(`✅ Prisma datasource provider ready: ${targetProvider}`);
}
