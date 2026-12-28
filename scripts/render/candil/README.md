# Renders de Candil

Blender como módulo de Python 3.11: `pip install bpy==4.2.0 pillow numpy`.
Junto a los scripts hacen falta `YoungSerif.ttf` y `Lit.ttf` (Literata), y los cuadros originales en `../full/<slug>.jpg` (ver `CREDITS.md`). Crear también las carpetas `tex`, `out` y `bk`.

- `python books.py -- front <slug,slug> 32 1`: libro de frente. `spine` lo gira hacia el lomo.
- `python lomos.py -- d 40 1`: fila de lomos. `m` es la versión móvil.
- `python hero.py -- d 0,0.5,1 14 1`: fotogramas de la apertura, de 0 a 1. `m` es la versión vertical.
- `python post.py <carpeta>` y `python frames.py d` los convierten a WebP.
