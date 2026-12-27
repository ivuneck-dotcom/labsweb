const {useState, useEffect, useRef} = React;

const places = [
  {id:'paris',city:'Париж',country:'Франция',tags:['Европа','Города'],rating:'4,8',price:45000},
  {id:'bali',city:'Бали',country:'Индонезия',tags:['Азия','Природа'],rating:'4,7',price:70000},
  {id:'rome',city:'Рим',country:'Италия',tags:['Европа','Города'],rating:'4,9',price:50000},
  {id:'cape',city:'Кейптаун',country:'ЮАР',tags:['Природа','Города'],rating:'4,6',price:65000},
  {id:'tokyo',city:'Токио',country:'Япония',tags:['Азия','Города'],rating:'4,8',price:78000},
  {id:'ny',city:'Нью-Йорк',country:'США',tags:['Города'],rating:'4,7',price:92000},
  {id:'iceland',city:'Рейкьявик',country:'Исландия',tags:['Европа','Природа'],rating:'4,6',price:83000},
  {id:'bangkok',city:'Бангкок',country:'Таиланд',tags:['Азия','Города'],rating:'4,7',price:54000}
];

function iso(day) {
  return [String(day.getFullYear()).padStart(4,'0'),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
}
function shift(days) {
  const d = new Date();
  d.setDate(d.getDate()+days);
  return iso(d);
}
const today = shift(0);
const formatDay = day => new Date(day+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'short'});
const statusNames = {planned:'Запланировано',active:'В процессе',done:'Завершено'};
function statusOf(trip) {
  return trip.end < today ? 'done' : trip.start > today ? 'planned' : 'active';
}
const initialTrips = [places[0],places[2],places[4]].map((p,i) => ({
  id:i, city:p.city, country:p.country, budget:p.price, title:['Прогулка по Сене','Каникулы в Риме','Огни Токио'][i],
  start:shift(i*6-7), end:shift(i*6-4), description:['Париж, набережная Сены','Рим, Колизей','Токио, Сибуя'][i]
}));
