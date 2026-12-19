// One build command for any host (Vercel, Render, Docker, university server):
//   1. pick sqlite/postgresql from DATABASE_URL
//   2. generate Prisma client
//   3. create/update tables without dropping data (no --accept-data-loss)
//   4. seed starting accounts only if the database is empty
//   5. build Next.js
const { execSync } = require('child_process');

const run = (cmd) => {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
};

const dbUrl = process.env.DATABASE_URL || '';
const isPostgres = /^postgres(ql)?:\/\//.test(dbUrl);

// Hosted platforms wipe local files on every deploy, so SQLite there would
// lose all data. Stop with a clear message instead of deploying a broken site.
if (process.env.VERCEL && !isPostgres) {
  console.error(
    '\n❌ DATABASE_URL is missing or is not a PostgreSQL URL.\n' +
      '   ไม่พบ DATABASE_URL ของ PostgreSQL (Neon) สำหรับ environment นี้\n' +
      '   Vercel → Settings → Environment Variables: add DATABASE_URL and DIRECT_URL\n' +
      '   and tick Production, Preview and Development, then Redeploy.\n'
  );
  process.exit(1);
}

// Local/Docker without a database URL: use the SQLite file.
if (!dbUrl) process.env.DATABASE_URL = 'file:./dev.db';

run('node scripts/prepare-db.js');
run('npx prisma generate');
run('npx prisma db push --skip-generate');
run('node prisma/seed.js');
run('npx next build');
