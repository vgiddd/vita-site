// Сборка сайта: node build.mjs
// Контент лежит в src/content.mjs и src/prices.mjs, стили — в assets/.
import { writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { CLINIC, NAV, SERVICES as FULL_SERVICES, ABOUT as FULL_ABOUT } from './src/content.mjs';
import { PRICE as FULL_PRICE } from './src/prices.mjs';

// BLANK=1 node build.mjs — собирает пустой каркас в папку demo/ для заполнения заказчиком
const BLANK = process.env.BLANK === '1';
const OUT = BLANK ? 'demo/' : '';
const SITE = 'https://vgiddd.github.io/vita-site' + (BLANK ? '/demo' : '');

const blankPrice = () => FULL_PRICE.map(c => ({
  ...c,
  groups: c.groups.map((g, gi) => ({
    title: g.title ? `Группа услуг ${gi + 1}` : '',
    items: g.items.map((_, i) => [`Название услуги ${i + 1}`, 0]),
  })),
}));

const blankServices = () => FULL_SERVICES.map(s => ({
  ...s,
  lead: 'Короткое описание направления: с чем к вам приходят и что вы делаете. Два-три предложения.',
  from: 0,
  blocks: s.blocks.map((b, bi) => ({
    h: `Заголовок блока ${bi + 1}`,
    items: b.items.map((_, i) => [`Название услуги ${i + 1}`, 'Описание: что входит, как проходит, сколько занимает по времени.']),
  })),
  faq: s.faq.map((_, i) => [`Вопрос пациента ${i + 1}`, 'Ответ врача — два-три предложения простым языком.']),
}));

const blankAbout = () => ({
  facts: [1, 2, 3].map(i => [`Преимущество ${i}`, 'Одно предложение о том, чем клиника отличается.']),
  steps: FULL_ABOUT.steps.map((_, i) => [`Этап ${i + 1}`, 'Что происходит на этом этапе визита.']),
});

const PRICE = BLANK ? blankPrice() : FULL_PRICE;
const SERVICES = BLANK ? blankServices() : FULL_SERVICES;
const ABOUT = BLANK ? blankAbout() : FULL_ABOUT;

const rub = n => (n ? n.toLocaleString('ru-RU') + ' ₽' : '— ₽');
const B = (full, blank) => (BLANK ? blank : full);

const LOGO = `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M4 3c0-1.1.9-2 2-2h6.2c.9 0 1.6.6 1.9 1.4L20 33.5 25.9 2.4c.3-.8 1-1.4 1.9-1.4H34c1.1 0 2 .9 2 2 0 .2 0 .4-.1.6l-8.4 34.6c-1 4.1-3.8 7.8-7.5 7.8s-6.5-3.7-7.5-7.8L4.1 3.6C4 3.4 4 3.2 4 3Z" fill="currentColor" style="color:var(--red)"/></svg>`;

const head = ({ title, desc, base, canonical, jsonld = [] }) => `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}/${canonical}">
<meta name="theme-color" content="#B02127" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141010" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}/${canonical}">
<meta property="og:locale" content="ru_RU">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 46'%3E%3Cpath fill='%23B02127' d='M4 3c0-1.1.9-2 2-2h6.2c.9 0 1.6.6 1.9 1.4L20 33.5 25.9 2.4c.3-.8 1-1.4 1.9-1.4H34c1.1 0 2 .9 2 2 0 .2 0 .4-.1.6l-8.4 34.6c-1 4.1-3.8 7.8-7.5 7.8s-6.5-3.7-7.5-7.8L4.1 3.6C4 3.4 4 3.2 4 3Z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@400;600;700&family=Golos+Text:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${base}assets/style.css">
${jsonld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>`;

const banner = BLANK ? `<div class="tpl-note">Шаблон сайта. Тексты, цены и фотографии заполняются вашими данными — структура и вёрстка уже готовы.</div>` : '';

const header = base => `
${banner}
<header>
  <div class="wrap bar">
    <a class="logo" href="${base}index.html">
      ${LOGO}
      <span class="logo-txt">Vita<span>Dental clinic</span></span>
    </a>
    <nav class="main">
      ${NAV.map(n => `<a href="${base}${n.href}">${n.title}</a>`).join('\n      ')}
    </nav>
    <a class="btn btn-primary" href="${base}kontakty.html#zapis">Записаться</a>
    <button class="burger" id="burger" aria-label="Меню" aria-expanded="false" aria-controls="mobnav"><span></span><span></span><span></span></button>
  </div>
  <nav class="mobnav" id="mobnav" hidden>
    ${NAV.map(n => `<a href="${base}${n.href}">${n.title}</a>`).join('\n    ')}
    <a class="btn btn-primary" href="${base}kontakty.html#zapis">Записаться на приём</a>
  </nav>
</header>`;

const crumbs = (base, items) => `
<div class="wrap"><nav class="crumbs" aria-label="Хлебные крошки">
  <a href="${base}index.html">Главная</a>${items.map(([t, h]) => h ? ` <span>/</span> <a href="${base}${h}">${t}</a>` : ` <span>/</span> <b>${t}</b>`).join('')}
</nav></div>`;

const dock = base => `
<div class="dock">
  <a class="btn btn-ghost" href="${base}preyskurant.html">Прайс-лист</a>
  <a class="btn btn-primary" href="${base}kontakty.html#zapis">Записаться</a>
</div>`;

const footer = base => `
<footer>
  <div class="wrap foot-grid">
    <div>
      <a class="logo" href="${base}index.html">${LOGO}<span class="logo-txt">Vita<span>Dental clinic</span></span></a>
      <p class="foot-note">Стоматология полного цикла: терапия, хирургия, имплантация, протезирование, ортодонтия и детский приём.</p>
    </div>
    <div>
      <b>Услуги</b>
      ${SERVICES.map(s => `<a href="${base}uslugi/${s.slug}.html">${s.title}</a>`).join('\n      ')}
    </div>
    <div>
      <b>Клиника</b>
      <a href="${base}preyskurant.html">Прайс-лист</a>
      <a href="${base}vrachi.html">Врачи</a>
      <a href="${base}o-klinike.html">О клинике</a>
      <a href="${base}kontakty.html">Контакты</a>
      <a href="${base}politika.html">Политика обработки данных</a>
    </div>
    <div>
      <b>Контакты</b>
      <a href="${CLINIC.phoneHref}">${CLINIC.phone}</a>
      <span>${CLINIC.address}</span>
      <span>${CLINIC.hours}</span>
    </div>
  </div>
  <div class="wrap foot-legal">
    <span>${CLINIC.legal} · Лицензия ${CLINIC.license}</span>
    <span>Информация на сайте не является публичной офертой</span>
  </div>
</footer>`;

const scripts = (base, extra = '') => `
<script src="${base}assets/app.js"></script>${extra}
</body>
</html>`;

// ——— форма записи ———
const form = () => `
<form class="card" id="rec" novalidate>
  <h3>Записаться на приём</h3>
  <label>Имя<input name="name" type="text" placeholder="Как к вам обращаться" required></label>
  <label>Телефон<input name="phone" type="tel" placeholder="${CLINIC.phone}" required></label>
  <label>Направление
    <select name="dir">
      <option>Не знаю, нужна консультация</option>
      ${SERVICES.map(s => `<option>${s.title}</option>`).join('\n      ')}
    </select>
  </label>
  <label>Комментарий<textarea name="comment" placeholder="Что беспокоит, удобное время"></textarea></label>
  <label class="agree"><input type="checkbox" name="agree" required> <span>Согласен на обработку персональных данных</span></label>
  <button class="btn btn-primary" type="submit">Отправить заявку</button>
  <span id="formMsg"></span>
</form>`;

// ——— главная ———
function pageIndex() {
  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'Dentist', name: CLINIC.name, url: SITE + '/',
    telephone: CLINIC.phone, address: { '@type': 'PostalAddress', streetAddress: CLINIC.address },
    openingHours: 'Mo-Sa 09:00-21:00',
    makesOffer: SERVICES.map(s => ({ '@type': 'Offer', name: s.title, priceCurrency: 'RUB', price: s.from })),
  }];
  return head({ title: `${CLINIC.name} — стоматология полного цикла`, desc: 'Стоматология Vita: терапия, хирургия и имплантация, протезирование, ортодонтия, детский приём. Прайс-лист из 105 позиций с ценами.', base: '', canonical: 'index.html', jsonld })
  + header('') + `
<main>
  <div class="hero">
    <svg class="mark" viewBox="0 0 40 46" aria-hidden="true"><path d="M4 3c0-1.1.9-2 2-2h6.2c.9 0 1.6.6 1.9 1.4L20 33.5 25.9 2.4c.3-.8 1-1.4 1.9-1.4H34c1.1 0 2 .9 2 2 0 .2 0 .4-.1.6l-8.4 34.6c-1 4.1-3.8 7.8-7.5 7.8s-6.5-3.7-7.5-7.8L4.1 3.6C4 3.4 4 3.2 4 3Z" fill="currentColor"/></svg>
    <div class="wrap">
      <p class="eyebrow">Стоматология полного цикла</p>
      <h1>${B('Стоимость известна <em>до того</em>, как вы сядете в кресло', 'Главный заголовок клиники <em>в две строки</em>')}</h1>
      <p class="lead">${B('Шесть направлений приёма: от пломбы до имплантации и элайнеров. Весь прайс — 105 позиций — открыт на сайте, с поиском по названию услуги.', 'Подзаголовок: чем занимается клиника и почему к вам стоит прийти. Два-три предложения.')}</p>
      <div class="cta">
        <a class="btn btn-primary" href="kontakty.html#zapis">Записаться на приём</a>
        <a class="btn btn-ghost" href="preyskurant.html">Смотреть прайс-лист</a>
      </div>
      <div class="facts">
        ${ABOUT.facts.map(([b, s]) => `<div class="fact"><b>${b}</b><span>${s}</span></div>`).join('\n        ')}
      </div>
    </div>
  </div>

  <section id="dirs">
    <div class="wrap">
      <div class="sec-head">
        <div><p class="eyebrow">Направления</p><h2>С чем к нам приходят</h2></div>
        <p>${B('У каждого направления отдельная страница: что делаем, как проходит лечение и сколько стоит.', 'Пояснение к разделу — одно предложение.')}</p>
      </div>
      <div class="dirs">
        ${SERVICES.map(s => `<a class="dir" href="uslugi/${s.slug}.html">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg>
          <h3>${s.title}</h3><p>${s.lead}</p>
          <span class="from">от ${rub(s.from)}</span>
        </a>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="tint">
    <div class="wrap record">
      <div>
        <p class="eyebrow">Приём</p>
        <h2>Как проходит первый визит</h2>
        <ol class="steps">
          ${ABOUT.steps.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('\n          ')}
        </ol>
        <p class="note" style="margin-top:18px">Полный прайс со всеми 105 позициями — на <a href="preyskurant.html">отдельной странице</a>, с поиском и разбивкой по разделам.</p>
      </div>
      ${form()}
    </div>
  </section>
</main>` + dock('') + footer('') + scripts('');
}

// ——— список услуг ———
function pageServices() {
  return head({ title: 'Услуги стоматологии Vita — направления приёма', desc: 'Направления клиники Vita: терапия, хирургия и имплантация, протезирование, ортодонтия, детская стоматология. Цены по каждому направлению.', base: '../', canonical: 'uslugi/index.html' })
  + header('../') + crumbs('../', [['Услуги', null]]) + `
<main>
  <section>
    <div class="wrap">
      <div class="sec-head">
        <div><p class="eyebrow">Услуги</p><h2>Шесть направлений приёма</h2></div>
        <p>Ведём случай целиком: если требуется несколько специалистов, они согласуют этапы между собой.</p>
      </div>
      <div class="dirs">
        ${SERVICES.map(s => `<a class="dir" href="${s.slug}.html">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg>
          <h3>${s.title}</h3><p>${s.lead}</p>
          <span class="from">от ${rub(s.from)}</span>
        </a>`).join('\n        ')}
      </div>
    </div>
  </section>
</main>` + dock('../') + footer('../') + scripts('../');
}

// ——— страница услуги ———
function pageService(s) {
  const cat = PRICE.find(c => c.id === s.priceId);
  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'MedicalProcedure', name: s.title,
      description: s.lead, url: `${SITE}/uslugi/${s.slug}.html`,
      provider: { '@type': 'Dentist', name: CLINIC.name },
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  return head({ title: `${s.seoTitle} — ${CLINIC.name}`, desc: s.seoDesc, base: '../', canonical: `uslugi/${s.slug}.html`, jsonld })
  + header('../') + crumbs('../', [['Услуги', 'uslugi/'], [s.title, null]]) + `
<main>
  <section class="article">
    <div class="wrap">
      <p class="eyebrow">${s.title}</p>
      <h1 class="page-h1">${s.h1}</h1>
      <p class="lead">${s.lead}</p>
      <div class="cta">
        <a class="btn btn-primary" href="../kontakty.html#zapis">Записаться</a>
        <a class="btn btn-ghost" href="../preyskurant.html#cat-${s.priceId}">Все цены раздела</a>
      </div>

      ${s.blocks.map(b => `<h2 class="h-block">${b.h}</h2>
      <div class="items">
        ${b.items.map(([t, d]) => `<div class="item"><b>${t}</b><span>${d}</span></div>`).join('\n        ')}
      </div>`).join('\n\n      ')}

      <h2 class="h-block">Цены раздела</h2>
      <div class="cat open-static">
        ${cat.groups.map(g => `<div class="grp">${g.title ? `<h4>${g.title}</h4>` : ''}
          ${g.items.map(it => `<div class="row"><span class="nm">${it[0]}</span><span class="dots"></span><span class="pr">${it[2] || rub(it[1])}</span></div>`).join('\n          ')}
          ${g.note ? `<p class="note">${g.note}</p>` : ''}
        </div>`).join('\n        ')}
      </div>

      <h2 class="h-block">Частые вопросы</h2>
      <div class="faq">
        ${s.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ')}
      </div>

      <div class="cta-band">
        <div><b>Не уверены, что именно нужно?</b><span>Консультация с осмотром — врач скажет объём работ и сумму по прайсу.</span></div>
        <a class="btn btn-primary" href="../kontakty.html#zapis">Записаться на консультацию</a>
      </div>
    </div>
  </section>
</main>` + dock('../') + footer('../') + scripts('../');
}

// ——— прайс ———
function pagePrices() {
  return head({ title: 'Прайс-лист стоматологии Vita — 105 услуг с ценами', desc: 'Полный прайс-лист клиники Vita: терапия, хирургия и имплантация, протезирование, ортодонтия, детская стоматология. 105 позиций с поиском по названию.', base: '', canonical: 'preyskurant.html' })
  + header('') + crumbs('', [['Прайс-лист', null]]) + `
<main>
  <section id="price">
    <div class="wrap">
      <div class="sec-head">
        <div><p class="eyebrow">Стоимость</p><h2>Прайс-лист</h2></div>
        <p>Цены в рублях. Актуальную стоимость по вашему случаю врач подтверждает на консультации.</p>
      </div>
      <div class="price-tools">
        <div class="tabs" role="tablist" id="tabs"></div>
        <div class="search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="q" type="search" placeholder="Найти услугу: имплант, кариес…" aria-label="Поиск по прайс-листу">
        </div>
      </div>
      <div id="priceBody"></div>
      <p class="price-foot">Прайс-лист носит справочный характер и не является публичной офертой. Окончательная стоимость зависит от клинической картины и объёма работ.</p>
    </div>
  </section>
</main>` + dock('') + footer('')
  + `\n<script>window.PRICE = ${JSON.stringify(PRICE)};</script>`
  + scripts('', '\n<script src="assets/price.js"></script>');
}

// ——— врачи ———
function pageDoctors() {
  const slots = [1, 2, 3, 4].map(i => `<div class="doc">
        <div class="ava" aria-hidden="true">${LOGO}</div>
        <b>Фамилия Имя Отчество</b>
        <span class="spec">Специальность</span>
        <span class="exp">Образование · стаж __ лет</span>
        <p>Короткое описание: что ведёт, чем занимается, какие случаи берёт.</p>
      </div>`).join('\n      ');
  return head({ title: 'Врачи стоматологии Vita', desc: 'Врачи клиники Vita: специальность, образование и стаж каждого специалиста.', base: '', canonical: 'vrachi.html' })
  + header('') + crumbs('', [['Врачи', null]]) + `
<main>
  <section>
    <div class="wrap">
      <div class="sec-head">
        <div><p class="eyebrow">Команда</p><h2>Врачи клиники</h2></div>
        <p>Сведения о специалистах публикуются по требованию Правил предоставления платных медицинских услуг.</p>
      </div>
      <div class="docs">
      ${slots}
      </div>
      <p class="note" style="margin-top:20px">${B('Данные врачей — заглушки макета. Заменяются на реальные фамилии, специальности, образование и стаж.', 'Пришлите фамилии, специальности, образование, стаж и фотографии врачей — расставлю по карточкам.')}</p>
    </div>
  </section>
</main>` + dock('') + footer('') + scripts('');
}

// ——— о клинике ———
function pageAbout() {
  return head({ title: 'О клинике Vita Dental clinic', desc: 'О стоматологии Vita: направления приёма, порядок работы с пациентом, лицензия и реквизиты.', base: '', canonical: 'o-klinike.html' })
  + header('') + crumbs('', [['О клинике', null]]) + `
<main>
  <section class="article">
    <div class="wrap">
      <p class="eyebrow">О клинике</p>
      <h1 class="page-h1">${B('Клиника, где цену называют до лечения', 'Заголовок страницы о клинике')}</h1>
      <p class="lead">${B('Vita — стоматология полного цикла. Терапия, хирургия и имплантация, протезирование, ортодонтия и детский приём ведутся в одном месте, поэтому сложный случай не приходится собирать по разным клиникам.', 'Рассказ о клинике: сколько лет работаете, что за оборудование, чем гордитесь. Три-четыре предложения.')}</p>

      <h2 class="h-block">Как мы работаем</h2>
      <div class="items">
        ${ABOUT.facts.map(([b, s]) => `<div class="item"><b>${b}</b><span>${s}</span></div>`).join('\n        ')}
      </div>

      <h2 class="h-block">Порядок приёма</h2>
      <ol class="steps">
        ${ABOUT.steps.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('\n        ')}
      </ol>

      <h2 class="h-block">Документы и реквизиты</h2>
      <div class="items">
        <div class="item"><b>Юридическое лицо</b><span>${CLINIC.legal}</span></div>
        <div class="item"><b>Лицензия на медицинскую деятельность</b><span>${CLINIC.license}</span></div>
        <div class="item"><b>Адрес</b><span>${CLINIC.address}</span></div>
        <div class="item"><b>Режим работы</b><span>${CLINIC.hours}. ${CLINIC.hoursNote}</span></div>
      </div>
      <p class="note" style="margin-top:16px">Реквизиты и номер лицензии — заглушки макета, заменяются на данные клиники.</p>
    </div>
  </section>
</main>` + dock('') + footer('') + scripts('');
}

// ——— контакты ———
function pageContacts() {
  return head({ title: 'Контакты стоматологии Vita — адрес и запись на приём', desc: 'Адрес, телефон и режим работы клиники Vita. Запись на приём через форму на сайте.', base: '', canonical: 'kontakty.html' })
  + header('') + crumbs('', [['Контакты', null]]) + `
<main>
  <section>
    <div class="wrap">
      <div class="sec-head">
        <div><p class="eyebrow">Контакты</p><h2>Как нас найти</h2></div>
        <p>${B('Данные ниже — заглушки макета: подставьте телефон, адрес и график клиники.', 'Пришлите телефон, адрес и график — подставлю.')}</p>
      </div>
      <div class="contacts">
        <div class="cc"><b>Телефон</b><p><a href="${CLINIC.phoneHref}">${CLINIC.phone}</a></p><small>Приём звонков с 9:00</small></div>
        <div class="cc"><b>Адрес</b><p>${CLINIC.address}</p><small>Первый этаж, отдельный вход</small></div>
        <div class="cc"><b>График</b><p>${CLINIC.hours}</p><small>${CLINIC.hoursNote}</small></div>
      </div>
      <div class="map-slot">Здесь встанет карта проезда — Яндекс.Карты с меткой клиники</div>
    </div>
  </section>
  <section class="tint" id="zapis">
    <div class="wrap record">
      <div>
        <p class="eyebrow">Запись</p>
        <h2>Оставьте номер — перезвоним</h2>
        <p class="note">Администратор перезвонит в рабочее время, подберёт врача и время приёма. Если беспокоит острая боль — напишите об этом в комментарии, найдём окно в тот же день.</p>
        <ol class="steps" style="margin-top:22px">
          ${ABOUT.steps.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('\n          ')}
        </ol>
      </div>
      ${form()}
    </div>
  </section>
</main>` + dock('') + footer('') + scripts('');
}

// ——— политика ———
function pagePrivacy() {
  return head({ title: 'Политика обработки персональных данных', desc: 'Политика обработки персональных данных сайта клиники Vita.', base: '', canonical: 'politika.html' })
  + header('') + crumbs('', [['Политика обработки данных', null]]) + `
<main>
  <section class="article narrow">
    <div class="wrap">
      <h1 class="page-h1">Политика обработки персональных данных</h1>
      <p class="note">Шаблон. Перед публикацией текст должен утвердить юрист клиники, а оператор — подать уведомление в Роскомнадзор.</p>

      <h2 class="h-block">1. Оператор</h2>
      <p>Оператором персональных данных является ${CLINIC.legal}, адрес: ${CLINIC.address}, лицензия на медицинскую деятельность ${CLINIC.license}.</p>

      <h2 class="h-block">2. Какие данные собираются</h2>
      <p>Через форму записи на приём собираются: имя, номер телефона, выбранное направление и комментарий, который пользователь заполняет добровольно. Иные данные сайт не запрашивает.</p>

      <h2 class="h-block">3. Цели обработки</h2>
      <p>Данные обрабатываются для связи с пользователем по поводу записи на приём, уточнения времени визита и ответа на обращение. Для иных целей, включая рассылки, данные не используются.</p>

      <h2 class="h-block">4. Правовое основание</h2>
      <p>Обработка ведётся на основании согласия пользователя, которое он даёт, отмечая соответствующий пункт перед отправкой формы, в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».</p>

      <h2 class="h-block">5. Хранение и защита</h2>
      <p>Данные хранятся на серверах, расположенных на территории Российской Федерации. Срок хранения — до достижения цели обработки либо до отзыва согласия. Доступ к данным имеют только сотрудники, которым он необходим для записи пациентов.</p>

      <h2 class="h-block">6. Передача третьим лицам</h2>
      <p>Персональные данные не передаются третьим лицам, за исключением случаев, прямо предусмотренных законодательством Российской Федерации.</p>

      <h2 class="h-block">7. Права пользователя</h2>
      <p>Пользователь вправе запросить сведения об обработке своих данных, потребовать их уточнения, блокирования или уничтожения, а также отозвать согласие. Для этого нужно направить обращение по адресу ${CLINIC.email} или по телефону ${CLINIC.phone}.</p>

      <h2 class="h-block">8. Файлы cookie</h2>
      <p>Сайт использует технические файлы cookie, необходимые для его работы, и сервис веб-аналитики для подсчёта посещаемости в обезличенном виде.</p>
    </div>
  </section>
</main>` + dock('') + footer('') + scripts('');
}

// ——— sitemap и robots ———
function sitemap() {
  const urls = ['index.html', 'uslugi/index.html', ...SERVICES.map(s => `uslugi/${s.slug}.html`),
    'preyskurant.html', 'vrachi.html', 'o-klinike.html', 'kontakty.html', 'politika.html'];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}
</urlset>
`;
}

// ——— запись файлов ———
mkdirSync(OUT + 'uslugi', { recursive: true });
if (BLANK) cpSync('assets', 'demo/assets', { recursive: true });
const out = {
  'index.html': pageIndex(),
  'uslugi/index.html': pageServices(),
  'preyskurant.html': pagePrices(),
  'vrachi.html': pageDoctors(),
  'o-klinike.html': pageAbout(),
  'kontakty.html': pageContacts(),
  'politika.html': pagePrivacy(),
  'sitemap.xml': sitemap(),
  'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
};
for (const s of SERVICES) out[`uslugi/${s.slug}.html`] = pageService(s);
for (const [path, data] of Object.entries(out)) writeFileSync(OUT + path, data, 'utf8');
console.log(`Собрано страниц: ${Object.keys(out).length}${BLANK ? ' (пустой каркас в demo/)' : ''}`);
