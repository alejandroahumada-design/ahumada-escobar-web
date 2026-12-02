(() => {
  'use strict';
  const status = document.querySelector('#editorial-status');
  const help = document.querySelector('#editorial-help');
  fetch('/admin/config.json', {cache:'no-store'})
    .then(response => { if (!response.ok) throw new Error('config'); return response.json(); })
    .then(settings => {
      if (settings.enabled !== true) return;
      if (!settings.cms?.backend?.repo || !settings.cms?.backend?.base_url) throw new Error('config');
      status.textContent = 'Cargando el acceso de los socios…';
      window.CMS_MANUAL_INIT = true;
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.js';
      script.onload = () => {
        try {
          window.CMS.init({config:settings.cms});
          document.querySelector('#editorial-gate').hidden = true;
        } catch {
          status.textContent = 'No se pudo abrir el editor.';
          help.textContent = 'Intente de nuevo más tarde o contacte con el administrador de la web.';
        }
      };
      script.onerror = () => {
        status.textContent = 'No se pudo cargar el acceso editorial.';
        help.textContent = 'Compruebe su conexión e intente de nuevo.';
      };
      document.head.append(script);
    })
    .catch(() => {
      status.textContent = 'El acceso editorial no está disponible en este momento.';
      help.textContent = 'Contacte con el administrador de la web para habilitar las cuentas de los socios.';
    });
})();
