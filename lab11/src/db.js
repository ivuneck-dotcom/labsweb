const {Pool, types} = require('pg');
types.setTypeParser(1082, value => value);
const env = process.env;
const pool = new Pool({
  host: env.DB_HOST, port: Number(env.DB_PORT), database: env.DB_NAME,
  user: env.DB_USER, password: env.DB_PASSWORD,
  options: '-c timezone=UTC', connectionTimeoutMillis: 4000
});
pool.on('error', error => console.error('Ошибка соединения', error.code));
module.exports = pool;