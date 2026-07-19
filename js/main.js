/* Gosen SDA Church — shared scripts (i18n · calendar · forms) */

/* ── Form endpoint ─────────────────────────────────────────────
   Paste your form service endpoint here (e.g. Formspree/Getform)
   Example: const FORM_ENDPOINT = "https://formspree.io/f/xxxxxxx";
   Leave empty to show the "contact the church office" message.   */
const FORM_ENDPOINT = "";

const FORM_MSGS = {
  pending: {
    en: "Mèsi! Thank you — your request has been noted. Online submission is being set up; in the meantime, please speak with the church clerk on Sabbath or visit us at 535 McIntosh Ave, Orange Park, FL.",
    fr: "Mèsi ! Merci — votre demande a été notée. L'envoi en ligne est en cours de configuration ; en attendant, parlez au secrétaire d'église un jour de sabbat ou rendez-nous visite au 535 McIntosh Ave, Orange Park, FL.",
    ht: "Mèsi! Nou anrejistre demann ou an. N ap fin konfigire soumisyon sou entènèt la; antretan, tanpri pale ak sekretè legliz la yon jou Saba oswa vin wè nou nan 535 McIntosh Ave, Orange Park, FL."
  },
  ok: {
    en: "Mèsi! Thank you — your request was sent. A ministry leader will follow up with you soon.",
    fr: "Mèsi ! Merci — votre demande a été envoyée. Un responsable vous contactera bientôt.",
    ht: "Mèsi! Demann ou an voye. Yon lidè ministè ap kontakte ou byento."
  },
  err: {
    en: "Something went wrong sending your request. Please try again, or speak with the church clerk on Sabbath.",
    fr: "Une erreur s'est produite lors de l'envoi. Veuillez réessayer ou parler au secrétaire d'église un jour de sabbat.",
    ht: "Gen yon erè ki fèt pandan nou t ap voye demann ou an. Tanpri eseye ankò, oswa pale ak sekretè legliz la yon jou Saba."
  }
};

function currentLang() { return localStorage.getItem('gosen-lang') || 'en'; }

function applyLang(lang) {
  const dict = (window.GOSEN_I18N && window.GOSEN_I18N[lang]) || {};
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = dict[el.dataset.i18n];
    if (v !== undefined) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const v = dict[el.dataset.i18nPh];
    if (v !== undefined) el.placeholder = v;
  });
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  localStorage.setItem('gosen-lang', lang);
  document.dispatchEvent(new CustomEvent('gosen:lang', { detail: lang }));
}

document.addEventListener('DOMContentLoaded', () => {

  /* Language switcher */
  document.querySelectorAll('.lang-btn').forEach(btn =>
    btn.addEventListener('click', (e) => { e.preventDefault(); applyLang(btn.dataset.lang); }));
  applyLang(currentLang());

  /* Mobile nav */
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  const close  = document.querySelector('.nav-close');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.add('open'));
    if (close) close.addEventListener('click', () => links.classList.remove('open'));
    links.querySelectorAll('a[href]').forEach(a => {
      if (a.getAttribute('href') !== '#') a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  /* Reveal on scroll */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      a.style.maxHeight = open ? a.scrollHeight + 'px' : 0;
      q.setAttribute('aria-expanded', open);
    });
  });

  /* Forms */
  document.querySelectorAll('form[data-church-form]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      const lang = currentLang();
      const show = (key) => { if (status) { status.textContent = FORM_MSGS[key][lang]; status.style.display = 'block'; } };
      if (!FORM_ENDPOINT) { show('pending'); form.reset(); return; }
      try {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) });
        if (res.ok) { show('ok'); form.reset(); } else { show('err'); }
      } catch { show('err'); }
    });
  });

  /* ── Calendar (calendar.html) ── */
  const calCells = document.getElementById('cal-cells');
  if (calCells) {
    const MONTHS = {
      en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
      fr: ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],
      ht: ['janvye','fevriye','mas','avril','me','jen','jiyè','out','septanm','oktòb','novanm','desanm']
    };
    const DOWS = {
      en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
      fr: ['dim','lun','mar','mer','jeu','ven','sam'],
      ht: ['dim','len','mad','mèk','jed','van','sam']
    };
    const EV = {
      en: ['Sabbath School 9:30', 'Worship 11:00'],
      fr: ['École du sabbat 9 h 30', 'Culte 11 h 00'],
      ht: ['Lekòl Saba 9:30', 'Adorasyon 11:00']
    };
    const titleEl = document.getElementById('cal-title');
    const dowEl = document.getElementById('cal-days');
    let view = new Date(); view.setDate(1);

    function render() {
      const lang = currentLang();
      const y = view.getFullYear(), m = view.getMonth();
      titleEl.textContent = `${MONTHS[lang][m]} ${y}`;
      dowEl.innerHTML = DOWS[lang].map(d => `<div class="cal-dow">${d}</div>`).join('');
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const today = new Date();
      let html = '';
      for (let i = 0; i < first; i++) html += '<div class="cal-cell empty"></div>';
      for (let d = 1; d <= days; d++) {
        const date = new Date(y, m, d);
        const isSat = date.getDay() === 6;
        const isToday = date.toDateString() === today.toDateString();
        html += `<div class="cal-cell${isSat ? ' sabbath' : ''}${isToday ? ' today' : ''}">
          <span class="cal-num">${d}</span>
          ${isSat ? `<span class="cal-ev">${EV[lang][0]}</span><span class="cal-ev">${EV[lang][1]}</span>` : ''}
        </div>`;
      }
      calCells.innerHTML = html;
    }
    document.getElementById('cal-prev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); render(); });
    document.getElementById('cal-next').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); render(); });
    document.addEventListener('gosen:lang', render);
    render();
  }
});
