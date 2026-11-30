const app = require('./app');
const { pool } = require('./db');
const server = app.listen(process.env.PORT || 3000, () => console.log('Application : http://localhost:3000/login.html'));
async function stop() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
