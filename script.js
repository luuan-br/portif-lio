/* =============================================
   PORTFOLIO SCRIPT
   ============================================= */

// ── Analytics: eventos via GTM dataLayer ───────
function trackEvent(eventName, params) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
}

// ── WhatsApp ───────────────────────────────────
// Preencha com seu número no formato DDI+DDD+número, só dígitos.
// Ex.: '5511999998888'. Enquanto vazio, os CTAs usam e-mail e o
// botão flutuante fica oculto.
const WHATSAPP_NUMBER  = '5511973549511';
const WHATSAPP_MESSAGE = 'Olá, Luan! Vi seu portfólio (luuan.dev.br) e gostaria de um orçamento.';

document.querySelectorAll('[data-whatsapp]').forEach(el => {
  if (WHATSAPP_NUMBER) {
    el.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    el.target = '_blank';
    el.rel = 'noopener';
    el.hidden = false;
    const wrapper = el.closest('.contact__item--whatsapp');
    if (wrapper) wrapper.hidden = false;
  }
});

// ── Nav scroll effect ──────────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ── Mobile nav toggle ──────────────────────────
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
  const spans = navToggle.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

// Close menu on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
    navToggle.querySelectorAll('span').forEach(s => {
      s.style.transform = '';
      s.style.opacity = '';
    });
  });
});

// ── Intersection Observer — reveal animation ──
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach(el => observer.observe(el));

// ── Project filter ─────────────────────────────
const filterBtns   = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    trackEvent('project_filter', { filter_name: filter });
    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);

      // Re-trigger animation
      if (match) {
        card.classList.remove('visible');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => card.classList.add('visible'));
        });
      }
    });
  });
});

// ── Smooth active nav link highlight ──────────
const sections = document.querySelectorAll('section[id]');
const navAnchorLinks = document.querySelectorAll('.nav__links a[href^="#"]');

const viewedSections = new Set();

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        if (!viewedSections.has(id)) {
          viewedSections.add(id);
          trackEvent('section_view', { section_id: id });
        }
        navAnchorLinks.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--text-primary)'
            : '';
        });
      }
    });
  },
  { threshold: 0.4 }
);
sections.forEach(s => sectionObserver.observe(s));

// ── Typing effect on code card ─────────────────
(function typingEffect() {
  const cursor = document.querySelector('.cursor');
  if (!cursor) return;
  // cursor blink is handled by CSS animation, nothing extra needed
})();

// ── Stat counter animation ─────────────────────
function animateCounter(el, target, suffix = '') {
  const duration = 1200;
  const start    = performance.now();
  const update   = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// ── Analytics: cliques de conversão ────────────

// WhatsApp (botão flutuante, seção de contato e CTAs)
document.querySelectorAll('[data-whatsapp]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section');
    trackEvent('whatsapp_click', {
      link_location: el.classList.contains('whatsapp-float')
        ? 'botao_flutuante'
        : (section ? section.id : 'geral'),
    });
  });
});

// E-mail
document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section');
    trackEvent('email_click', { link_location: section ? section.id : 'geral' });
  });
});

// CTAs que levam ao contato (pedido de orçamento)
document.querySelectorAll('a[href="#contato"]').forEach(el => {
  el.addEventListener('click', () => {
    const section = el.closest('section');
    trackEvent('cta_orcamento_click', {
      cta_text: el.textContent.trim(),
      link_location: section ? section.id : 'nav',
    });
  });
});

// Cards de clientes/projetos (links externos)
document.querySelectorAll('a.client-card').forEach(card => {
  card.addEventListener('click', () => {
    const title = card.querySelector('h4');
    trackEvent('portfolio_click', {
      client_name: title ? title.textContent.trim() : '',
      link_url: card.href,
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

const statsWrapper = document.querySelector('.hero__stats');
if (statsWrapper) {
  const statNumbers = statsWrapper.querySelectorAll('.stat__number');
  const targets = [10, 60, 6];
  const suffixes = ['+', '+', ''];

  const statsObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        statNumbers.forEach((el, i) => animateCounter(el, targets[i], suffixes[i]));
        statsObserver.disconnect();
      }
    },
    { threshold: 0.8 }
  );
  statsObserver.observe(statsWrapper);
}
