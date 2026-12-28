# Candil, librería de barrio en Santander

## Cliente ficticio
Librería pequeña con butacas y lámparas en el centro de Santander. La lleva Inés Cobo, que recomienda en persona. La web debe hacer dos cosas: que apetezca ir y que se pueda **comprar o reservar** un libro en menos de un minuto. Es una maqueta: sin backend, todo en `localStorage`.

## Idea
Fuera llueve y dentro hay luz. Un solo gesto: **la estantería**. Pulsas un lomo, el libro sale, gira, enseña la portada y se convierte en su ficha. Todo lo demás es sobrio.

**Sería un fracaso:** que parezca una plantilla de tienda, que el gesto estorbe para comprar o que caiga en crema, serif y terracota.

## Identidad
- **Colores:** `--botella:#1D3A31` (paredes, zonas nocturnas), `--salvia:#E6ECE4` (fondo claro), `--tinta:#14211C` (texto), `--lampara:#F3C977` (luz y acción sobre verde), `--granate:#6E2833` (acción sobre claro), `--madera:#7A4E2F` (solo estantería).
- **Tipos (Fontsource):** Literata variable, letra pensada para leer libros, en titulares y lectura. Hanken Grotesk variable en interfaz y precios. Sin mono.
- **Luz:** un degradado radial cálido desde una lámpara, estático. Sin grano, velas ni pergamino.
- **Voz:** cercana y concreta, como una librera. Sin exclamaciones.

## Páginas (`/candil/…`)
1. **Inicio**
   - Titular «Fuera llueve. Quédate a leer.» sobre una balda de 14 lomos a gran tamaño, con luz de lámpara. En móvil la balda se desliza y asoman 5 o 6.
   - Libro abierto en la propia balda: portada, autor, precio, «Comprar», «Reservar» y «Ver el libro». Se cierra con Esc o pulsando fuera.
   - Recomendación de Inés: un libro grande con su porqué en dos frases.
   - Tres entradas por momento: «Para una tarde de lluvia», «Para leer de un tirón», «Para regalar». Cada una con foto o portadas y enlace al catálogo filtrado.
   - La tienda: foto de la lámpara y las butacas, dirección, horario y «Cómo llegar».
   - Próximo encuentro del club.
2. **Catálogo:** 24 libros en rejilla de portadas. Buscador por título o autor; filtros por género, momento y precio; orden. Estado en la URL. Vacío con salida clara.
3. **Libro** (`libro/[slug]/`): portada grande con volumen, título, autor, precio, disponibilidad en tienda, «Comprar» y «Reservar en tienda». Debajo: sinopsis propia, primeras líneas compuestas como página de libro, datos (páginas, encuadernación, editorial ficticia) y tres parecidos.
4. **Reserva:** diálogo desde la ficha o la balda. Nombre, teléfono y día de recogida (próximos 5 días abiertos). Confirmación con código y dirección. Se guarda 7 días.
5. **Cesta:** cantidades, envoltorio de regalo gratis, envío a casa (3,90 €, gratis desde 30 €) o recogida, datos y confirmación. Avisa de que es una demostración y no pide datos de tarjeta.
6. **La librería:** Inés, el espacio, horario y cómo se recomiendan los libros.
7. **Club de lectura:** próximas tres sesiones con su libro y apuntarse (simulado).

Pie: dirección, teléfono, horario, y vuelta al catálogo del portfolio.

## Libros
Clásicos de autores fallecidos antes de 1947, así que las obras están en dominio público. Portadas **diseñadas por nosotros** en SVG: composiciones planas, como papel recortado, de 2 o 3 colores, con un motivo reconocible de cada obra. Deben parecer de colecciones distintas: varía la retícula, el color y la letra. Nada de caras.

La Regenta, Fortunata y Jacinta, Los pazos de Ulloa, Peñas arriba, Don Quijote de la Mancha, Rimas y leyendas, Niebla, Campos de Castilla, Romancero gitano, Frankenstein, Drácula, Orgullo y prejuicio, Jane Eyre, Cumbres borrascosas, Moby Dick, Alicia en el país de las maravillas, Mujercitas, Crimen y castigo, Madame Bovary, El conde de Montecristo, Veinte mil leguas de viaje submarino, La metamorfosis, Una habitación propia, La isla del tesoro.

Primeras líneas: de 1 a 3 frases. En obras españolas, el texto original solo si se conoce con exactitud. En extranjeras, traducción propia. Si hay duda, se omite el bloque.

## Movimiento
- Lomo: al pasar el cursor sube 10 px. Al pulsar sale y gira en unos 600 ms; interrumpible.
- De la balda o la rejilla a la ficha, la portada crece hasta su sitio (View Transitions).
- Añadir a la cesta: el botón confirma y el contador cambia. Nada vuela por la pantalla.
- Movimiento reducido: el libro aparece ya abierto con un fundido.

## Fotos (Unsplash)
Lámpara y butacas (tienda), escaparate de noche (librería), ventana con lluvia (momento), libro envuelto (regalo), lectura en sofá verde (club), manos con libro (lectura). Sin nombres de otros comercios legibles.

## Enfoques considerados
- **Balda en CSS 3D** (elegido): ligera, accesible y nítida.
- **Balda en WebGL:** más realista, pero pesa y complica teclado y texto.
- **Solo fotos de la tienda:** más fácil, sin nada propio que recordar.

## Límites
Reglas de `AGENTS.md` y skill `diseno-web`. Los lomos y portadas son enlaces o botones reales, usables con teclado. Compra y reserva funcionan en móvil con una mano. Sin JavaScript se ven el catálogo y las fichas.
