# Candil v2

Sustituye el diseño de `2026-12-28-candil-design.md`. Se conservan los 24 títulos, la lógica de cesta, reserva y catálogo, y los datos de la tienda. Todo lo visual se rehace.

## Por qué
La v1 parecía hecha por una IA: verde oscuro con serif, dibujos vectoriales planos, texto a un lado y foto al otro en cada sección, y una balda que en móvil se arrastraba en todas direcciones.

## Marca
Candil es una librería de Santander que **edita su propia colección**. Cada libro lleva un cuadro de museo y media encuadernación en tela amarilla. El nombre lo explica todo: un candil es una luz, y un libro abierto también.

- **Amarillo candil `#FFC72E`:** el color de la casa, a pantalla completa y en cada lomo.
- **Tinta `#1B140C`**, **blanco `#FFFFFF`** y un tono sacado de cada cuadro para su ficha.
- **Young Serif** en marca, titulares y títulos. **Familjen Grotesk** en todo lo demás. Literata solo en la página de lectura.
- **Imagen:** libros en 3D renderizados con Blender, con tela y papel creíbles, cuadros reales de museos con su autoría, y dos fotos de la tienda. Nada dibujado con vectores.

## El gesto
**Abre un libro y se enciende.** La portada empieza casi a oscuras con un libro cerrado. Al bajar, el libro se abre, las hojas pasan y su luz descubre que toda la sala es amarilla. La página sigue en ese amarillo.

## Qué se toma de los reels
| Reel | Aquí |
|---|---|
| Arco de luz entre secciones | La luz del libro convierte la portada oscura en la página amarilla |
| Objeto técnico propio en el del electricista | El libro de la casa, no una ilustración genérica |
| Mosaico que se acerca | Los 24 cuadros, hasta que uno llena la pantalla |
| Cortina entre páginas | La página nueva sube y la vieja se aleja |
| Pestaña que sigue al activo | Filtros del catálogo |

No se toman sus textos, marcas, fotos ni código.

## Inicio
1. **Portada**, tramo fijo de unas tres pantallas, con la secuencia ligada al scroll.
2. **La colección**, sobre amarillo: los libros en fila, el del centro más grande, con su título, precio y botones debajo.
3. **Los cuadros:** mosaico que se acerca hasta «Una tarde de verano», el cuadro de *Orgullo y prejuicio*, y la recomendación de Inés.
4. **Cómo están hechos:** la fila de lomos amarillos a gran tamaño y tres datos de la encuadernación.
5. **La tienda:** foto a sangre, dirección y horario.
6. **Club** y pie amarillo con el nombre a todo el ancho.

## Otras páginas
- **Catálogo**, sobre blanco: libros grandes, buscador y pestañas por momento.
- **Ficha:** escenario con el tono del cuadro, libro que se gira entre portada y lomo, compra y reserva a la vista. Debajo, el cuadro a sangre con autor y museo, las primeras líneas y tres libros más.
- **Cesta, reserva, librería y club:** claras y rápidas, con la misma voz.

## Móvil primero
- Un solo eje por gesto: la página baja; la fila de libros solo va de lado.
- Secuencia vertical propia, no un recorte de la de escritorio.
- Nada se solapa a 320, 390, 768, 1024 y 1440 px, tampoco a mitad de animación.
- Botones de 48 px y compra al alcance del pulgar.
- Con movimiento reducido o sin JavaScript: libro ya abierto, sin tramo fijo.

## Enfoques considerados
- **Secuencia renderizada** (elegida): realismo de estudio, funciona en cualquier móvil. Pesa más, así que se carga por partes.
- **3D en vivo:** permite girar el libro libremente, pero no llega a ese realismo y castiga los móviles modestos.
- **Vídeo:** más ligero, pero el scroll no lo controla con fluidez en iOS.
