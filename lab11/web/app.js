"use strict";
const { useState, useEffect } = React;
const dash = true;
const icons = {
    'Главная': 'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9',
    'Карта': 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
    'Прогноз': 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15h3m3 0h2',
    'Города': 'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    'История': 'M3 12a9 9 0 1 0 2-6L3 8M3 3v5h5m4-1v6l4 2',
    'Измерения': 'M4 20v-6m6 6V4m6 16V9m5 11H2',
    'Каталог': 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    'Добавить': 'M4 12h16M12 4v16',
    'Поиск': 'M16 16l6 6M2 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
    'Облако': 'M6 20a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9Z'
};
function Icon({ name }) { return React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    React.createElement("path", { d: icons[name] })); }
function Pic({ text = '' }) {
    const name = /дожд|лив/i.test(text) ? 'rain' : /снег/i.test(text) ? 'snow' : /гроз/i.test(text) ? 'storm' : /ясно|солнеч/i.test(text) ? 'sun' : /туман/i.test(text) ? 'fog' : /^облачно$/i.test(text) ? 'overcast' : 'cloud';
    return React.createElement("img", { alt: text, src: '/images/' + name + '.svg' });
}
const temp = v => v == null ? '—' : (v > 0 ? '+' : '') + Number(v.toFixed(1)) + '°C';
const day = d => new Date(d).toLocaleDateString('ru', { day: 'numeric', month: 'short', timeZone: 'UTC' });
async function api(url, method = 'GET', data) {
    const r = await fetch('/api/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await r.json();
    if (!r.ok)
        throw Error(result.error || 'Ошибка запроса');
    return result;
}
function Chart({ rows }) {
    if (!rows.length)
        return React.createElement("p", null, "\u041D\u0435\u0442 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u0439 \u0437\u0430 \u044D\u0442\u043E\u0442 \u043F\u0435\u0440\u0438\u043E\u0434");
    const values = rows.map(r => r.temperature), min = Math.min(...values), span = Math.max(...values) - min || 1;
    const pts = rows.map((r, i) => [rows.length === 1 ? 260 : 36 + 448 * i / (rows.length - 1), 143 - 81 * (r.temperature - min) / span]);
    return React.createElement("svg", { className: "plot", viewBox: "0 0 520 190" },
        React.createElement("defs", null,
            React.createElement("linearGradient", { id: "fill", x2: "0", y2: "1" },
                React.createElement("stop", { stopColor: "#b6dcff" }),
                React.createElement("stop", { offset: "1", stopColor: "#f8fcff" }))),
        [42, 82, 122, 162].map(y => React.createElement("path", { key: y, d: 'M12 ' + y + 'h496', stroke: "#e8eef8" })),
        React.createElement("polygon", { points: pts[0][0] + ',162 ' + pts.join(' ') + ' ' + pts.at(-1)[0] + ',162', fill: "url(#fill)" }),
        React.createElement("polyline", { points: pts.join(' '), stroke: "#087af5", strokeWidth: "3", fill: "none" }),
        pts.map(([x, y], i) => i % Math.ceil(rows.length / 6) === 0 && React.createElement("g", { key: i, textAnchor: "middle" },
            React.createElement("circle", { cx: x, cy: y, r: "5", fill: "#087af5" }),
            React.createElement("text", { x: x, y: y - 14 }, temp(values[i])),
            React.createElement("text", { x: x, y: "184" }, day(rows[i].observed_at)))));
}
function CityMap({ cities, open }) {
    const xs = cities.map(c => c.longitude), ys = cities.map(c => c.latitude);
    function pos(arr, v) { return Math.max(...arr) === Math.min(...arr) ? 50 : 16 + 68 * (v - Math.min(...arr)) / (Math.max(...arr) - Math.min(...arr)); }
    return React.createElement("div", { className: "map" }, cities.map(c => React.createElement("button", { key: c.id, style: { '--x': pos(xs, c.longitude) + '%', top: 100 - pos(ys, c.latitude) + '%' }, onClick: () => open(c.id) }, c.name)));
}
function App() {
    const [cities, setCities] = useState([]), [obs, setObs] = useState([]), [fore, setFore] = useState([]), [id, setId] = useState(null);
    const [view, setView] = useState('Главная'), [query, Q] = useState(''), [filter, F] = useState(''), [modal, M] = useState(''), [error, E] = useState(''), [loading, L] = useState(true);
    const [from, A] = useState(''), [to, B] = useState(''), [stats, S] = useState({});
    async function load(next = id) {
        try {
            const [c, o, f] = await Promise.all(['cities', 'observations', 'forecasts'].map(k => api(k)));
            setCities(c);
            setObs(o.sort((a, b) => a.observed_at.localeCompare(b.observed_at)));
            setFore(f);
            setId(c.find(x => x.id === next)?.id ?? (dash ? c.find(x => x.name === 'Москва')?.id : null) ?? c[0]?.id);
        }
        catch (e) {
            E(e.message);
        }
        finally {
            L(false);
        }
    }
    useEffect(() => { load(); }, []);
    useEffect(() => {
        let alive = true;
        if (dash && id && view === 'История' && (!from || !to || from <= to))
            api('cities/' + id + '/stats?' + new URLSearchParams({ ...from && { from }, ...to && { to } })).then(s => { if (alive)
                S(s); }).catch(e => E(e.message));
        return () => { alive = false; };
    }, [id, view, from, to, obs]);
    const city = cities.find(c => c.id === id), today = new Date().toISOString().slice(0, 10);
    const current = i => obs.filter(o => o.city_id === i).at(-1), now = current(id);
    const history = obs.filter(o => o.city_id === id && (!from || o.observed_at.slice(0, 10) >= from) && (!to || o.observed_at.slice(0, 10) <= to));
    const forecast = fore.filter(f => f.city_id === id && f.forecast_date >= today).sort((a, b) => a.forecast_date.localeCompare(b.forecast_date)).slice(0, 5);
    const matches = cities.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) && (!filter || current(c.id)?.conditions === filter));
    function go(v) { E(''); setView(v); Q(''); F(''); A(''); B(''); }
    function open(i) { setId(i); go(dash ? 'Главная' : 'Погода'); }
    function dialog(v) { E(''); M(v); }
    async function save(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        for (const k in data)
            if (!['conditions', 'name', 'country', 'observed_at', 'forecast_date'].includes(k))
                data[k] = Number(data[k]);
        try {
            let next = id;
            if (modal === 'Удалить') {
                await api('cities/' + id, 'DELETE');
                next = null;
            }
            else if (modal === 'Новый город' || modal === 'Изменить город') {
                const edit = modal === 'Изменить город';
                next = (await api(edit ? 'cities/' + id : 'cities', edit ? 'PUT' : 'POST', data)).id;
            }
            else {
                if (data.observed_at)
                    data.observed_at = new Date(data.observed_at).toISOString();
                await api(data.forecast_date ? 'forecasts' : 'observations', 'POST', { ...data, city_id: id });
            }
            M('');
            go(!next ? 'Главная' : modal === 'Добавить прогноз' ? 'Прогноз' : dash ? 'Главная' : 'Погода');
            await load(next);
        }
        catch (e) {
            E(e.message);
        }
    }
    const menu = dash ? ['Главная', 'Карта', 'Прогноз', 'Города', 'История', 'Измерения'] : ['Главная', 'Каталог', 'Прогноз', 'История', 'Города', 'Измерения'];
    const search = React.createElement("form", { className: "search", onSubmit: e => { e.preventDefault(); if (matches.length)
            open(matches[0].id);
        else
            E('Город не найден'); } },
        React.createElement("label", null,
            React.createElement(Icon, { name: "\u041F\u043E\u0438\u0441\u043A" }),
            React.createElement("input", { type: "search", placeholder: dash ? 'Поиск города…' : 'Поиск городов…', value: query, onChange: e => { Q(e.target.value); E(''); } })),
        dash ? React.createElement(React.Fragment, null,
            React.createElement("button", null, "\u041D\u0430\u0439\u0442\u0438"),
            React.createElement("b", null, "\u00B0C")) : React.createElement("select", { "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440", value: filter, onChange: e => F(e.target.value) },
            React.createElement("option", { value: "" }, "\u0412\u0441\u044F \u043F\u043E\u0433\u043E\u0434\u0430"),
            [...new Set(cities.map(c => current(c.id)?.conditions).filter(Boolean))].map(s => React.createElement("option", { key: s }, s))));
    const add = React.createElement("button", { onClick: () => dialog('Новый город') },
        React.createElement(Icon, { name: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C" }),
        "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0433\u043E\u0440\u043E\u0434");
    const cards = React.createElement("div", { className: "cards" },
        matches.map(c => { const r = current(c.id); return React.createElement("article", { key: c.id },
            React.createElement("div", { className: "art" }, r ? React.createElement(Pic, { text: r.conditions }) : React.createElement(Icon, { name: "\u041E\u0431\u043B\u0430\u043A\u043E" })),
            React.createElement("h3", null, c.name),
            React.createElement("small", null, r?.conditions || 'Нет измерений'),
            React.createElement("strong", null, temp(r?.temperature)),
            React.createElement("button", { onClick: () => open(c.id) }, "\u041F\u043E\u0434\u0440\u043E\u0431\u043D\u0435\u0435")); }),
        !matches.length && React.createElement("p", null, "\u0413\u043E\u0440\u043E\u0434\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B"));
    const weather = React.createElement("section", null,
        React.createElement("h2", null,
            React.createElement(Icon, { name: "\u0413\u043E\u0440\u043E\u0434\u0430" }),
            city?.name),
        now ? React.createElement(React.Fragment, null,
            React.createElement("div", { className: "hero" },
                React.createElement(Pic, { text: now.conditions }),
                React.createElement("div", null,
                    React.createElement("strong", null, temp(now.temperature)),
                    now.conditions)),
            React.createElement("div", { className: "metrics" }, [['Влажность', now.humidity + '%', 'drop'], ['Ветер', now.wind_speed + ' м/с', 'wind'], ['Давление', now.pressure + ' мм рт. ст.', 'gauge']].map(([key, v, k]) => React.createElement("div", { key: k },
                React.createElement("img", { src: '/images/' + k + '.svg', alt: "" }),
                React.createElement("div", null,
                    React.createElement("small", null, key),
                    React.createElement("b", null, v)))))) : React.createElement("button", { onClick: () => dialog('Новое измерение') }, "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u0435"));
    const days = React.createElement("section", null,
        React.createElement("h3", null, "\u041F\u0440\u043E\u0433\u043D\u043E\u0437 \u043D\u0430 5 \u0434\u043D\u0435\u0439"),
        forecast.map((f, i) => React.createElement("div", { className: "day", key: f.id },
            React.createElement("span", null,
                f.forecast_date === today ? 'Сегодня' : new Date(f.forecast_date).toLocaleDateString('ru', { weekday: 'long', timeZone: 'UTC' }),
                React.createElement("small", null, day(f.forecast_date))),
            React.createElement(Pic, { text: f.conditions }),
            React.createElement("b", null, temp(f.temperature)))),
        !forecast.length && React.createElement("p", null, "\u041D\u0435\u0442 \u0430\u043A\u0442\u0443\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u043F\u0440\u043E\u0433\u043D\u043E\u0437\u0430"));
    const map = React.createElement("section", null,
        React.createElement("h3", null, "\u041A\u0430\u0440\u0442\u0430 \u0433\u043E\u0440\u043E\u0434\u043E\u0432"),
        React.createElement(CityMap, { cities: cities, open: open }));
    const catalog = !dash && ['Главная', 'Каталог'].includes(view);
    const edit = modal === 'Изменить город';
    const field = (k, title, type = 'text', v = '') => React.createElement("label", null,
        title,
        React.createElement("input", { required: true, name: k, type: type, step: type === 'number' ? 'any' : undefined, defaultValue: v }));
    return React.createElement("div", { className: dash ? 'shell dash' : 'shell shop' },
        React.createElement("aside", null,
            dash && React.createElement("h2", null,
                React.createElement(Icon, { name: "\u041E\u0431\u043B\u0430\u043A\u043E" }),
                "WeatherDash"),
            menu.map(v => React.createElement("button", { key: v, className: v === view ? 'active' : '', onClick: () => go(v) },
                React.createElement(Icon, { name: v }),
                v))),
        React.createElement("main", null,
            dash && search,
            !modal && error && React.createElement("p", { role: "alert" }, error),
            loading ? React.createElement("p", null, "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026") : catalog ? React.createElement(React.Fragment, null,
                React.createElement("header", null,
                    React.createElement("h1", null, "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u0433\u043E\u0440\u043E\u0434\u043E\u0432"),
                    add),
                search,
                cards,
                React.createElement("h2", null, "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u043F\u043E\u0433\u043E\u0434\u044B"),
                React.createElement("div", { className: "tiles" }, ['Погода', 'Прогноз', 'История', 'Измерения'].map(v => React.createElement("button", { key: v, onClick: () => go(v) },
                    React.createElement(Icon, { name: v === 'Погода' ? 'Облако' : v }),
                    v)))) : view === 'Города' || !city ? React.createElement(React.Fragment, null,
                React.createElement("header", null,
                    React.createElement("h1", null, "\u0413\u043E\u0440\u043E\u0434\u0430"),
                    add),
                cards) : React.createElement(React.Fragment, null,
                view !== 'Главная' && React.createElement("header", null,
                    React.createElement("h1", null, view),
                    React.createElement("select", { "aria-label": "\u0413\u043E\u0440\u043E\u0434", value: id, onChange: e => setId(+e.target.value) }, cities.map(c => React.createElement("option", { key: c.id, value: c.id }, c.name)))),
                ['Главная', 'Погода'].includes(view) && React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "top" },
                        weather,
                        days),
                    React.createElement("div", { className: "bottom" },
                        React.createElement("section", null,
                            React.createElement("h3", null, "\u0422\u0435\u043C\u043F\u0435\u0440\u0430\u0442\u0443\u0440\u0430 \u0437\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u0434\u043D\u0438"),
                            React.createElement(Chart, { rows: history.slice(-6) })),
                        dash ? map : React.createElement("section", null,
                            React.createElement("h3", null, "\u041E \u0433\u043E\u0440\u043E\u0434\u0435"),
                            React.createElement("h2", null,
                                city.name,
                                ", ",
                                city.country),
                            React.createElement("p", null,
                                "\u0428\u0438\u0440\u043E\u0442\u0430 ",
                                city.latitude,
                                "\u00B0 \u00B7 \u0414\u043E\u043B\u0433\u043E\u0442\u0430 ",
                                city.longitude,
                                "\u00B0")))),
                view === 'Карта' && map,
                view === 'Прогноз' && days,
                view === 'История' && React.createElement("section", null,
                    React.createElement("div", { className: "actions" },
                        React.createElement("label", null,
                            "\u0421 ",
                            React.createElement("input", { type: "date", value: from, onChange: e => A(e.target.value) })),
                        React.createElement("label", null,
                            "\u041F\u043E ",
                            React.createElement("input", { type: "date", value: to, onChange: e => B(e.target.value) }))),
                    from && to && from > to ? React.createElement("p", null, "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u0434\u0430\u0442") : React.createElement(React.Fragment, null,
                        React.createElement(Chart, { rows: history }),
                        dash && React.createElement("p", null,
                            "\u041C\u0438\u043D\u0438\u043C\u0443\u043C ",
                            temp(stats.min),
                            " \u00B7 \u0421\u0440\u0435\u0434\u043D\u044F\u044F ",
                            temp(stats.avg),
                            " \u00B7 \u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C ",
                            temp(stats.max)))),
                ['История', 'Измерения'].includes(view) && React.createElement("section", null,
                    history.slice().reverse().map(o => React.createElement("p", { key: o.id },
                        new Date(o.observed_at).toLocaleString('ru'),
                        " \u00B7 ",
                        temp(o.temperature),
                        " \u00B7 ",
                        o.conditions,
                        " \u00B7 ",
                        o.humidity,
                        "% \u00B7 ",
                        o.pressure,
                        " \u043C\u043C \u0440\u0442. \u0441\u0442. \u00B7 ",
                        o.wind_speed,
                        " \u043C/\u0441")),
                    !history.length && React.createElement("p", null, "\u041D\u0435\u0442 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u0439")),
                React.createElement("div", { className: "actions" }, ['Новое измерение', 'Добавить прогноз', 'Изменить город', 'Удалить'].map(v => React.createElement("button", { key: v, onClick: () => dialog(v) }, v))))),
        modal && React.createElement("dialog", { ref: d => { if (d && !d.open)
                d.showModal(); }, onCancel: () => dialog('') },
            React.createElement("form", { onSubmit: save },
                React.createElement("h2", null, modal),
                modal === 'Удалить' ? React.createElement("p", null,
                    "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0433\u043E\u0440\u043E\u0434 ",
                    city.name,
                    " \u0441\u043E \u0432\u0441\u0435\u043C\u0438 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u044F\u043C\u0438 \u0438 \u043F\u0440\u043E\u0433\u043D\u043E\u0437\u0430\u043C\u0438?") : edit || modal === 'Новый город' ? React.createElement(React.Fragment, null,
                    field('name', 'Город', 'text', edit ? city.name : ''),
                    field('country', 'Страна', 'text', edit ? city.country : 'Россия'),
                    field('latitude', 'Широта', 'number', edit ? city.latitude : ''),
                    field('longitude', 'Долгота', 'number', edit ? city.longitude : '')) : React.createElement(React.Fragment, null,
                    field('temperature', 'Температура, °C', 'number'),
                    field('humidity', 'Влажность, %', 'number'),
                    field('wind_speed', 'Ветер, м/с', 'number'),
                    field('pressure', 'Давление, мм рт. ст.', 'number'),
                    field('conditions', 'Погода'),
                    modal === 'Добавить прогноз' ? field('forecast_date', 'Дата', 'date') : field('observed_at', 'Время наблюдения', 'datetime-local')),
                error && React.createElement("p", { role: "alert" }, error),
                React.createElement("div", { className: "actions" },
                    React.createElement("button", null, modal === 'Удалить' ? 'Удалить' : 'Сохранить'),
                    React.createElement("button", { type: "button", onClick: () => dialog('') }, "\u041E\u0442\u043C\u0435\u043D\u0430")))));
}
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App, null));
