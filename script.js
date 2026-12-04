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
    const to = (el.getAttribute('hreflang') || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
    // Lembra a escolha: a detecção automática de idioma não age mais nas próximas visitas
    try { localStorage.setItem('lang-pref', to); } catch (e) {}
    trackEvent('language_switch', {
      from_language: document.documentElement.lang,
      to_language: el.getAttribute('hreflang'),
    });
  });
});

// ── Navegação por agentes de IA (WebMCP, experimental) ──
// Em navegadores com `navigator.modelContext` (WebMCP), expõe ações do site como ferramentas
// que um agente pode chamar direto, sem precisar "adivinhar" a interface. Nos demais, não faz nada.
(function registerAgentTools() {
  const mc = navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;

  const reply = (obj) => ({ content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] });
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg || WHATSAPP_MESSAGE)}`;
  const track = (name) => trackEvent('agent_tool_call', { tool_name: name });

  const tools = [
    {
      name: 'list_services',
      description: IS_EN
        ? 'List the services offered by Luan Silva (websites, e-commerce, apps, web systems, integrations, maintenance).'
        : 'Lista os serviços oferecidos por Luan Silva (sites, e-commerce, apps, sistemas web, integrações, manutenção).',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        track('list_services');
        return reply([...document.querySelectorAll('.service-row')].map((r) => ({
          service: txt(r.querySelector('h3')), description: txt(r.querySelector('p')),
        })));
      },
    },
    {
      name: 'list_projects',
      description: IS_EN
        ? 'List portfolio projects. scope "featured" returns the 3 highlighted projects; "all" also returns the other projects.'
        : 'Lista os projetos do portfólio. scope "featured" retorna os 3 destaques; "all" inclui também os demais projetos.',
      inputSchema: { type: 'object', properties: { scope: { type: 'string', enum: ['featured', 'all'] } } },
      execute: async (input) => {
        track('list_projects');
        const featured = [...document.querySelectorAll('.work-item')].map((i) => ({
          title: txt(i.querySelector('.work-item__title')), category: txt(i.querySelector('.work-item__cat')),
          description: txt(i.querySelector('.work-item__blurb')), url: (i.querySelector('.work-link') || {}).href || null,
        }));
        if (input && input.scope === 'featured') return reply(featured);
        const others = [...document.querySelectorAll('.more-card')].map((c) => ({
          title: txt(c.querySelector('.more-card__title')), category: txt(c.querySelector('.more-card__cat')),
          description: txt(c.querySelector('.more-card__desc')),
        }));
        return reply({ featured, others });
      },
    },
    {
      name: 'get_quote_links',
      description: IS_EN
        ? 'Get the WhatsApp and email links to request a free, no-obligation quote. Optionally pass a short project description to prefill the message.'
        : 'Retorna os links de WhatsApp e e-mail para pedir um orçamento gratuito e sem compromisso. Opcionalmente recebe uma breve descrição do projeto para pré-preencher a mensagem.',
      inputSchema: { type: 'object', properties: { project_description: { type: 'string' } } },
      execute: async (input) => {
        track('get_quote_links');
        const d = input && input.project_description ? input.project_description.trim() : '';
        const msg = d ? `${WHATSAPP_MESSAGE} ${IS_EN ? 'Project: ' : 'Projeto: '}${d}` : WHATSAPP_MESSAGE;
        return reply({
          whatsapp: waUrl(msg),
          email: 'mailto:luuan.br@live.com?subject=' + encodeURIComponent(IS_EN ? 'Project quote request' : 'Orçamento de projeto') + (d ? '&body=' + encodeURIComponent(d) : ''),
          linkedin: 'https://www.linkedin.com/in/luuan-br/',
          response_time: IS_EN ? 'Within 24 business hours' : 'Em até 24 horas úteis',
        });
      },
    },
    {
      name: 'go_to_section',
      description: IS_EN
        ? 'Scroll the page to a section: trabalhos (featured work), servicos (services), sobre (about), habilidades (skills), experiencia (experience), clientes (clients), faq, contato (contact).'
        : 'Rola a página até uma seção: trabalhos, servicos, sobre, habilidades, experiencia, clientes, faq, contato.',
      inputSchema: { type: 'object', properties: { section_id: { type: 'string', enum: ['trabalhos', 'servicos', 'sobre', 'habilidades', 'experiencia', 'clientes', 'faq', 'contato'] } }, required: ['section_id'] },
      execute: async (input) => {
        track('go_to_section');
        const el = input && document.getElementById(input.section_id);
        if (!el) return reply('Section not found');
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return reply('OK');
      },
    },
    {
      name: 'switch_language',
      description: IS_EN ? 'Switch the site language between Portuguese (pt) and English (en).' : 'Troca o idioma do site entre português (pt) e inglês (en).',
      inputSchema: { type: 'object', properties: { language: { type: 'string', enum: ['pt', 'en'] } }, required: ['language'] },
      execute: async (input) => {
        track('switch_language');
        const link = document.querySelector(`.lang-toggle__opt[hreflang^="${input && input.language === 'pt' ? 'pt' : 'en'}"]`);
        if (!link || link.classList.contains('is-active')) return reply('Already in this language');
        link.click();
        return reply('Switching language');
      },
    },
  ];

  tools.forEach((tool) => { try { mc.registerTool(tool); } catch (e) { /* ferramenta já registrada ou API diferente */ } });
})();
