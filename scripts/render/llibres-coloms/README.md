# Portadas de Llibres Coloms

Trabaja desde esta carpeta con Playwright y Chromium instalados. Guarda las obras originales en `full/{slug}.jpg`. Instala aquí las familias Fontsource de la tabla `F` de `c.html` en un `node_modules` local, ya que el servidor solo sirve esta carpeta. Son fuentes de las portadas y no forman parte de la web.

`covers.json` contiene título, autor, composición, fuente, colores y posición de la imagen. Ejecuta `node c.cjs` para revisar la hoja `c.png` o `node c.cjs full` para exportar PNG individuales en `out/`. El servidor temporal usa el puerto 5098. Las versiones WebP de 800 y 400 píxeles ya están publicadas.
