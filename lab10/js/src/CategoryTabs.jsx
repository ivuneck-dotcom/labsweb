const categories = [
  ['Все направления',''],['Популярные','star'],['Европа','globe'],
  ['Азия','earth'],['Америка','earth'],['Природа','mountain'],['Города','building-2']
];
function matches(place,category) {
  if(category==='Все направления') return true;
  if(category==='Популярные') return places.indexOf(place)<4;
  if(category==='Америка') return place.country==='США';
  return place.tags.includes(category);
}
function CategoryTabs({category, onChange,items}) {
  return <div className="tabs">{categories.map(([name,icon])=>
    <button key={name} aria-pressed={category===name} onClick={()=>onChange(name)}>
      {icon && <Icon name={icon}/>}<span>{name} ({items.filter(p=>matches(p,name)).length})</span>
    </button>)}</div>;
}
