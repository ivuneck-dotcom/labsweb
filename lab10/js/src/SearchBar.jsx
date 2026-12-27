function SearchBar({query, onSearch}) {
  return <>
    <label className="search"><Icon name="search"/>
      <input type="search" value={query} placeholder="Поиск по городу или стране"
        aria-label="Поиск направлений" onChange={event=>onSearch(event.target.value)} />
    </label>
    <label className="picker"><Icon name="map-pin"/>
      <select aria-label="Куда поедем?" value={places.some(p=>p.city===query)?query:''}
        onChange={event=>onSearch(event.target.value,true)}>
        <option value="">Куда поедем?</option>
        {places.map(p=><option key={p.id}>{p.city}</option>)}
      </select>
      <Icon name="chevron-down"/>
    </label>
  </>;
}
