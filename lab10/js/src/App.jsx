function Tools({navigate}) {
  const tools = [
    ['Бюджет','wallet','Планировщик бюджета','Расходы на поездки'],
    ['Чек-листы','list-checks','Чек-листы','Подготовка к поездке'],
    ['Заметки','sticky-note','Заметки','Идеи и впечатления'],
    ['Погода','cloud-sun','Погода','Прогноз в городе']
  ];
  return <section><h2>Полезные инструменты</h2>
    <div className="grid tools">{tools.map(([page,icon,title,text])=>
      <button key={page} disabled={page==='Погода'} onClick={()=>navigate(page)}>
        <Icon name={icon}/><span>{title}<small>{text}</small></span>
      </button>)}</div>
  </section>;
}

function App() {
  const [active,setActive] = useState('Главная');
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('Все направления');
  const [trips,setTrips] = useState(initialTrips);
  const [day,setDay] = useState(today);
  const [place,setPlace] = useState(null);
  const [favorites,setFavorites] = useState(['paris','rome']);
  const [checked,setChecked] = useState([]);
  const [popup,setPopup] = useState('');
  function toggle(list,id) {
    return list.includes(id)?list.filter(x=>x!==id):[...list,id];
  }
  function navigate(name) {
    setActive(name);
    setQuery('');
    setCategory('Все направления');
    setPopup('');
    window.scrollTo(0,0);
  }
  function save(values) {
    setTrips([...trips,{...values,id:trips.length}].sort((a,b)=>a.start.localeCompare(b.start)));
    setDay(values.start);
    setPlace(null);
    navigate('Мои путешествия');
  }
  const catalog = ['Главная','Избранное'].includes(active);
  function search(q,fromList) {
    if(fromList || !catalog) navigate('Главная');
    setQuery(q);
  }
  const items = places.filter(p=>active!=='Избранное'||favorites.includes(p.id));
  const visible = items.filter(p=>matches(p,category) &&
    (p.city+' '+p.country).toLowerCase().includes(query.trim().toLowerCase()));
  const props = {favorites,onOpen:setPlace,onFavorite:id=>setFavorites(toggle(favorites,id))};
  const calendar = <Calendar day={day} onChoose={setDay} trips={trips}/>;
  const upcoming = trips.find(t=>t.start>=today);
  return <div className="layout" onKeyDown={e=>{if(e.key==='Escape')setPopup('')}}>
    <Sidebar active={active} onSelect={navigate}/>
    <main>
      <header>
        <SearchBar query={query} onSearch={search}/>
        <AddTripButton onOpen={p=>{setPopup('');setPlace(p)}}/>
        <button className="bell" aria-label="Уведомления" aria-expanded={popup==='bell'}
          onClick={()=>setPopup(popup==='bell'?'':'bell')}><Icon name="bell"/></button>
        <button className="profile" aria-expanded={popup==='profile'}
          onClick={()=>setPopup(popup==='profile'?'':'profile')}><Person/><Icon name="chevron-down"/></button>
        {popup && <div className="popup block">{popup==='bell'?
          (upcoming?'Ближайшая поездка · '+upcoming.city+', '+formatDay(upcoming.start):'Нет предстоящих поездок'):
          <button onClick={()=>navigate('Настройки')}>Настройки</button>}</div>}
      </header>
      <div className={active==='Главная' && visible.length===8 && trips.length===3 ? 'columns overview' : 'columns'} onClick={()=>setPopup('')}>
        <div className="center">
          {catalog && <>
            <CategoryTabs category={category} onChange={setCategory} items={items}/>
            {!visible.length && <p className="block empty-results" role="status">Нет подходящих направлений.</p>}
            <Destinations {...props} title={active==='Избранное'?active:category!=='Все направления'?category:query?'Результаты поиска':'Популярные направления'} items={visible.slice(0,4)}/>
            <Destinations {...props} title="Рекомендации для вас" compact items={visible.slice(4)}/>
            {active==='Главная' && <Tools navigate={navigate}/>}
          </>}
          {active==='Мои путешествия' && <RouteList trips={trips} onChoose={setDay} details/>}
          {active==='Календарь' && calendar}
          {!catalog && !['Мои путешествия','Календарь'].includes(active) &&
            <ExtraSection active={active} trips={trips} checked={checked} toggleCheck={id=>setChecked(toggle(checked,id))}/>}
        </div>
        <div className="right">
          <section className="block"><h3>Карта путешествий</h3>
            <img className="map" src="images/map.svg" alt="Париж, Рим и Токио на схеме маршрута"/></section>
          {active!=='Мои путешествия' && <RouteList trips={trips} onChoose={setDay} onAll={()=>navigate('Мои путешествия')}/>}
          {active!=='Календарь' && calendar}
        </div>
      </div>
    </main>
    {place && <TripDialog place={place} onSave={save} onClose={()=>setPlace(null)}/>}
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
