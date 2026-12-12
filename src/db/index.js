// Picks the storage: SQL Server (Amazon RDS) when DB_SERVER is set, otherwise in-memory (local dev).

const { createSqlStore } = require('./sqlStore');
const { createMemoryStore } = require('./memoryStore');

function createStore(env = process.env) {
  if (env.DB_SERVER) {
    const missing = ['DB_NAME', 'DB_USER', 'DB_PASSWORD'].filter((k) => !env[k]);
    if (missing.length) {
      throw new Error(`DB_SERVER is set but these settings are missing: ${missing.join(', ')}`);
    }
    return createSqlStore(env);
  }
  console.warn('DB_SERVER is not set: using in-memory storage (data is lost on restart).');
  return createMemoryStore();
}

module.exports = { createStore };
