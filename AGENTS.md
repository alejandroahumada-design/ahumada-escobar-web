# Publicaciones de Ahumada Escobar

- Cree cada artículo público en la raíz como `publicacion-<slug>.html` y conserve una URL canónica propia en `https://aeabogadosa.com/`.
- Enlace la nueva URL sin `.html` en `publicaciones.html` y añádala una sola vez a `sitemap.xml`.
- No incluya `noindex` ni `none` en artículos públicos. Si llegan por error en una etiqueta meta robots, Googlebot o Bingbot, Wrangler los quita automáticamente de la copia que se publica, sin bloquear el artículo solo por esa etiqueta. Mantenga los borradores fuera del sitio público; no use `noindex` como sustituto de un borrador privado.
- Las exclusiones intencionales para administración, errores y el entorno de prueba quedan fuera de esta regla.
- Use fuentes primarias, fechas verificadas y enlaces a los servicios pertinentes. No atribuya el texto a un abogado ni diga que recibió revisión jurídica si no está confirmada.
- Ejecute `node scripts/check-publications.mjs` antes de subir cambios. Para corregir los archivos locales, puede usar `node scripts/check-publications.mjs --normalize`. Wrangler usa ese modo en cada despliegue. Las cabeceras HTTP que bloquean rutas públicas y los errores de URL, listado o sitemap siguen impidiendo el despliegue hasta que se corrijan.

- Conserve las referencias a `cookie-notice.css` y `cookie-notice.js` al crear páginas públicas. El aviso es informativo y no debe activar el mapa, rastreadores ni servicios externos.
