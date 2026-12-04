/* =============================================
   ANALYTICS, camada de dados (dataLayer) para o GTM
   Compartilhado entre index.html e privacidade.html.
   Carregue DEPOIS do consent.js e ANTES do script.js.

   Eventos enviados (todos via dataLayer.push):
   - page_view           visualização de página (com UTMs e origem)
   - generate_lead       cliente em potencial: clique em WhatsApp ou e-mail
   - scroll_depth        25, 50, 75 e 100% da página
   Os demais (whatsapp_click, email_click, portfolio_click, etc.)
   ficam no script.js e usam o trackEvent definido aqui.

   O envio ao Google Analytics continua sob o Consent Mode v2:
   sem consentimento, o GTM não grava cookies de análise.
   ============================================= */

(function () {
  window.dataLayer = window.dataLayer || [];

  function trackEvent(eventName, params) {
    window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
  }
  window.trackEvent = trackEvent;

  // ── Contexto da página ─────────────────────────
  var path = location.pathname.replace(/index\.html$/, '') || '/';
  var pageType = /privacidade|privacy/.test(path) ? 'politica_privacidade' : 'home';

  // Parâmetros de campanha da URL (utm_*, gclid, fbclid)
  function campaignParams() {
    var out = {};
    try {
      var q = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']
        .forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    } catch (e) {}
    return out;
  }

  function consentStatus() {
    try { return localStorage.getItem('lgpd-consent') || 'pending'; } catch (e) { return 'unknown'; }
  }

  // ── page_view ──────────────────────────────────
  trackEvent('page_view', Object.assign({
    page_location: location.href,
    page_path: path,
    page_title: document.title,
    page_referrer: document.referrer || '',
    page_type: pageType,
    site_language: document.documentElement.lang || 'pt-BR',
    consent_status: consentStatus()
  }, campaignParams()));

  // ── generate_lead (cliente) ────────────────────
  // Chamado pelo script.js quando alguém clica para falar com o Luan.
  window.trackLead = function (channel, extra) {
    trackEvent('generate_lead', Object.assign({
      lead_channel: channel,          // 'whatsapp' | 'email'
      lead_type: 'orcamento',
      page_type: pageType,
      page_location: location.href
    }, campaignParams(), extra || {}));
  };

  // ── scroll_depth ───────────────────────────────
  var marks = [25, 50, 75, 100];
  var fired = {};
  var ticking = false;

  function checkScroll() {
    ticking = false;
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    var pct = Math.round((window.scrollY / scrollable) * 100);
    marks.forEach(function (m) {
      if (pct >= m && !fired[m]) {
        fired[m] = true;
        trackEvent('scroll_depth', { percent_scrolled: m, page_type: pageType });
      }
    });
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(checkScroll); }
  }, { passive: true });
})();
