/* =============================================
   PORTFOLIO SCRIPT
   ============================================= */

// ── Analytics (GTM dataLayer) ──────────────────
// trackEvent(), trackLead(), page_view e scroll_depth vêm do analytics.js

// ── WhatsApp ───────────────────────────────────
// Número no formato DDI+DDD+número, só dígitos.
// Enquanto vazio, os CTAs usam e-mail e o botão flutuante fica oculto.
const WHATSAPP_NUMBER  = '5511973549511';
const IS_EN = document.documentElement.lang.toLowerCase().startsWith('en');
const WHATSAPP_MESSAGE = IS_EN
  ? 'Hello, Luan! I saw your portfolio (luuan.dev.br) and would like a quote.'
  : 'Olá, Luan! Vi seu portfólio (luuan.dev.br) e gostaria de um orçamento.';

document.querySelectorAll('[data-whatsapp]').forEach(el => {
  if (WHATSAPP_NUMBER) {
    el.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    el.target = '_blank';
    el.rel = 'noopener';
    el.hidden = false;
  }
});

// ── Reveal on scroll ───────────────────────────
const revealEls = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.06, rootMargin: '0px 0px -6% 0px' }
);
revealEls.forEach(el => revealObserver.observe(el));

// ── Analytics: visualização de seções ──────────
const viewedSections = new Set();
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        if (id && !viewedSections.has(id)) {
          viewedSections.add(id);
          trackEvent('section_view', { section_id: id });
        }
      }
    });
  },
  { threshold: 0.3 }
);
document.querySelectorAll('section[id], header[id]').forEach(s => sectionObserver.observe(s));

// ── Analytics: cliques de conversão ────────────

// WhatsApp (botão flutuante, contato e CTAs)
document.querySelectorAll('[data-whatsapp]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section');
    const location_ = el.classList.contains('whatsapp-float')
      ? 'botao_flutuante'
      : (section ? section.id : 'geral');
    trackEvent('whatsapp_click', { link_location: location_ });
    trackLead('whatsapp', { link_location: location_, cta_text: el.textContent.trim() });
  });
});

// E-mail
document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section');
    const location_ = section ? section.id : 'geral';
    trackEvent('email_click', { link_location: location_ });
    trackLead('email', { link_location: location_, cta_text: el.textContent.trim() });
  });
});

// CTAs que levam ao contato (pedido de orçamento)
document.querySelectorAll('a[href="#contato"]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section, header, nav');
    trackEvent('cta_orcamento_click', {
      cta_text: el.textContent.trim(),
      link_location: section ? (section.id || section.className.split(' ')[0]) : 'geral',
    });
  });
});

// Links externos dos projetos em destaque (site ou app na Google Play)
document.querySelectorAll('a.work-link').forEach(link => {
  link.addEventListener('click', () => {
    const item = link.closest('.work-item');
    const title = item ? item.querySelector('.work-item__title') : null;
    trackEvent('portfolio_click', {
      client_name: link.dataset.project || (title ? title.textContent.trim() : ''),
      project_title: title ? title.textContent.trim() : '',
      project_type: link.dataset.projectType || 'site',
      link_url: link.href,
    });
  });
});

// Redes sociais / perfis
document.querySelectorAll('a[href*="linkedin.com"], a[href*="github.com"]').forEach(el => {
  el.addEventListener('click', () => {
    trackEvent('social_click', {
      network: el.href.indexOf('linkedin') !== -1 ? 'linkedin' : 'github',
    });
  });
});

// FAQ (qual pergunta foi aberta)
document.querySelectorAll('.faq__item').forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      const q = item.querySelector('summary');
      trackEvent('faq_open', { question: q ? q.textContent.trim() : '' });
    }
  });
});

// ── Filtro de projetos ("Mais do portfólio") ───
const filterBtns = document.querySelectorAll('.filter-btn');
const moreCards = document.querySelectorAll('.more-card[data-cat]');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    moreCards.forEach(card => {
      card.hidden = !(filter === 'todos' || card.dataset.cat === filter);
    });
    trackEvent('project_filter', { filter_name: filter });
  });
});

// ── Troca de idioma (PT/EN) ────────────────────
document.querySelectorAll('.lang-toggle__opt:not(.is-active)').forEach(el => {
  el.addEventListener('click', () => {
    trackEvent('language_switch', {
      from_language: document.documentElement.lang,
      to_language: el.getAttribute('hreflang'),
    });
  });
});
