# Renders de Candil

Blender como módulo de Python 3.11: `pip install bpy==4.2.0 pillow numpy`.
Junto a los scripts hacen falta `YoungSerif.ttf`, los cuadros originales en `../full/<slug>.jpg` (ver `CREDITS.md`) y las carpetas `tex` y `bk3`.

- `python cover.py`: hoja con las 24 portadas y sus lomos. Los ajustes por libro están en `over.json`.
- `python shelf.py -- front 32 1 <slug,slug>`: libro de frente. `spine` lo gira hacia el lomo.
- `python shelf.py -- shelf 40 1.2`: balda completa. Escribe también `spots.json`, que va a `src/examples/candil/data/shelf.json`.
- `python shelf.py -- pila 48 1 d`: pila de libros. `m` es la versión móvil.
- `python post.py <carpeta>`: convierte los libros a WebP.
