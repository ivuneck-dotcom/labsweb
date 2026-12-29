const measures = ['city_id','temperature','humidity','pressure','wind_speed','conditions'];
const fields = {
  cities: ['name','country','latitude','longitude'],
  observations: [...measures,'observed_at'],
  forecasts: [...measures,'forecast_date']
};
const ranges = {
  latitude:[-90,90], longitude:[-180,180], temperature:[-100,70],
  humidity:[0,100], pressure:[300,850], wind_speed:[0,150], city_id:[1,2147483647]
};
function requireValid(value, message, status = 400) {
  if (!value) throw Object.assign(new Error(message), {status, publicError:true});
}
function date(value) {
  requireValid(typeof value === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value,
    'Некорректная дата. Используйте ГГГГ-ММ-ДД');
  return value;
}
function validate(table, body) {
  requireValid(body && typeof body === 'object' && !Array.isArray(body), 'Ожидается объект JSON');
  requireValid(Object.keys(body).every(k => fields[table].includes(k)), 'Неизвестное поле');
  return fields[table].map(key => {
    const v = body[key], msg = 'Проверьте поле ' + key;
    if (ranges[key]) {
      const [min,max] = ranges[key];
      requireValid(Number.isFinite(v) && v >= min && v <= max, msg);
      if (['humidity','pressure','city_id'].includes(key)) requireValid(Number.isInteger(v),msg);
      return v;
    }
    if (key === 'forecast_date') return date(v);
    if (key === 'observed_at') {
      requireValid(typeof v === 'string' && /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,3})?Z$/.test(v),msg);
      date(v.slice(0,10));
      return v;
    }
    requireValid(typeof v === 'string' && v.trim() && v.trim().length <= 100 && !v.includes('\0'),msg);
    return v.trim();
  });
}
module.exports = {requireValid, date, fields, validate};