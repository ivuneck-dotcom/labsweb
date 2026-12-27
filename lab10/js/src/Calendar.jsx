function Calendar({trips, day, onChoose}) {
  const date = new Date(day+'T12:00:00');
  const y = date.getFullYear(), m = date.getMonth();
  const first = (new Date(y,m,1).getDay()+6)%7;
  const count = new Date(y,m+1,0).getDate();
  const onDay = value => trips.filter(t=>t.start<=value && value<=t.end);
  const selected = onDay(day);
  function move(delta) { onChoose(iso(new Date(y,m+delta,1))); }
  return <section className="block calendar">
    <h3>Календарь путешествий</h3>
    <div className="month">
      <button aria-label="Предыдущий месяц" disabled={y===1000 && m===0} onClick={()=>move(-1)}>‹</button>
      {date.toLocaleDateString('ru',{month:'long',year:'numeric'})}
      <button aria-label="Следующий месяц" disabled={y===9999 && m===11} onClick={()=>move(1)}>›</button>
    </div>
    <div className="dates">
      {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><small key={d}>{d}</small>)}
      {Array.from({length:count},(_,i)=>{
        const value = iso(new Date(y,m,i+1));
        const list = onDay(value);
        return <button key={value} style={i===0?{gridColumnStart:first+1}:{}}
          className={list.length?statusOf(list[0]):''} aria-pressed={value===day}
          onClick={()=>onChoose(value)}>{i+1}</button>;
      })}
    </div>
    <div className="legend">{Object.entries(statusNames).map(([id,name])=>
      <span className={id} key={id}>{name}</span>)}</div>
    <b>{formatDay(day)}</b>
    {selected.length ? selected.map(t=><p key={t.id}>{t.title} · {t.city} — {statusNames[statusOf(t)]}</p>) : <p>Поездок нет</p>}
  </section>;
}