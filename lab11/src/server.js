const express = require('express');
const db = require('./db');
const {fields, validate, date, requireValid} = require('./validation');
const app = express();
app.use(express.static(require('node:path').join(__dirname, '../web')));
app.use(express.json({limit:'32kb'}));

function id(req) {
  const value = req.params.id;
  requireValid(/^[1-9]\d*$/.test(value) && Number(value) <= 2147483647, 'Неверный ID');
  return Number(value);
}
async function one(sql, args) {
  const result = await db.query(sql, args);
  requireValid(result.rowCount, 'Запись не найдена', 404);
  return result.rows[0];
}
function methodError(req,res) {
  res.status(405).json({error:'Метод не поддерживается'});
}

// Имена таблиц и полей задаются только в fields. Все значения передаются отдельно.
for (const [table, keys] of Object.entries(fields)) {
  const path = '/api/' + table;
  const params = keys.map((key,i) => '$' + (i+1));
  const updates = keys.map((key,i) => key + '=' + params[i]);
  app.route(path)
    .get(async (req,res) => {
      res.json((await db.query('SELECT * FROM ' + table + ' ORDER BY id')).rows);
    })
    .post(async (req,res) => {
      const values = validate(table,req.body);
      const sql = 'INSERT INTO ' + table + ' (' + keys.join(',') + ') VALUES (' + params.join(',') + ') RETURNING *';
      res.status(201).json(await one(sql,values));
    }).all(methodError);
  app.route(path + '/:id')
    .get(async (req,res) => res.json(await one('SELECT * FROM ' + table + ' WHERE id=$1',[id(req)])))
    .put(async (req,res) => {
      const values = validate(table,req.body);
      const sql = 'UPDATE ' + table + ' SET ' + updates.join(',') + ' WHERE id=$' + (keys.length+1) + ' RETURNING *';
      res.json(await one(sql,[...values,id(req)]));
    })
    .delete(async (req,res) => res.json(await one('DELETE FROM ' + table + ' WHERE id=$1 RETURNING id',[id(req)])))
    .all(methodError);
}

app.route('/api/cities/:id/:view').get(async (req,res) => {
  const city = id(req), view = req.params.view;
  await one('SELECT id FROM cities WHERE id=$1',[city]);
  if (view === 'current') {
    return res.json(await one('SELECT * FROM observations WHERE city_id=$1 ORDER BY observed_at DESC LIMIT 1',[city]));
  }
  if (view === 'forecast') {
    const days = req.query.days ?? '3';
    requireValid(typeof days === 'string' && /^([1-9]|1[0-4])$/.test(days),'Укажите от 1 до 14 дней');
    const sql = 'SELECT * FROM forecasts WHERE city_id=$1 AND forecast_date>=CURRENT_DATE AND forecast_date<CURRENT_DATE+$2::int ORDER BY forecast_date';
    return res.json((await db.query(sql,[city,Number(days)])).rows);
  }
  requireValid(['history','stats'].includes(view),'Маршрут не найден',404);
  const from = date(req.query.from ?? '1000-01-01');
  const to = date(req.query.to ?? '9999-12-31');
  requireValid(from <= to,'Проверьте порядок дат');
  const where = ' FROM observations WHERE city_id=$1 AND observed_at >= $2::date AND observed_at < ($3::date + 1)';
  const args = [city,from,to];
  if (view === 'stats') {
    const sql = 'SELECT min(temperature) AS min, max(temperature) AS max, avg(temperature) AS avg' + where;
    return res.json(await one(sql,args));
  }
  res.json((await db.query('SELECT *' + where + ' ORDER BY observed_at',args)).rows);
}).all(methodError);

app.use((req,res) => res.status(404).json({error:'Маршрут не найден'}));
app.use((err,req,res,next) => {
  if (err.publicError) return res.status(err.status).json({error:err.message});
  if (err.status === 413) return res.status(413).json({error:'Слишком большой запрос'});
  if (err.status === 415) return res.status(415).json({error:'Неверная кодировка'});
  if (err.status === 400) return res.status(400).json({error:'Некорректный JSON'});
  if (err.code === '23503') return res.status(400).json({error:'Город не найден'});
  if (err.code === '23505') return res.status(409).json({error:'Такая запись уже существует'});
  if (/^(22|23)/.test(err.code)) return res.status(400).json({error:'Некорректные данные'});
  if (/^(E|08|28|3D|57)/.test(err.code) || /timeout|connect/i.test(err.message))
    return res.status(503).json({error:'Нет соединения с PostgreSQL'});
  console.error(err.code);
  res.status(500).json({error:'Ошибка сервера'});
});
app.listen(Number(process.env.PORT), '127.0.0.1', () => console.log('Порт',process.env.PORT));