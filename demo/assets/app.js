// Общие скрипты сайта: мобильное меню и форма записи.
const burger = document.getElementById('burger');
const mobnav = document.getElementById('mobnav');
if (burger && mobnav) {
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    mobnav.hidden = open;
  });
  mobnav.addEventListener('click', e => {
    if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); mobnav.hidden = true; }
  });
}

const rec = document.getElementById('rec');
if (rec) {
  rec.addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('formMsg');
    if (!rec.agree.checked) {
      msg.textContent = 'Отметьте согласие на обработку персональных данных.';
      msg.style.display = 'block';
      return;
    }
    msg.textContent = 'Это макет — заявка не отправляется. Подключите форму к Telegram или CRM.';
    msg.style.display = 'block';
  });
}
