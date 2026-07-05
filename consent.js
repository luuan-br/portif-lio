/* =============================================
   LGPD, GERENCIAMENTO DE CONSENTIMENTO DE COOKIES
   Compartilhado entre index.html e privacidade.html.
   O padrão (denied) é definido inline no <head>,
   antes do GTM carregar.
   ============================================= */

(function () {
  var KEY = 'lgpd-consent';

  var banner = document.getElementById('cookieBanner');
  var acceptBtn = document.getElementById('cookieAccept');
  var rejectBtn = document.getElementById('cookieReject');

  function grantConsent() {
    if (typeof gtag === 'function') {
      gtag('consent', 'update', {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted'
      });
    }
  }

  function choose(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    if (value === 'accepted') grantConsent();
    if (banner) banner.hidden = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'cookie_consent', consent_status: value });
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  if (!stored && banner) banner.hidden = false;

  if (acceptBtn) acceptBtn.addEventListener('click', function () { choose('accepted'); });
  if (rejectBtn) rejectBtn.addEventListener('click', function () { choose('rejected'); });

  // Link "Gerenciar cookies" no rodapé: reabre o banner para revogar/alterar a escolha
  document.querySelectorAll('[data-manage-cookies]').forEach(function (el) {
    el.addEventListener('click', function (ev) {
      ev.preventDefault();
      try { localStorage.removeItem(KEY); } catch (e) {}
      if (banner) banner.hidden = false;
    });
  });
})();
