# Publicaciones de Ahumada Escobar

- Cree cada artículo público en la raíz como `publicacion-<slug>.html` y conserve una URL canónica propia en `https://aeabogadosa.com/`.
- Enlace la nueva URL sin `.html` en `publicaciones.html` y añádala una sola vez a `sitemap.xml`.
- Nunca añada `noindex` ni su equivalente `none` en metadatos o cabeceras HTTP de artículos públicos. Mantenga los borradores fuera del sitio público. No elimine la validación para publicar.
- Las exclusiones intencionales para administración, errores y el entorno de prueba quedan fuera de esta regla.
- Use fuentes primarias, fechas verificadas y enlaces a los servicios pertinentes. No atribuya el texto a un abogado ni diga que recibió revisión jurídica si no está confirmada.
- Ejecute `node scripts/check-publications.mjs` antes de subir cambios. Wrangler repite esta comprobación antes de desplegar con la configuración del repositorio.
