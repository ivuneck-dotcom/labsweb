// Данные для учебной демонстрации. Для Москвы намеренно нет записи на завтра.
const weather = [
  {city:'Йошкар-Ола', period:'Вчера', temp:14, humidity:85, wind:6, pressure:740, type:'rain'},
  {city:'Йошкар-Ола', period:'Сегодня', temp:22, humidity:48, wind:3, pressure:751, type:'sun'},
  {city:'Йошкар-Ола', period:'Завтра', temp:18, humidity:69, wind:4, pressure:745, type:'cloud'},
  {city:'Казань', period:'Вчера', temp:19, humidity:59, wind:2, pressure:748, type:'cloud'},
  {city:'Казань', period:'Сегодня', temp:16, humidity:90, wind:7, pressure:739, type:'rain'},
  {city:'Казань', period:'Завтра', temp:24, humidity:45, wind:3, pressure:750, type:'sun'},
  {city:'Москва', period:'Вчера', temp:23, humidity:52, wind:4, pressure:753, type:'sun'},
  {city:'Москва', period:'Сегодня', temp:17, humidity:74, wind:5, pressure:742, type:'cloud'},
  {city:'Санкт-Петербург', period:'Вчера', temp:8, humidity:93, wind:3, pressure:746, type:'fog'},
  {city:'Санкт-Петербург', period:'Сегодня', temp:12, humidity:96, wind:2, pressure:749, type:'fog'},
  {city:'Санкт-Петербург', period:'Завтра', temp:15, humidity:79, wind:6, pressure:743, type:'rain'},
  {city:'Сочи', period:'Вчера', temp:27, humidity:53, wind:4, pressure:756, type:'sun'},
  {city:'Сочи', period:'Сегодня', temp:21, humidity:87, wind:9, pressure:744, type:'storm'},
  {city:'Сочи', period:'Завтра', temp:25, humidity:71, wind:5, pressure:752, type:'cloud'},
  {city:'Нижний Новгород', period:'Вчера', temp:1, humidity:82, wind:6, pressure:746, type:'cloud'},
  {city:'Нижний Новгород', period:'Сегодня', temp:-3, humidity:88, wind:5, pressure:743, type:'snow'},
  {city:'Нижний Новгород', period:'Завтра', temp:-5, humidity:76, wind:3, pressure:750, type:'snow'}
];

const conditions = {
  sun:'Ясно', cloud:'Облачно', rain:'Дождь',
  fog:'Туман', storm:'Гроза', snow:'Снег'
};
const cities = [...new Set(weather.map(item => item.city))];
const periods = ['Вчера', 'Сегодня', 'Завтра'];
const report = document.querySelector('#report');
const dateLabel = document.querySelector('#date');
let city = cities[0];
let period = 'Сегодня';

function add(parent, tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  parent.append(node);
  return node;
}

function icon(parent, name) {
  const image = add(parent, 'img');
  image.src = 'images/' + name + '.svg';
  image.alt = '';
}

// Обе группы переключателей меняют одно и то же состояние.
function makeButtons(selector, labels, onSelect) {
  const parent = document.querySelector(selector);
  return labels.map(label => {
    const button = add(parent, 'button', label);
    button.addEventListener('click', () => {
      onSelect(label);
      render();
    });
    return button;
  });
}
const cityButtons = makeButtons('#cities', cities, name => city = name);
const periodButtons = makeButtons('#periods', periods, name => period = name);
const forecastButtons = makeButtons('#forecast', periods, name => period = name);

function select(button, active) {
  button.classList.toggle('selected', active);
  button.setAttribute('aria-pressed', String(active));
}

function getDate(day) {
  const date = new Date();
  date.setDate(date.getDate() + periods.indexOf(day) - 1);
  return date;
}
function findWeather(day) {
  return weather.find(item => item.city === city && item.period === day);
}
function temperature(value) {
  return (value > 0 ? '+' : '') + value + ' °C';
}

function showForecast() {
  forecastButtons.forEach((button, index) => {
    const day = periods[index];
    const data = findWeather(day);
    select(button, day === period);
    button.replaceChildren();
    const label = add(button, 'span');
    add(label, 'b', day);
    add(label, 'small', getDate(day).toLocaleDateString('ru-RU', {day:'numeric', month:'long'}));
    if (data) {
      icon(button, data.type);
      const summary = add(button, 'span');
      add(summary, 'strong', temperature(data.temp));
      add(summary, 'small', conditions[data.type]);
    } else {
      add(button, 'small', 'Нет данных');
    }
  });
}

function showMetrics(data) {
  const cards = add(report, 'div', '', 'grid metrics');
  for (const [label, value, unit, image] of [
    ['Влажность', data.humidity, '%', 'drop'],
    ['Ветер', data.wind, 'м/с', 'wind'],
    ['Давление', data.pressure, 'мм рт. ст.', 'gauge']
  ]) {
    const card = add(cards, 'article');
    icon(card, image);
    const content = add(card, 'div');
    add(content, 'h3', label);
    const number = add(content, 'strong', value + ' ');
    add(number, 'span', unit);
    if (image === 'drop') {
      const meter = add(content, 'div', '', 'meter');
      add(meter, 'div').style.width = value + '%';
    }
  }
}

function render() {
  cityButtons.forEach((button, i) => select(button, cities[i] === city));
  periodButtons.forEach((button, i) => select(button, periods[i] === period));
  const date = getDate(period);
  dateLabel.dateTime = [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'),
    String(date.getDate()).padStart(2,'0')].join('-');
  dateLabel.textContent = date.toLocaleDateString('ru-RU',
    {weekday:'long', day:'numeric', month:'long', year:'numeric'});

  showForecast();
  const data = findWeather(period);
  report.replaceChildren();
  report.className = data ? data.type : 'empty';
  const panel = add(report, 'div', '', 'panel');
  add(panel, 'h2', city);
  if (!data) {
    add(panel, 'p', 'Нет данных за выбранный период. Выберите другой город или день.');
    return;
  }
  add(panel, 'strong', temperature(data.temp));
  add(panel, 'p', conditions[data.type]);
  icon(panel, data.type);
  showMetrics(data);
}
render();