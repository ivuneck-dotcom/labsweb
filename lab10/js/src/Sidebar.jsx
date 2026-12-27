function Person() {
  return <div className="person"><b>ИП</b><div>Иван Петров<small>Пользователь</small></div></div>;
}

function Sidebar({active, onSelect}) {
  const [expanded,setExpanded] = useState(false);
  const links = [
    ['Главная','house'],['Мои путешествия','map'],['Избранное','heart'],
    ['Календарь','calendar-days'],['Бюджет','wallet'],['Заметки','sticky-note'],
    ['Чек-листы','list-checks'],['Сообщество','users'],['Настройки','settings']
  ];
  return <aside>
    <div className="brand"><strong><Icon name="send"/></strong>
      <div>TravelMate<small>Твои путешествия<br/>в одном месте</small></div>
      <button className="mobile-menu" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>Меню <Icon name="chevron-down"/></button>
    </div>
    <nav className={expanded?'expanded':''}>{links.map(([name,icon]) =>
      <button key={name} aria-pressed={name===active} onClick={()=>{onSelect(name);setExpanded(false)}}>
        <Icon name={icon}/>{name}
      </button>)}</nav>
    <Person/>
  </aside>;
}

function ExtraSection({active,trips,checked,toggleCheck}) {
  const tasks = ['Проверить документы','Подготовить билеты','Собрать багаж'];
  return <section className="block extra">
    <h2>{active}</h2>
    {active==='Бюджет' && trips.map(t=><p key={t.id}>{t.title} · {Number(t.budget).toLocaleString('ru')} ₽</p>)}
    {active==='Заметки' && trips.map(t=><p key={t.id}><b>{t.city}</b> · {t.description}</p>)}
    {active==='Чек-листы' && trips.map(t=><div key={t.id}><h3>{t.title}</h3>
      {tasks.map(task=>{
        const key=t.id+'-'+task;
        return <label key={task}><input type="checkbox" checked={checked.includes(key)}
          onChange={()=>toggleCheck(key)}/> {task}</label>;
      })}</div>)}
    {active==='Сообщество' && <p>Пока нет публикаций.</p>}
    {active==='Настройки' && <><Person/><p>Язык · Русский</p><p>Валюта · Российский рубль</p></>}
  </section>;
}
