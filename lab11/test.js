const assert = require('node:assert/strict');
async function request(path, method='GET', data, status=200) {
  const res = await fetch('http://127.0.0.1:' + process.env.PORT + '/api/' + path,{
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
  });
  const result = await res.json();
  assert.equal(res.status,status,JSON.stringify(result));
  return result;
}
async function run(){
  await request('cities','POST',{},400);
  const info = {name:'Тест-'+Date.now(),country:'Россия',latitude:55,longitude:49};
  const {id} = await request('cities','POST',info,201);
  const path = 'cities/'+id;
  let forecast, observation;
  try {
    await request('cities','POST',info,409);
    await request(path,'PUT',{...info,latitude:54});
    assert.equal((await request(path)).latitude,54);
    const data = {city_id:id,temperature:10,humidity:60,pressure:750,wind_speed:3,conditions:'Ясно'};
    await request("observations","POST",{...data,humidity:101,observed_at:"2026-03-01T10:00:00Z"},400);
    for (const t of [10,14]) observation = await request('observations','POST',{
      ...data,temperature:t,observed_at:'2026-03-01T'+t+':00:00Z'
    },201);
    assert.equal((await request(path+'/current')).temperature,14);
    assert.deepEqual(await request(path+'/stats'),{min:10,max:14,avg:12});
    assert.equal((await request(path+'/history?to=2026-02-28')).length,0);
    forecast = await request('forecasts','POST',{...data,forecast_date:new Date().toISOString().slice(0,10)},201);
    assert.equal((await request(path+'/forecast')).length,1);
    await request(path+'/history?from=2026-04-01&to=2026-03-01','GET',undefined,400);
    await request(path+'/forecast?days=15','GET',undefined,400);
    const {id: fid, ...values} = forecast;
    await request('forecasts/'+fid, 'PUT', {...values,temperature:17});
    assert.equal((await request(path+'/forecast'))[0].temperature,17);
  } finally { await request(path,'DELETE'); }
  await request(path,'GET',undefined,404);
  await request('forecasts/'+forecast.id,'GET',undefined,404);
  await request('observations/'+observation.id,'GET',undefined,404);
  console.log('Проверки пройдены');
}
run().catch(error => { console.error(error); process.exitCode=1; });