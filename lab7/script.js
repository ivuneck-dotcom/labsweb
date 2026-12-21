// Ручной выбор вида. При изменении ширины окна снова работает медиазапрос.
const page = document.documentElement;
const mobile = window.matchMedia('(max-width: 768px)');
const buttons = document.querySelectorAll('[data-view]');

function setView(view) {
    page.className = view || (mobile.matches ? 'mobile' : '');
    const active = view || (mobile.matches ? 'mobile' : 'desktop');
    buttons.forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.view === active);
    });
}

buttons.forEach(button => {
    button.addEventListener('click', () => setView(button.dataset.view));
});
mobile.addEventListener('change', () => setView(''));
setView('');

