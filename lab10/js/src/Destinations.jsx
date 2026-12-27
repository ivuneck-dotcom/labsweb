const topics = {paris:'Города',bali:'Курорты',rome:'История',cape:'Природа',tokyo:'Культура',ny:'Города',iceland:'Природа',bangkok:'Кухня'};
function Destinations({items, title, compact, onOpen, favorites, onFavorite}) {
  if (!items.length) return null;
  return <section>
    <h2>{title}</h2>
    <div className="grid">
      {items.map(place=><article key={place.id} className={compact?'compact':''}>
        <img src={'images/'+place.id+'.jpg'} alt={place.city}/>
        <button className="heart" aria-label={'Избранное — '+place.city}
          aria-pressed={favorites.includes(place.id)} onClick={()=>onFavorite(place.id)}><Icon name="heart"/></button>
        <div className="info">
          <h3><button className="city" onClick={()=>onOpen(place)}>{place.city}</button></h3>
          <small><Icon name="map-pin"/> {place.country}</small>
          <p><em>★</em> {place.rating} <span>{topics[place.id]}</span></p>
          {!compact && <div className="price"><b>от {place.price.toLocaleString('ru')} ₽</b>
            <button className="primary" onClick={()=>onOpen(place)}>Выбрать</button></div>}
        </div>
      </article>)}
    </div>
  </section>;
}

function RouteList({trips, onChoose, onAll, details=false}) {
  return <section className="block">
    <h3>{details?'Мои путешествия':'Мой маршрут'}{onAll && <button className="all" onClick={onAll}>Все ›</button>}</h3>
    {trips.map(t=><button className="route" key={t.id} onClick={()=>onChoose(t.start)}>
      <small>{formatDay(t.start)}</small>
      <div><b>{t.city}</b><small>{t.title}</small>
        {details && <p>{t.country} · {t.start} — {t.end} · {t.budget.toLocaleString('ru')} ₽<br/>{t.description}</p>}
      </div>
      <span className={statusOf(t)}>{statusNames[statusOf(t)]}</span>
    </button>)}
  </section>;
}