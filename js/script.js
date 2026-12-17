(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Menu mobile */
  const toggle = $('.nav-toggle'), nav = $('#menu');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

  /* Onglets Web / Vidéo / Visuels */
  const tabs = $$('[role="tab"]');
  const showTab = (name, focus = false) => {
    tabs.forEach(t => {
      const on = t.id === 'tab-' + name;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
    $$('.nav a[data-tab]').forEach(a => a.classList.toggle('active', a.dataset.tab === name));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => showTab(t.id.replace('tab-', '')));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!k) return;
      const next = tabs[(i + k + tabs.length) % tabs.length];
      showTab(next.id.replace('tab-', ''), true);
    });
  });

  /* Liens du menu : activent l'onglet correspondant */
  $$('.nav a').forEach(a => a.addEventListener('click', () => {
    if (a.dataset.tab) showTab(a.dataset.tab);
    setMenu(false);
  }));

  /* Lien actif selon la section visible (hors onglets) */
  const links = { accueil: $('.nav a[href="#accueil"]'), contact: $('.nav a[href="#contact"]') };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      if (id === 'accueil' || id === 'contact') {
        $$('.nav a').forEach(a => a.classList.remove('active'));
        links[id].classList.add('active');
      } else if (id === 'travaux') {
        $$('.nav a').forEach(a => a.classList.remove('active'));
        const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true');
        const a = $(`.nav a[data-tab="${sel.id.replace('tab-', '')}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['accueil', 'travaux', 'contact'].forEach(id => io.observe($('#' + id)));

  /* Fenêtre d'aperçu : images et vidéos */
  const box = $('#lightbox'), body = $('.lb-body', box);
  const open = html => { body.replaceChildren(html); box.showModal(); };
  const el = (tag, props) => Object.assign(document.createElement(tag), props);

  $$('.zoom').forEach(b => b.addEventListener('click', () =>
    open(el('img', { src: b.dataset.img, alt: b.dataset.alt }))));

  $$('.vthumb').forEach(b => b.addEventListener('click', () => {
    const src = b.dataset.src;
    if (src) {
      open(el('video', { src, controls: true, autoplay: true, playsInline: true }));

      
      video.addEventListener('error', () => {
      console.error('Erreur vidéo, code :', video.error && video.error.code, '| fichier :', src);
    });
    } else {
      open(el('p', { textContent: `La vidéo « ${b.dataset.title} » sera ajoutée ici. Dans index.html, renseignez l’attribut data-src avec le chemin de votre fichier .mp4.` }));
    }
  }));

  $('.close', box).addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => body.replaceChildren());

  $('#year').textContent = new Date().getFullYear();
})();
