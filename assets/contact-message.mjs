const oneLine = value => String(value ?? '').replace(/[\r\n\t]+/g, ' ').trim();

export function buildConsultation(values) {
  if (values.autorizacion !== true) throw new Error('Autorice el contacto antes de preparar su mensaje.');
  const fields = [
    ['Nombre', values.nombre],
    ['Empresa', values.empresa],
    ['Correo', values.correo],
    ['Teléfono', values.telefono],
    ['Área de interés', values.area]
  ];
  if (fields.some(([, value]) => !oneLine(value))) throw new Error('Complete los datos de contacto y el área de interés.');
  for (const [name, limit] of [['nombre',120],['empresa',150],['correo',180],['telefono',40],['mensaje',1500]]) {
    if (String(values[name] ?? '').length > limit) throw new Error('La información supera la longitud permitida. Revise los campos.');
  }
  const lines = ['Hola, quisiera solicitar un Diagnóstico de Salud Jurídica para mi empresa.', '', ...fields.map(([label, value]) => `${label}: ${oneLine(value)}`)];
  const description = String(values.mensaje ?? '').trim();
  if (description) lines.push('', 'Necesidad general:', description);
  lines.push('', 'Autorizo a Ahumada Escobar Abogados y Asesores S.A.S. a tratar los datos que envío para atender mi consulta. Puedo ejercer mis derechos en recepcion@aeabogadosco.com.', 'Información del formulario: https://aeabogadosa.com/privacidad-y-cookies#contacto');
  return lines.join('\n');
}

export function buildWhatsAppDestination(base, confirmedNumber, message) {
  const url = new URL(base);
  if (url.origin !== 'https://wa.me' || url.username || url.password) throw new Error('El enlace de WhatsApp no es válido.');
  url.search = '';
  url.hash = '';
  const number = String(confirmedNumber ?? '').trim();
  if (number && !/^[1-9]\d{7,14}$/.test(number)) throw new Error('El número confirmado debe estar en formato internacional, solo con dígitos.');
  // Never assume that the office telephone is also the WhatsApp destination.
  if (number) url.pathname = '/' + number;
  const prefilled = /^\/[1-9]\d{7,14}$/.test(url.pathname);
  if (prefilled) url.searchParams.set('text', message);
  return { url: url.href, prefilled };
}
