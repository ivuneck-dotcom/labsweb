const {useState,useEffect}=React;
const dash=true;
const icons={
'Главная':'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9',
'Карта':'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
'Прогноз':'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15h3m3 0h2',
'Города':'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
'История':'M3 12a9 9 0 1 0 2-6L3 8M3 3v5h5m4-1v6l4 2',
'Измерения':'M4 20v-6m6 6V4m6 16V9m5 11H2',
'Каталог':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'Добавить':'M4 12h16M12 4v16',
'Поиск':'M16 16l6 6M2 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
'Облако':'M6 20a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9Z'};
function Icon({name}){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]}/></svg>}
function Pic({text=''}) {
 const name=/дожд|лив/i.test(text)?'rain':/снег/i.test(text)?'snow':/гроз/i.test(text)?'storm':/ясно|солнеч/i.test(text)?'sun':/туман/i.test(text)?'fog':/^облачно$/i.test(text)?'overcast':'cloud';
 return <img alt={text} src={'/images/'+name+'.svg'}/>
}
const temp=v=>v==null?'—':(v>0?'+':'')+Number(v.toFixed(1))+'°C';
const day=d=>new Date(d).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'});
async function api(url,method='GET',data){
 const r=await fetch('/api/'+url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||'Ошибка запроса');
 return result;
}
function Chart({rows}){
 if(!rows.length)return <p>Нет измерений за этот период</p>;
 const values=rows.map(r=>r.temperature), min=Math.min(...values), span=Math.max(...values)-min||1;
 const pts=rows.map((r,i)=>[rows.length===1?260:36+448*i/(rows.length-1),143-81*(r.temperature-min)/span]);
 return <svg className="plot" viewBox="0 0 520 190">
 <defs><linearGradient id="fill" x2="0" y2="1"><stop stopColor="#b6dcff"/><stop offset="1" stopColor="#f8fcff"/></linearGradient></defs>
 {[42,82,122,162].map(y=><path key={y} d={'M12 '+y+'h496'} stroke="#e8eef8"/>)}
 <polygon points={pts[0][0]+',162 '+pts.join(' ')+' '+pts.at(-1)[0]+',162'} fill="url(#fill)"/>
 <polyline points={pts.join(' ')} stroke="#087af5" strokeWidth="3" fill="none"/>
 {pts.map(([x,y],i)=>i%Math.ceil(rows.length/6)===0&&<g key={i} textAnchor="middle"><circle cx={x} cy={y} r="5" fill="#087af5"/><text x={x} y={y-14}>{temp(values[i])}</text><text x={x} y="184">{day(rows[i].observed_at)}</text></g>)}</svg>
}
function CityMap({cities,open}){
 const xs=cities.map(c=>c.longitude),ys=cities.map(c=>c.latitude);
 function pos(arr,v){return Math.max(...arr)===Math.min(...arr)?50:16+68*(v-Math.min(...arr))/(Math.max(...arr)-Math.min(...arr))}
 return <div className="map">{cities.map(c=><button key={c.id} style={{'--x':pos(xs,c.longitude)+'%',top:100-pos(ys,c.latitude)+'%'}} onClick={()=>open(c.id)}>{c.name}</button>)}</div>
}
function App(){
 const [cities,setCities]=useState([]),[obs,setObs]=useState([]),[fore,setFore]=useState([]),[id,setId]=useState(null);
 const [view,setView]=useState('Главная'),[query,Q]=useState(''),[filter,F]=useState(''),[modal,M]=useState(''),[error,E]=useState(''),[loading,L]=useState(true);
 const [from,A]=useState(''),[to,B]=useState(''),[stats,S]=useState({});
 async function load(next=id){
  try{
   const [c,o,f]=await Promise.all(['cities','observations','forecasts'].map(k=>api(k)));
   setCities(c);setObs(o.sort((a,b)=>a.observed_at.localeCompare(b.observed_at)));setFore(f);
   setId(c.find(x=>x.id===next)?.id??(dash?c.find(x=>x.name==='Москва')?.id:null)??c[0]?.id);
  }catch(e){E(e.message)}finally{L(false)}
 }
 useEffect(()=>{load()},[]);
 useEffect(()=>{
  let alive=true;
  if(dash&&id&&view==='История'&&(!from||!to||from<=to))api('cities/'+id+'/stats?'+new URLSearchParams({...from&&{from},...to&&{to}})).then(s=>{if(alive)S(s)}).catch(e=>E(e.message));
  return ()=>{alive=false}
 },[id,view,from,to,obs]);
 const city=cities.find(c=>c.id===id),today=new Date().toISOString().slice(0,10);
 const current=i=>obs.filter(o=>o.city_id===i).at(-1),now=current(id);
 const history=obs.filter(o=>o.city_id===id&&(!from||o.observed_at.slice(0,10)>=from)&&(!to||o.observed_at.slice(0,10)<=to));
 const forecast=fore.filter(f=>f.city_id===id&&f.forecast_date>=today).sort((a,b)=>a.forecast_date.localeCompare(b.forecast_date)).slice(0,5);
 const matches=cities.filter(c=>c.name.toLowerCase().includes(query.trim().toLowerCase())&&(!filter||current(c.id)?.conditions===filter));
 function go(v){E('');setView(v);Q('');F('');A('');B('')}
 function open(i){setId(i);go(dash?'Главная':'Погода')}
 function dialog(v){E('');M(v)}
 async function save(e){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  for(const k in data)if(!['conditions','name','country','observed_at','forecast_date'].includes(k))data[k]=Number(data[k]);
  try{
   let next=id;
   if(modal==='Удалить'){await api('cities/'+id,'DELETE');next=null}
   else if(modal==='Новый город'||modal==='Изменить город'){
    const edit=modal==='Изменить город';
    next=(await api(edit?'cities/'+id:'cities',edit?'PUT':'POST',data)).id;
   }else{
    if(data.observed_at)data.observed_at=new Date(data.observed_at).toISOString();
    await api(data.forecast_date?'forecasts':'observations','POST',{...data,city_id:id});
   }
   M('');go(!next?'Главная':modal==='Добавить прогноз'?'Прогноз':dash?'Главная':'Погода');await load(next);
  }catch(e){E(e.message)}
 }
 const menu=dash?['Главная','Карта','Прогноз','Города','История','Измерения']:['Главная','Каталог','Прогноз','История','Города','Измерения'];
 const search=<form className="search" onSubmit={e=>{e.preventDefault();if(matches.length)open(matches[0].id);else E('Город не найден')}}><label><Icon name="Поиск"/><input type="search" placeholder={dash?'Поиск города…':'Поиск городов…'} value={query} onChange={e=>{Q(e.target.value);E('')}}/></label>{dash?<><button>Найти</button><b>°C</b></>:<select aria-label="Фильтр" value={filter} onChange={e=>F(e.target.value)}><option value="">Вся погода</option>{[...new Set(cities.map(c=>current(c.id)?.conditions).filter(Boolean))].map(s=><option key={s}>{s}</option>)}</select>}</form>;
 const add=<button onClick={()=>dialog('Новый город')}><Icon name="Добавить"/>Добавить город</button>;
 const cards=<div className="cards">{matches.map(c=>{const r=current(c.id);return <article key={c.id}><div className="art">{r?<Pic text={r.conditions}/>:<Icon name="Облако"/>}</div><h3>{c.name}</h3><small>{r?.conditions||'Нет измерений'}</small><strong>{temp(r?.temperature)}</strong><button onClick={()=>open(c.id)}>Подробнее</button></article>})}{!matches.length&&<p>Города не найдены</p>}</div>;
 const weather=<section><h2><Icon name="Города"/>{city?.name}</h2>{now?<><div className="hero"><Pic text={now.conditions}/><div><strong>{temp(now.temperature)}</strong>{now.conditions}</div></div><div className="metrics">{[['Влажность',now.humidity+'%','drop'],['Ветер',now.wind_speed+' м/с','wind'],['Давление',now.pressure+' мм рт. ст.','gauge']].map(([key,v,k])=><div key={k}><img src={'/images/'+k+'.svg'} alt=""/><div><small>{key}</small><b>{v}</b></div></div>)}</div></>:<button onClick={()=>dialog('Новое измерение')}>Добавить измерение</button>}</section>;
 const days=<section><h3>Прогноз на 5 дней</h3>{forecast.map((f,i)=><div className="day" key={f.id}><span>{f.forecast_date===today?'Сегодня':new Date(f.forecast_date).toLocaleDateString('ru',{weekday:'long',timeZone:'UTC'})}<small>{day(f.forecast_date)}</small></span><Pic text={f.conditions}/><b>{temp(f.temperature)}</b></div>)}{!forecast.length&&<p>Нет актуального прогноза</p>}</section>;
 const map=<section><h3>Карта городов</h3><CityMap cities={cities} open={open}/></section>;
 const catalog=!dash&&['Главная','Каталог'].includes(view);
 const edit=modal==='Изменить город';
 const field=(k,title,type='text',v='')=><label>{title}<input required name={k} type={type} step={type==='number'?'any':undefined} defaultValue={v}/></label>;
 return <div className={dash?'shell dash':'shell shop'}>
 <aside>{dash&&<h2><Icon name="Облако"/>WeatherDash</h2>}{menu.map(v=><button key={v} className={v===view?'active':''} onClick={()=>go(v)}><Icon name={v}/>{v}</button>)}</aside>
 <main>{dash&&search}{!modal&&error&&<p role="alert">{error}</p>}
 {loading?<p>Загрузка…</p>:catalog?<><header><h1>Каталог городов</h1>{add}</header>{search}{cards}<h2>Разделы погоды</h2><div className="tiles">{['Погода','Прогноз','История','Измерения'].map(v=><button key={v} onClick={()=>go(v)}><Icon name={v==='Погода'?'Облако':v}/>{v}</button>)}</div></>:view==='Города'||!city?<><header><h1>Города</h1>{add}</header>{cards}</>:<>
 {view!=='Главная'&&<header><h1>{view}</h1><select aria-label="Город" value={id} onChange={e=>setId(+e.target.value)}>{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></header>}
 {['Главная','Погода'].includes(view)&&<><div className="top">{weather}{days}</div><div className="bottom"><section><h3>Температура за последние дни</h3><Chart rows={history.slice(-6)}/></section>{dash?map:<section><h3>О городе</h3><h2>{city.name}, {city.country}</h2><p>Широта {city.latitude}° · Долгота {city.longitude}°</p></section>}</div></>}
 {view==='Карта'&&map}
 {view==='Прогноз'&&days}
 {view==='История'&&<section><div className="actions"><label>С <input type="date" value={from} onChange={e=>A(e.target.value)}/></label><label>По <input type="date" value={to} onChange={e=>B(e.target.value)}/></label></div>{from&&to&&from>to?<p>Проверьте порядок дат</p>:<><Chart rows={history}/>{dash&&<p>Минимум {temp(stats.min)} · Средняя {temp(stats.avg)} · Максимум {temp(stats.max)}</p>}</>}</section>}
 {['История','Измерения'].includes(view)&&<section>{history.slice().reverse().map(o=><p key={o.id}>{new Date(o.observed_at).toLocaleString('ru')} · {temp(o.temperature)} · {o.conditions} · {o.humidity}% · {o.pressure} мм рт. ст. · {o.wind_speed} м/с</p>)}{!history.length&&<p>Нет измерений</p>}</section>}
 <div className="actions">{['Новое измерение','Добавить прогноз','Изменить город','Удалить'].map(v=><button key={v} onClick={()=>dialog(v)}>{v}</button>)}</div></>}
 </main>
 {modal&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onCancel={()=>dialog('')}><form onSubmit={save}><h2>{modal}</h2>
 {modal==='Удалить'?<p>Удалить город {city.name} со всеми измерениями и прогнозами?</p>:edit||modal==='Новый город'?<>
 {field('name','Город','text',edit?city.name:'')}{field('country','Страна','text',edit?city.country:'Россия')}{field('latitude','Широта','number',edit?city.latitude:'')}{field('longitude','Долгота','number',edit?city.longitude:'')}</>:<>
 {field('temperature','Температура, °C','number')}{field('humidity','Влажность, %','number')}{field('wind_speed','Ветер, м/с','number')}{field('pressure','Давление, мм рт. ст.','number')}{field('conditions','Погода')}{modal==='Добавить прогноз'?field('forecast_date','Дата','date'):field('observed_at','Время наблюдения','datetime-local')}</>}
 {error&&<p role="alert">{error}</p>}<div className="actions"><button>{modal==='Удалить'?'Удалить':'Сохранить'}</button><button type="button" onClick={()=>dialog('')}>Отмена</button></div></form></dialog>}
 </div>
}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);