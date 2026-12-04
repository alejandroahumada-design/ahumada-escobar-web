import { buildConsultation, buildWhatsAppDestination } from './contact-message.mjs';

const form = document.querySelector('#contact-form');
if (form) {
  const status = document.querySelector('#form-status');
  const review = document.querySelector('#whatsapp-review');
  const preview = document.querySelector('#message-preview');
  const openChat = document.querySelector('#open-whatsapp');
  const copy = document.querySelector('#copy-message');
  const instructions = document.querySelector('#whatsapp-instructions');
  const copyStatus = document.querySelector('#copy-status');
  const submit = form.querySelector('[type=submit]');
  const requestedArea = new URLSearchParams(location.search).get('area');
  const legacyAreas = {
    'derecho-laboral-corporativo': 'derecho-laboral-y-seguridad-social',
    'contratacion-y-alianzas': 'derecho-comercial-y-empresarial',
    'auditorias-preventivas': 'asesoria-juridica-integral-y-empresarial'
  };
  const area = legacyAreas[requestedArea] || requestedArea;
  if ([...form.elements.area.options].some(option => option.value === area)) form.elements.area.value = area;
  let preparedMessage = '';
  const record = event => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event });
  };
  submit.disabled = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      preparedMessage = buildConsultation({
        nombre: form.elements.nombre.value,
        empresa: form.elements.empresa.value,
        correo: form.elements.correo.value,
        telefono: form.elements.telefono.value,
        area: form.elements.area.selectedOptions[0].dataset.fullTitle || form.elements.area.selectedOptions[0].textContent,
        mensaje: form.elements.mensaje.value,
        autorizacion: form.elements.autorizacion.checked
      });
      const destination = buildWhatsAppDestination(form.dataset.whatsappUrl, form.dataset.whatsappNumber, preparedMessage);
      preview.textContent = preparedMessage;
      openChat.href = destination.url;
      instructions.textContent = destination.prefilled
        ? 'Abra WhatsApp con este mensaje y envíelo desde el chat cuando esté listo.'
        : 'Copie el mensaje y abra el chat de la firma para pegarlo y enviarlo.';
      copyStatus.textContent = '';
      status.textContent = 'Mensaje preparado. Revíselo antes de continuar a WhatsApp. Todavía no se ha enviado.';
      review.hidden = false;
      record('ae_whatsapp_prepare');
      review.focus({ preventScroll: true });
      const top = review.getBoundingClientRect().top + window.scrollY;
      const header = document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
      window.scrollTo({ top: Math.max(0, top - header - 20), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } catch (error) {
      preparedMessage = '';
      review.hidden = true;
      status.textContent = error.message || 'Revise sus datos. También puede contactar con la firma usando el enlace de WhatsApp.';
    }
  });

  function invalidatePreview() {
    if (!preparedMessage) return;
    preparedMessage = '';
    review.hidden = true;
    preview.textContent = '';
    openChat.href = form.dataset.whatsappUrl;
    copyStatus.textContent = '';
    status.textContent = '';
  }
  form.addEventListener('input', invalidatePreview);
  form.addEventListener('change', invalidatePreview);
  form.addEventListener('reset', invalidatePreview);

  copy.addEventListener('click', async () => {
    if (!preparedMessage) return;
    const message = preparedMessage;
    try {
      await navigator.clipboard.writeText(message);
      if (preparedMessage !== message) return;
      copyStatus.textContent = 'Mensaje copiado. Abra WhatsApp y péguelo en el chat de la firma para enviarlo.';
      record('ae_whatsapp_copy');
    } catch {
      if (preparedMessage !== message) return;
      copyStatus.textContent = 'No se pudo copiar automáticamente. Seleccione y copie el texto del mensaje; después abra WhatsApp.';
    }
  });
}

const mapButton = document.querySelector('[data-load-map]');
if (mapButton) {
  mapButton.addEventListener('click', () => {
    const url = new URL(mapButton.dataset.loadMap);
    if (url.origin !== 'https://maps.google.com' || url.pathname !== '/maps') return;
    const frame = document.createElement('iframe');
    frame.title = 'Mapa de ubicación de Ahumada Escobar en Villavicencio';
    frame.width = '800';
    frame.height = '460';
    frame.referrerPolicy = 'no-referrer';
    frame.allowFullscreen = true;
    frame.src = url.href;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'map-disconnect';
    close.textContent = 'Cerrar mapa';
    const placeholder = mapButton.parentElement;
    const map = placeholder.parentElement;
    map.replaceChildren(close, frame);
    close.addEventListener('click', () => {
      map.replaceChildren(placeholder);
      mapButton.focus();
    });
    close.focus();
  });
}
