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

run('node scripts/prepare-db.js');
run('npx prisma generate');
run('npx prisma db push --skip-generate');
run('node prisma/seed.js');
run('npx next build');
