---
name: diseno-web
description: Criterio propio para diseñar, rediseñar o revisar las webs de este portfolio y las de clientes. Usar al escribir una spec o un brief visual, al decidir animaciones, al aplicar ideas de reels del agent-hub y al revisar una web antes de publicarla.
---

# Diseño web

Complementa a `frontend-design` (dirección visual general). Aquí está lo que hemos decidido para estas webs. Las reglas técnicas están en `AGENTS.md`.

## Norma principal
Pocas cosas y bien hechas: buenas prácticas, transiciones suaves y animaciones cuidadas, con un acabado al nivel de Apple (claridad, espacio, foto grande, tipografía precisa). Cada web defiende su propia marca y se distingue de las demás. No se acumulan efectos ni estilos: si la web ya funciona, se limpia y se afina, no se rediseña.

## 1. Antes de diseñar
- **Cliente:** qué vende, a quién y qué debe hacer el visitante. Los materiales, los datos y el vocabulario de su oficio dan la forma de la web.
- **Referencias:** mira `agent-hub/ideas/reels/`. De cada una apunta qué se toma (composición, ritmo, tiempo de una animación) y qué no (textos, fotos, marca, código). Combina varias; no calques una.
- **Patrones:** si hace falta un mecanismo concreto, hay ejemplos en `references/patrones-reels.md`. Es una consulta, no una lista de tareas.
- **Un gesto protagonista:** una sola idea memorable, que salga del oficio. Consulta el registro del final para no repetirla. Todo lo demás la acompaña.
- **Un objeto propio:** la marca se reconoce en algo suyo que se repite en toda la web, como la balda de Candil. Un color y ese objeto pesan más que cinco recursos.
- **El gesto sirve al producto:** la portada enseña lo que se vende y crea ambiente. Una animación larga de un objeto suelto, aunque sea bonita, retrasa lo importante. Por eso se retiró el libro que se abría en Candil. El producto se enseña entero, sin adornos de marca encima.
- **Prueba de intercambio:** cambia el nombre del cliente por el de otro sector. Si la web sigue funcionando igual, falta idea.

## 2. Ritmo de página
- El nivel de la portada se mantiene hasta el pie. Revisa la página entera, no solo la primera pantalla.
- Cada sección cambia algo importante respecto a la anterior: composición, escala o fondo.
- Una sección sin imagen, dato útil o interacción se elimina o se une a otra.
- El espacio vacío separa o destaca algo. Media pantalla vacía porque falta contenido es un hueco.
- Dos secciones seguidas pueden compartir fondo; tres seguidas ya se leen como un bloque.
- El titular de una escena con foto se ve en la misma pantalla que la foto. Más de 100svh los separa.
- La primera foto de un listado es la mejor, y las de más ancho van a las casas o productos más vistosos.
- Lo que el visitante quiere hacer está a mano también en móvil.

## 3. Movimiento
Antes de animar, nombra el propósito: respuesta a una acción, continuidad entre dos estados, cambio de estado o explicación. Si no hay ninguno, no se anima. Cuanto más se repite una acción, menos movimiento lleva.

| Caso | Valor |
|---|---|
| Pulsar un botón o tarjeta | `scale(.97)`, 160 ms |
| Menús y desplegables | 150–250 ms |
| Diálogos y paneles | 200–500 ms |
| Escena de portada | Más larga, una por página |
| Entrada y salida | `cubic-bezier(.23,1,.32,1)` |
| Movimiento dentro de pantalla | `cubic-bezier(.77,0,.175,1)` |

- Solo `transform` y `opacity`. Un `clip-path` puntual se justifica en la spec.
- Nunca `transition: all`, `ease-in` ni `scale(0)`.
- Hover con movimiento solo en `(hover: hover) and (pointer: fine)`. Nada importante depende del hover.
- Lo que se puede pulsar dos veces seguidas usa transiciones, no keyframes.
- Con movimiento reducido quedan fundidos, no desplazamientos.
- El contenido se ve sin JavaScript y sin esperar a una animación. No se secuestra el scroll.

### Escena 3D sin 3D en el navegador
Para una escena realista ligada al scroll: Blender (`pip install bpy==4.2.0`, Python 3.11) genera una imagen larga y la web la desplaza con `transform`. La luz va aparte, en una capa de degradado fija, y así los objetos entran y salen de ella. Conviene probar en pequeño antes del render final. Ejemplo: `scripts/render/candil/`.

Resumen propio a partir de [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT).

## 4. Señales de plantilla
Se quitan salvo que den información que el visitante necesita:
- Etiqueta pequeña encima de cada título, o la misma línea suelta debajo. Si el dato importa, va dentro del párrafo o a tamaño de texto; si no, se borra.
- Rótulos técnicos sin uso para el visitante: códigos, escalas, coordenadas, marcos de escáner.
- Contadores que animan un año u otra cifra que no es una cantidad.
- Numeración 01/02/03 en contenido que no es una secuencia.
- Letra mono fuera de código, cotas o instrumentos.
- Datos unidos con puntos medios, barras o rayas como adorno.
- Una palabra del titular en cursiva o en otro color.
- Tarjetas iguales en fila, con el mismo radio y la misma sombra.
- La misma entrada con fundido en todas las secciones.
- Fondo crema con serif y terracota, o casi negro con un acento chillón, si el cliente no lo pide.
- Portadas de libros, productos o escenas dibujados con vectores. Mejor foto real, obra de museo o un render creíble.
- La fila de texto a un lado y foto al otro, repetida sección tras sección.
- Verde oscuro con serif fina como atajo de «marca con tradición».
- Cifras grandes sin contexto, flechas en los enlaces y frases que valdrían para cualquier empresa.

Los kits de los reels (shadcn, Aceternity, Liquid Glass) piden React y Tailwind. Se estudian como referencia y no se instalan.

## 5. Los siete detalles
Revisión final, no punto de partida. No hacen falta los siete.
1. **Entre secciones:** el paso está pensado (fondo, solape o cambio de escala).
2. **Entre páginas:** lo pulsado continúa en la página siguiente.
3. **Parallax:** solo si da profundidad a una foto; leve.
4. **Scroll:** anima lo que explica o presenta, no cada bloque.
5. **Cursor:** añade algo en escritorio, y en móvil no se pierde nada.
6. **Fotos y vídeo:** la mejor imagen tiene un momento a gran tamaño. El vídeo va sin sonido, con póster y pausa.
7. **Microinteracciones:** todo lo pulsable responde al instante.

En formularios, reservas y pagos mandan la claridad y la velocidad.

## 6. Revisión
1. Añade la web a `tests/reviewed-sites.ts` y pasa la cadena de tests de `AGENTS.md`.
2. Hoja de contactos en escritorio y móvil, con la página entera.
3. Mira los recortes a 1440 y 390 px: que no corten lo importante, que no haya marcas o textos legibles y que el velo no apague la foto.
4. En móvil, cada gesto mueve un solo eje: una fila lateral lleva `overflow-y: hidden`, y la página baja aunque el dedo empiece encima. Las portadas con objeto llevan su propia imagen vertical.
5. En las escenas con scroll, mira también los puntos intermedios: ningún texto pisa el objeto ni otro texto, y nada tapa a la persona de la foto.
6. Los elementos fijos no tapan ni repiten lo que ya se ve en pantalla.
7. Comprueba contraste del texto sobre las fotos, foco visible y uso con teclado.
8. Pregunta final: ¿podría ser de otro cliente? ¿Qué se puede quitar?
9. Si un fallo se repite, conviértelo en test. Si es de criterio, corrige esta skill.

## 7. Gestos ya usados
| Web | Gesto |
|---|---|
| Índice | Carrusel 3D de pantallas |
| RUIDO | Nombre gigante que se encoge sobre la foto |
| Bar Caribe | Rótulo de neón |
| Inés Arranz | Frases que se recomponen con el scroll |
| Marès | Bajar por la página es pasar el día; la foto crece hasta la ficha |
| Simón Lera | Cuadro que gira y enseña el reverso |
| Lía Ferro | Cuerpo en líneas para elegir la zona |
| Los Almendros | Balón sobre el césped |
| Pinar Alto | Balón y pabellón |
| RAMAL | Nave 3D por instalaciones |
| Las Moreras | Pista en perspectiva |
| Candil | Balda de noche que pasa bajo la lámpara y un arco de luz naranja abre el catálogo |
