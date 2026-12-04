(() => {
  "use strict";
  const key = "ae.cookie-notice.v1";
  const dismissed = () => {
    try { return window.localStorage.getItem(key) === "dismissed"; }
    catch { return false; }
  };
  if (dismissed() || document.querySelector("[data-cookie-notice]")) return;

  const notice = document.createElement("aside");
  notice.className = "ae-cookie-notice";
  notice.dataset.cookieNotice = "";
  notice.setAttribute("aria-labelledby", "ae-cookie-notice-title");
  notice.innerHTML = '<h2 id="ae-cookie-notice-title">Privacidad y cookies</h2>' +
    '<p>Este sitio no usa cookies publicitarias. Cloudflare puede usar cookies de seguridad. El mapa de Google solo se carga cuando usted lo activa.</p>' +
    '<div class="ae-cookie-notice__actions"><a href="/privacidad-y-cookies">Política de privacidad y cookies</a><button type="button">Entendido</button></div>';

  notice.querySelector("button").addEventListener("click", () => {
    try { window.localStorage.setItem(key, "dismissed"); } catch { /* Cierra en esta página incluso si el navegador bloquea el almacenamiento. */ }
    notice.remove();
  });
  window.addEventListener("pageshow", () => { if (dismissed()) notice.remove(); });
  window.addEventListener("storage", (event) => { if (event.key === key && dismissed()) notice.remove(); });
  document.body.append(notice);
})();
