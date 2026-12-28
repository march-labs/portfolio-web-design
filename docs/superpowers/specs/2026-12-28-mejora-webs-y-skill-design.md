# Mejora de las webs y skill `diseno-web`

## Intención
Que un cliente potencial vea nivel de web cara y contrate. El dueño guarda ideas de reels en `agent-hub/ideas/reels/` y quiere llevar sus webs a ese nivel. El criterio que salga del trabajo queda en una skill reutilizable.

## Diagnóstico (28-12-2026)
- Las portadas tienen un protagonista propio, pero las webs comparten adornos de plantilla: etiqueta pequeña sobre cada título, mono como decoración, numeración 01/02/03 y puntos medios.
- El nivel cae tras la portada: secciones planas y huecos vacíos.
- Falta respuesta al pulsar. El índice y Bar Caribe no tienen transición entre páginas.

## Objetivos
1. Skill `.claude/skills/diseno-web/SKILL.md`, más tests para lo medible.
2. Marès v3 como piloto.
3. Skill corregida con lo aprendido en el piloto.
4. Después, con un plan propio cada tanda: índice y resto de webs, de más floja a mejor.

**No objetivos:** otros ejemplos en este plan, textos comerciales del negocio, analítica.
**Sería un fracaso:** que las webs se parezcan más entre sí, que vayan más lentas o que el movimiento esconda contenido.

## Enfoques
- **Kits de los reels (shadcn, Aceternity, Liquid Glass).** Rápidos, pero exigen React y Tailwind, chocan con `AGENTS.md` y homogeneizan. Descartado.
- **Pulir las 11 a la vez.** Se nota antes, pero repite el mismo arreglo en todas. Descartado.
- **Skill, piloto y tandas.** Más lento al principio; cada web sale con criterio probado. **Elegido por el dueño.**

## Skill `diseno-web`
Complementa a `frontend-design`, no la copia. Menos de 200 líneas. Secciones:
1. **Punto de partida:** referencias del hub (qué tomar de cada una y qué no copiar), oficio del cliente y un único gesto protagonista.
2. **Ritmo de página:** cada sección cambia de composición, escala o fondo respecto a la anterior. Una sección sin imagen, dato útil o interacción se elimina o se une a otra.
3. **Movimiento:** cada animación tiene un propósito (respuesta, continuidad, estado, explicación). Pulsación a 0.97 en 160 ms; interfaz por debajo de 300 ms; entradas con `cubic-bezier(.23,1,.32,1)`; nunca `ease-in`, `scale(0)` ni `transition: all`; hover solo con puntero fino; movimiento reducido con fundidos.
4. **Señales de plantilla:** lista de adornos que se quitan salvo que aporten información.
5. **Los 7 detalles** del reel como revisión final, con cuándo no aplicarlos.
6. **Registro de gestos usados** por web, para no repetirlos.
7. **Revisión:** tests, hoja de contactos en escritorio y móvil, y pregunta final «¿podría ser de otro cliente?».

Las reglas de movimiento se resumen con palabras propias y citan `emilkowalski/skills` (MIT). No se instala ese paquete.

## Marès v3: «Casas elegidas por su luz»
Marès ya tiene un gesto propio, el recorrido de la luz de la ficha. La portada lo convierte en hilo: **bajar por la página es pasar el día**, de la mañana al anochecer.

**Se conserva:** Geist, fotos, carrusel del hero, índice con foto al cursor, plano vivo, recorrido de luz, filtros, hipoteca y valorador.
**Se quita:** `kicker` sobre títulos, numeración de secciones, mono fuera de cotas de plano y del reloj solar, y puntos medios decorativos.

Colores: mañana `--cal:#EEEAE3`, tarde `--mares:#DCC7A1`, noche `--badia:#0E2A38`. Texto `--carbon:#1A1A18` sobre los dos primeros y `--cal` sobre el último.

**Portada**
1. Hero actual a sangre. Titular «Casas elegidas por su luz», con velo oscuro que asegure contraste con cualquier foto. En móvil no tapa la ficha.
2. **El día:** tres escenas con composición distinta, cada una con nombre, una frase, precio y enlace a la ficha.
   - Mañana, Ático del Molinar: foto a sangre por la izquierda en 8 de 12 columnas, texto a la derecha.
   - Mediodía, Mirador de Bendinat: foto a todo el ancho que se abre con `clip-path` al entrar.
   - Tarde, Finca del Olivar: dos fotos a distinta escala y altura, solapadas.
   El fondo pasa de un color a otro fundiendo capas fijas por `opacity`.
3. **Índice** sobre fondo noche, con filas grandes y foto al cursor. Título «Todas las casas».
4. **Cómo vendemos:** foto vertical y tres pasos en texto, sin números.
5. **¿Cuánto vale tu casa?:** selector de barrio en la propia portada que abre `vender/?barrio=<id>` con el barrio ya elegido. Vuelve a la luz de la mañana, como un nuevo día.

**Paso de tarjeta a ficha:** la foto pulsada (tarjeta, escena o fila con miniatura) crece hasta ser la foto principal; al volver, regresa a su sitio. Con movimiento reducido o sin soporte, cambio directo.

**Ficha:** foto principal a sangre arriba, después nombre, precio y datos clave en una línea. Barra fija con precio y «Pedir visita» que lleva al formulario y desaparece cuando este es visible.

**Vender:** al elegir barrio, la foto cambia a una casa de ese barrio con un fundido. Con `?barrio=` válido llega ya elegido; un valor desconocido se ignora.

**Límites:** solo `transform`, `opacity` y el `clip-path` del mediodía (excepción puntual a `AGENTS.md`, porque no mueve el layout). Sin dependencias nuevas. El contenido se ve sin JavaScript.

## A criterio de quien construye
Medidas exactas, cortes responsive y nombres de clases.

## Pendiente de referencias
El dueño va a subir capturas y GIF al hub. A petición suya, Marès se programó sin esperarlas; se aplican después.
