# Metal.Lab — web corporativa

Sitio corporativo estático, responsive e instalable como PWA para Metal.Lab. No necesita proceso de compilación ni dependencias.

## Vista local

Desde la raíz del proyecto:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`. Es importante servir el proyecto por HTTP para probar el service worker y la instalación PWA; abrir `index.html` directamente permite revisar el contenido, pero no esas funciones.

## Estructura

- `index.html`: página corporativa de una sola página.
- `aviso-legal.html` y `privacidad.html`: información legal y de privacidad.
- `assets/css/styles.css`: estilos y diseño responsive.
- `assets/js/main.js`: vídeo, navegación, animaciones y aviso PWA.
- `assets/img/`: logotipo e imagen social.
- `assets/icons/`: iconos PWA provisionales basados en el logotipo facilitado.
- `assets/video/`: introducciones originales para escritorio y móvil.
- `manifest.webmanifest` y `service-worker.js`: instalación y consulta básica sin conexión.

## Añadir trabajos reales

La sección `#trabajos` está incluida en `index.html` con el atributo `hidden`. Cuando existan imágenes reales:

1. Añadirlas optimizadas en `assets/img/trabajos/`.
2. Incorporar tarjetas `.journal-card` dentro de `.journal-grid` con imagen, referencia y descripción confirmadas.
3. Eliminar el atributo `hidden` de la sección.
4. Añadir las imágenes al precache solo si son ligeras y necesarias sin conexión.

No presentar fotografías genéricas como trabajos reales.

## Despliegue

Preparado para GitHub Pages con dominio `www.metallab.es`, `CNAME` y `.nojekyll`. Antes de publicar:

- Sustituir los iconos provisionales por el isotipo oficial si se facilita.
- Incrementar `CACHE_VERSION` en `service-worker.js` cuando se desplieguen cambios.
- Comprobar que HTTPS y DNS están correctamente configurados en GitHub Pages.

El manual de identidad está excluido mediante `.gitignore` y no debe publicarse.
