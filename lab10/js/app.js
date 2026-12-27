const { useState, useEffect, useRef } = React;
const places = [
    { id: 'paris', city: 'Париж', country: 'Франция', tags: ['Европа', 'Города'], rating: '4,8', price: 45000 },
    { id: 'bali', city: 'Бали', country: 'Индонезия', tags: ['Азия', 'Природа'], rating: '4,7', price: 70000 },
    { id: 'rome', city: 'Рим', country: 'Италия', tags: ['Европа', 'Города'], rating: '4,9', price: 50000 },
    { id: 'cape', city: 'Кейптаун', country: 'ЮАР', tags: ['Природа', 'Города'], rating: '4,6', price: 65000 },
    { id: 'tokyo', city: 'Токио', country: 'Япония', tags: ['Азия', 'Города'], rating: '4,8', price: 78000 },
    { id: 'ny', city: 'Нью-Йорк', country: 'США', tags: ['Города'], rating: '4,7', price: 92000 },
    { id: 'iceland', city: 'Рейкьявик', country: 'Исландия', tags: ['Европа', 'Природа'], rating: '4,6', price: 83000 },
    { id: 'bangkok', city: 'Бангкок', country: 'Таиланд', tags: ['Азия', 'Города'], rating: '4,7', price: 54000 }
];
function iso(day) {
    return [String(day.getFullYear()).padStart(4, '0'), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
}
function shift(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return iso(d);
}
const today = shift(0);
const formatDay = day => new Date(day + 'T12:00:00').toLocaleDateString('ru', { day: 'numeric', month: 'short' });
const statusNames = { planned: 'Запланировано', active: 'В процессе', done: 'Завершено' };
function statusOf(trip) {
    return trip.end < today ? 'done' : trip.start > today ? 'planned' : 'active';
}
const initialTrips = [places[0], places[2], places[4]].map((p, i) => ({
    id: i, city: p.city, country: p.country, budget: p.price, title: ['Прогулка по Сене', 'Каникулы в Риме', 'Огни Токио'][i],
    start: shift(i * 6 - 7), end: shift(i * 6 - 4), description: ['Париж, набережная Сены', 'Рим, Колизей', 'Токио, Сибуя'][i]
}));
// Lucide 0.468.0 — см. vendor/lucide/LICENSE
const icons = {
    'house': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }),
        React.createElement("path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" })),
    'map': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" }),
        React.createElement("path", { d: "M15 5.764v15" }),
        React.createElement("path", { d: "M9 3.236v15" })),
    'heart': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" })),
    'calendar-days': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M8 2v4" }),
        React.createElement("path", { d: "M16 2v4" }),
        React.createElement("rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }),
        React.createElement("path", { d: "M3 10h18" }),
        React.createElement("path", { d: "M8 14h.01" }),
        React.createElement("path", { d: "M12 14h.01" }),
        React.createElement("path", { d: "M16 14h.01" }),
        React.createElement("path", { d: "M8 18h.01" }),
        React.createElement("path", { d: "M12 18h.01" }),
        React.createElement("path", { d: "M16 18h.01" })),
    'wallet': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }),
        React.createElement("path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" })),
    'sticky-note': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" }),
        React.createElement("path", { d: "M15 3v4a2 2 0 0 0 2 2h4" })),
    'list-checks': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "m3 17 2 2 4-4" }),
        React.createElement("path", { d: "m3 7 2 2 4-4" }),
        React.createElement("path", { d: "M13 6h8" }),
        React.createElement("path", { d: "M13 12h8" }),
        React.createElement("path", { d: "M13 18h8" })),
    'users': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
        React.createElement("circle", { cx: "9", cy: "7", r: "4" }),
        React.createElement("path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }),
        React.createElement("path", { d: "M16 3.13a4 4 0 0 1 0 7.75" })),
    'settings': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "3" })),
    'send': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" }),
        React.createElement("path", { d: "m21.854 2.147-10.94 10.939" })),
    'search': React.createElement(React.Fragment, null,
        React.createElement("circle", { cx: "11", cy: "11", r: "8" }),
        React.createElement("path", { d: "m21 21-4.3-4.3" })),
    'map-pin': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }),
        React.createElement("circle", { cx: "12", cy: "10", r: "3" })),
    'chevron-down': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "m6 9 6 6 6-6" })),
    'bell': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }),
        React.createElement("path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" })),
    'plus': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M5 12h14" }),
        React.createElement("path", { d: "M12 5v14" })),
    'star': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" })),
    'globe': React.createElement(React.Fragment, null,
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }),
        React.createElement("path", { d: "M2 12h20" })),
    'earth': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54" }),
        React.createElement("path", { d: "M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17" }),
        React.createElement("path", { d: "M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "10" })),
    'mountain': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "m8 3 4 8 5-5 5 15H2L8 3z" })),
    'building-2': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" }),
        React.createElement("path", { d: "M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" }),
        React.createElement("path", { d: "M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" }),
        React.createElement("path", { d: "M10 6h4" }),
        React.createElement("path", { d: "M10 10h4" }),
        React.createElement("path", { d: "M10 14h4" }),
        React.createElement("path", { d: "M10 18h4" })),
    'cloud-sun': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M12 2v2" }),
        React.createElement("path", { d: "m4.93 4.93 1.41 1.41" }),
        React.createElement("path", { d: "M20 12h2" }),
        React.createElement("path", { d: "m19.07 4.93-1.41 1.41" }),
        React.createElement("path", { d: "M15.947 12.65a4 4 0 0 0-5.925-4.128" }),
        React.createElement("path", { d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" })),
    'chevron-right': React.createElement(React.Fragment, null,
        React.createElement("path", { d: "m9 18 6-6-6-6" })),
};
function Icon({ name }) {
    return React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, icons[name]);
}
function Person() {
    return React.createElement("div", { className: "person" },
        React.createElement("b", null, "\u0418\u041F"),
        React.createElement("div", null,
            "\u0418\u0432\u0430\u043D \u041F\u0435\u0442\u0440\u043E\u0432",
            React.createElement("small", null, "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C")));
}
function Sidebar({ active, onSelect }) {
    const [expanded, setExpanded] = useState(false);
    const links = [
        ['Главная', 'house'], ['Мои путешествия', 'map'], ['Избранное', 'heart'],
        ['Календарь', 'calendar-days'], ['Бюджет', 'wallet'], ['Заметки', 'sticky-note'],
        ['Чек-листы', 'list-checks'], ['Сообщество', 'users'], ['Настройки', 'settings']
    ];
    return React.createElement("aside", null,
        React.createElement("div", { className: "brand" },
            React.createElement("strong", null,
                React.createElement(Icon, { name: "send" })),
            React.createElement("div", null,
                "TravelMate",
                React.createElement("small", null,
                    "\u0422\u0432\u043E\u0438 \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u044F",
                    React.createElement("br", null),
                    "\u0432 \u043E\u0434\u043D\u043E\u043C \u043C\u0435\u0441\u0442\u0435")),
            React.createElement("button", { className: "mobile-menu", "aria-expanded": expanded, onClick: () => setExpanded(!expanded) },
                "\u041C\u0435\u043D\u044E ",
                React.createElement(Icon, { name: "chevron-down" }))),
        React.createElement("nav", { className: expanded ? 'expanded' : '' }, links.map(([name, icon]) => React.createElement("button", { key: name, "aria-pressed": name === active, onClick: () => { onSelect(name); setExpanded(false); } },
            React.createElement(Icon, { name: icon }),
            name))),
        React.createElement(Person, null));
}
function ExtraSection({ active, trips, checked, toggleCheck }) {
    const tasks = ['Проверить документы', 'Подготовить билеты', 'Собрать багаж'];
    return React.createElement("section", { className: "block extra" },
        React.createElement("h2", null, active),
        active === 'Бюджет' && trips.map(t => React.createElement("p", { key: t.id },
            t.title,
            " \u00B7 ",
            Number(t.budget).toLocaleString('ru'),
            " \u20BD")),
        active === 'Заметки' && trips.map(t => React.createElement("p", { key: t.id },
            React.createElement("b", null, t.city),
            " \u00B7 ",
            t.description)),
        active === 'Чек-листы' && trips.map(t => React.createElement("div", { key: t.id },
            React.createElement("h3", null, t.title),
            tasks.map(task => {
                const key = t.id + '-' + task;
                return React.createElement("label", { key: task },
                    React.createElement("input", { type: "checkbox", checked: checked.includes(key), onChange: () => toggleCheck(key) }),
                    " ",
                    task);
            }))),
        active === 'Сообщество' && React.createElement("p", null, "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u043F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u0439."),
        active === 'Настройки' && React.createElement(React.Fragment, null,
            React.createElement(Person, null),
            React.createElement("p", null, "\u042F\u0437\u044B\u043A \u00B7 \u0420\u0443\u0441\u0441\u043A\u0438\u0439"),
            React.createElement("p", null, "\u0412\u0430\u043B\u044E\u0442\u0430 \u00B7 \u0420\u043E\u0441\u0441\u0438\u0439\u0441\u043A\u0438\u0439 \u0440\u0443\u0431\u043B\u044C")));
}
function SearchBar({ query, onSearch }) {
    return React.createElement(React.Fragment, null,
        React.createElement("label", { className: "search" },
            React.createElement(Icon, { name: "search" }),
            React.createElement("input", { type: "search", value: query, placeholder: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0433\u043E\u0440\u043E\u0434\u0443 \u0438\u043B\u0438 \u0441\u0442\u0440\u0430\u043D\u0435", "aria-label": "\u041F\u043E\u0438\u0441\u043A \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0439", onChange: event => onSearch(event.target.value) })),
        React.createElement("label", { className: "picker" },
            React.createElement(Icon, { name: "map-pin" }),
            React.createElement("select", { "aria-label": "\u041A\u0443\u0434\u0430 \u043F\u043E\u0435\u0434\u0435\u043C?", value: places.some(p => p.city === query) ? query : '', onChange: event => onSearch(event.target.value, true) },
                React.createElement("option", { value: "" }, "\u041A\u0443\u0434\u0430 \u043F\u043E\u0435\u0434\u0435\u043C?"),
                places.map(p => React.createElement("option", { key: p.id }, p.city))),
            React.createElement(Icon, { name: "chevron-down" })));
}
const categories = [
    ['Все направления', ''], ['Популярные', 'star'], ['Европа', 'globe'],
    ['Азия', 'earth'], ['Америка', 'earth'], ['Природа', 'mountain'], ['Города', 'building-2']
];
function matches(place, category) {
    if (category === 'Все направления')
        return true;
    if (category === 'Популярные')
        return places.indexOf(place) < 4;
    if (category === 'Америка')
        return place.country === 'США';
    return place.tags.includes(category);
}
function CategoryTabs({ category, onChange, items }) {
    return React.createElement("div", { className: "tabs" }, categories.map(([name, icon]) => React.createElement("button", { key: name, "aria-pressed": category === name, onClick: () => onChange(name) },
        icon && React.createElement(Icon, { name: icon }),
        React.createElement("span", null,
            name,
            " (",
            items.filter(p => matches(p, name)).length,
            ")"))));
}
function AddTripButton({ onOpen }) {
    return React.createElement("button", { className: "primary", onClick: () => onOpen({}) },
        React.createElement(Icon, { name: "plus" }),
        "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435");
}
function TripDialog({ place, onClose, onSave }) {
    const dialog = useRef(null);
    const [values, setValues] = useState({
        title: place.city || '', country: place.country || '', city: place.city || '',
        start: today, end: today, budget: place.price || '', description: ''
    });
    useEffect(() => {
        const node = dialog.current;
        node.showModal();
        return () => node.close();
    }, []);
    const wrongDates = values.start && values.end && values.end < values.start;
    const valid = !wrongDates && Object.values(values).every(v => String(v).trim()) && Number(values.budget) >= 0;
    function input(name) {
        return { value: values[name], onChange: event => setValues({ ...values, [name]: event.target.value }), required: true };
    }
    function submit(e) {
        e.preventDefault();
        if (valid)
            onSave({ ...values, budget: Number(values.budget) });
    }
    return React.createElement("dialog", { ref: dialog, onCancel: onClose, "aria-label": "\u041D\u043E\u0432\u0430\u044F \u043F\u043E\u0435\u0437\u0434\u043A\u0430" },
        React.createElement("form", { onSubmit: submit },
            React.createElement("h2", null, "\u041D\u043E\u0432\u043E\u0435 \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435"),
            React.createElement("label", { className: "full" },
                "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043F\u043E\u0435\u0437\u0434\u043A\u0438",
                React.createElement("input", { ...input('title'), maxLength: "90" })),
            React.createElement("label", null,
                "\u0421\u0442\u0440\u0430\u043D\u0430",
                React.createElement("input", { ...input('country') })),
            React.createElement("label", null,
                "\u0413\u043E\u0440\u043E\u0434",
                React.createElement("input", { ...input('city') })),
            React.createElement("label", null,
                "\u041D\u0430\u0447\u0430\u043B\u043E",
                React.createElement("input", { type: "date", min: "1000-01-01", max: "9999-12-31", ...input('start') })),
            React.createElement("label", null,
                "\u041E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u0435",
                React.createElement("input", { type: "date", min: values.start, max: "9999-12-31", ...input('end') })),
            wrongDates && React.createElement("span", { role: "alert", className: "full" }, "\u041E\u043A\u043E\u043D\u0447\u0430\u043D\u0438\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u043D\u0435 \u0440\u0430\u043D\u044C\u0448\u0435 \u043D\u0430\u0447\u0430\u043B\u0430."),
            React.createElement("label", { className: "full" },
                "\u0411\u044E\u0434\u0436\u0435\u0442, \u20BD",
                React.createElement("input", { type: "number", min: "0", step: "1", ...input('budget') })),
            React.createElement("label", { className: "full" },
                "\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435",
                React.createElement("textarea", { ...input('description') })),
            React.createElement("button", { type: "button", onClick: onClose }, "\u041E\u0442\u043C\u0435\u043D\u0430"),
            React.createElement("button", { className: "primary", disabled: !valid }, "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C")));
}
function Calendar({ trips, day, onChoose }) {
    const date = new Date(day + 'T12:00:00');
    const y = date.getFullYear(), m = date.getMonth();
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const count = new Date(y, m + 1, 0).getDate();
    const onDay = value => trips.filter(t => t.start <= value && value <= t.end);
    const selected = onDay(day);
    function move(delta) { onChoose(iso(new Date(y, m + delta, 1))); }
    return React.createElement("section", { className: "block calendar" },
        React.createElement("h3", null, "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0439"),
        React.createElement("div", { className: "month" },
            React.createElement("button", { "aria-label": "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446", disabled: y === 1000 && m === 0, onClick: () => move(-1) }, "\u2039"),
            date.toLocaleDateString('ru', { month: 'long', year: 'numeric' }),
            React.createElement("button", { "aria-label": "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446", disabled: y === 9999 && m === 11, onClick: () => move(1) }, "\u203A")),
        React.createElement("div", { className: "dates" },
            ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => React.createElement("small", { key: d }, d)),
            Array.from({ length: count }, (_, i) => {
                const value = iso(new Date(y, m, i + 1));
                const list = onDay(value);
                return React.createElement("button", { key: value, style: i === 0 ? { gridColumnStart: first + 1 } : {}, className: list.length ? statusOf(list[0]) : '', "aria-pressed": value === day, onClick: () => onChoose(value) }, i + 1);
            })),
        React.createElement("div", { className: "legend" }, Object.entries(statusNames).map(([id, name]) => React.createElement("span", { className: id, key: id }, name))),
        React.createElement("b", null, formatDay(day)),
        selected.length ? selected.map(t => React.createElement("p", { key: t.id },
            t.title,
            " \u00B7 ",
            t.city,
            " \u2014 ",
            statusNames[statusOf(t)])) : React.createElement("p", null, "\u041F\u043E\u0435\u0437\u0434\u043E\u043A \u043D\u0435\u0442"));
}
const topics = { paris: 'Города', bali: 'Курорты', rome: 'История', cape: 'Природа', tokyo: 'Культура', ny: 'Города', iceland: 'Природа', bangkok: 'Кухня' };
function Destinations({ items, title, compact, onOpen, favorites, onFavorite }) {
    if (!items.length)
        return null;
    return React.createElement("section", null,
        React.createElement("h2", null, title),
        React.createElement("div", { className: "grid" }, items.map(place => React.createElement("article", { key: place.id, className: compact ? 'compact' : '' },
            React.createElement("img", { src: 'images/' + place.id + '.jpg', alt: place.city }),
            React.createElement("button", { className: "heart", "aria-label": 'Избранное — ' + place.city, "aria-pressed": favorites.includes(place.id), onClick: () => onFavorite(place.id) },
                React.createElement(Icon, { name: "heart" })),
            React.createElement("div", { className: "info" },
                React.createElement("h3", null,
                    React.createElement("button", { className: "city", onClick: () => onOpen(place) }, place.city)),
                React.createElement("small", null,
                    React.createElement(Icon, { name: "map-pin" }),
                    " ",
                    place.country),
                React.createElement("p", null,
                    React.createElement("em", null, "\u2605"),
                    " ",
                    place.rating,
                    " ",
                    React.createElement("span", null, topics[place.id])),
                !compact && React.createElement("div", { className: "price" },
                    React.createElement("b", null,
                        "\u043E\u0442 ",
                        place.price.toLocaleString('ru'),
                        " \u20BD"),
                    React.createElement("button", { className: "primary", onClick: () => onOpen(place) }, "\u0412\u044B\u0431\u0440\u0430\u0442\u044C")))))));
}
function RouteList({ trips, onChoose, onAll, details = false }) {
    return React.createElement("section", { className: "block" },
        React.createElement("h3", null,
            details ? 'Мои путешествия' : 'Мой маршрут',
            onAll && React.createElement("button", { className: "all", onClick: onAll }, "\u0412\u0441\u0435 \u203A")),
        trips.map(t => React.createElement("button", { className: "route", key: t.id, onClick: () => onChoose(t.start) },
            React.createElement("small", null, formatDay(t.start)),
            React.createElement("div", null,
                React.createElement("b", null, t.city),
                React.createElement("small", null, t.title),
                details && React.createElement("p", null,
                    t.country,
                    " \u00B7 ",
                    t.start,
                    " \u2014 ",
                    t.end,
                    " \u00B7 ",
                    t.budget.toLocaleString('ru'),
                    " \u20BD",
                    React.createElement("br", null),
                    t.description)),
            React.createElement("span", { className: statusOf(t) }, statusNames[statusOf(t)]))));
}
function Tools({ navigate }) {
    const tools = [
        ['Бюджет', 'wallet', 'Планировщик бюджета', 'Расходы на поездки'],
        ['Чек-листы', 'list-checks', 'Чек-листы', 'Подготовка к поездке'],
        ['Заметки', 'sticky-note', 'Заметки', 'Идеи и впечатления'],
        ['Погода', 'cloud-sun', 'Погода', 'Прогноз в городе']
    ];
    return React.createElement("section", null,
        React.createElement("h2", null, "\u041F\u043E\u043B\u0435\u0437\u043D\u044B\u0435 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u044B"),
        React.createElement("div", { className: "grid tools" }, tools.map(([page, icon, title, text]) => React.createElement("button", { key: page, disabled: page === 'Погода', onClick: () => navigate(page) },
            React.createElement(Icon, { name: icon }),
            React.createElement("span", null,
                title,
                React.createElement("small", null, text))))));
}
function App() {
    const [active, setActive] = useState('Главная');
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Все направления');
    const [trips, setTrips] = useState(initialTrips);
    const [day, setDay] = useState(today);
    const [place, setPlace] = useState(null);
    const [favorites, setFavorites] = useState(['paris', 'rome']);
    const [checked, setChecked] = useState([]);
    const [popup, setPopup] = useState('');
    function toggle(list, id) {
        return list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    }
    function navigate(name) {
        setActive(name);
        setQuery('');
        setCategory('Все направления');
        setPopup('');
        window.scrollTo(0, 0);
    }
    function save(values) {
        setTrips([...trips, { ...values, id: trips.length }].sort((a, b) => a.start.localeCompare(b.start)));
        setDay(values.start);
        setPlace(null);
        navigate('Мои путешествия');
    }
    const catalog = ['Главная', 'Избранное'].includes(active);
    function search(q, fromList) {
        if (fromList || !catalog)
            navigate('Главная');
        setQuery(q);
    }
    const items = places.filter(p => active !== 'Избранное' || favorites.includes(p.id));
    const visible = items.filter(p => matches(p, category) &&
        (p.city + ' ' + p.country).toLowerCase().includes(query.trim().toLowerCase()));
    const props = { favorites, onOpen: setPlace, onFavorite: id => setFavorites(toggle(favorites, id)) };
    const calendar = React.createElement(Calendar, { day: day, onChoose: setDay, trips: trips });
    const upcoming = trips.find(t => t.start >= today);
    return React.createElement("div", { className: "layout", onKeyDown: e => { if (e.key === 'Escape')
            setPopup(''); } },
        React.createElement(Sidebar, { active: active, onSelect: navigate }),
        React.createElement("main", null,
            React.createElement("header", null,
                React.createElement(SearchBar, { query: query, onSearch: search }),
                React.createElement(AddTripButton, { onOpen: p => { setPopup(''); setPlace(p); } }),
                React.createElement("button", { className: "bell", "aria-label": "\u0423\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F", "aria-expanded": popup === 'bell', onClick: () => setPopup(popup === 'bell' ? '' : 'bell') },
                    React.createElement(Icon, { name: "bell" })),
                React.createElement("button", { className: "profile", "aria-expanded": popup === 'profile', onClick: () => setPopup(popup === 'profile' ? '' : 'profile') },
                    React.createElement(Person, null),
                    React.createElement(Icon, { name: "chevron-down" })),
                popup && React.createElement("div", { className: "popup block" }, popup === 'bell' ?
                    (upcoming ? 'Ближайшая поездка · ' + upcoming.city + ', ' + formatDay(upcoming.start) : 'Нет предстоящих поездок') :
                    React.createElement("button", { onClick: () => navigate('Настройки') }, "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"))),
            React.createElement("div", { className: active === 'Главная' && visible.length === 8 && trips.length === 3 ? 'columns overview' : 'columns', onClick: () => setPopup('') },
                React.createElement("div", { className: "center" },
                    catalog && React.createElement(React.Fragment, null,
                        React.createElement(CategoryTabs, { category: category, onChange: setCategory, items: items }),
                        !visible.length && React.createElement("p", { className: "block empty-results", role: "status" }, "\u041D\u0435\u0442 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0445 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0439."),
                        React.createElement(Destinations, { ...props, title: active === 'Избранное' ? active : category !== 'Все направления' ? category : query ? 'Результаты поиска' : 'Популярные направления', items: visible.slice(0, 4) }),
                        React.createElement(Destinations, { ...props, title: "\u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u0438 \u0434\u043B\u044F \u0432\u0430\u0441", compact: true, items: visible.slice(4) }),
                        active === 'Главная' && React.createElement(Tools, { navigate: navigate })),
                    active === 'Мои путешествия' && React.createElement(RouteList, { trips: trips, onChoose: setDay, details: true }),
                    active === 'Календарь' && calendar,
                    !catalog && !['Мои путешествия', 'Календарь'].includes(active) &&
                        React.createElement(ExtraSection, { active: active, trips: trips, checked: checked, toggleCheck: id => setChecked(toggle(checked, id)) })),
                React.createElement("div", { className: "right" },
                    React.createElement("section", { className: "block" },
                        React.createElement("h3", null, "\u041A\u0430\u0440\u0442\u0430 \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0439"),
                        React.createElement("img", { className: "map", src: "images/map.svg", alt: "\u041F\u0430\u0440\u0438\u0436, \u0420\u0438\u043C \u0438 \u0422\u043E\u043A\u0438\u043E \u043D\u0430 \u0441\u0445\u0435\u043C\u0435 \u043C\u0430\u0440\u0448\u0440\u0443\u0442\u0430" })),
                    active !== 'Мои путешествия' && React.createElement(RouteList, { trips: trips, onChoose: setDay, onAll: () => navigate('Мои путешествия') }),
                    active !== 'Календарь' && calendar))),
        place && React.createElement(TripDialog, { place: place, onSave: save, onClose: () => setPlace(null) }));
}
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App, null));
