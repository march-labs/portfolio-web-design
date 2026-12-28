export interface CoverSpec { paper:string; ink:string; accent:string; design:number; lines:string[] }
export interface Book {
 slug:string; title:string; author:string; year:number
 genre:'novela'|'poesia'|'misterio'|'aventura'|'ensayo'
 moods:('lluvia'|'tiron'|'regalo')[]
 price:number; pages:number; binding:'tapa dura'|'bolsillo'; stock:number
 synopsis:string; opening?:string; note?:string; cover:CoverSpec
}
type Entry=[string,string,number,Book['genre'],Book['moods'],number,number,string,string,string?]
const entries:Entry[]=[
 ['La Regenta','Leopoldo Alas «Clarín»',1884,'novela',['lluvia'],1950,896,'782e39 ffe4ac dc8065','En Vetusta hasta el balcón de Ana Ozores tiene espectadores. Dos hombres se disputan su atención mientras ella busca un rincón donde pensar a solas.','La heroica ciudad dormía la siesta.'],
 ['Fortunata|y Jacinta','Benito Pérez Galdós',1887,'novela',['regalo'],2450,1056,'e8b386 46223a a13740','Dos mujeres recorren el mismo Madrid por puertas distintas. Un hijo y las promesas de Juanito Santa Cruz acaban por cruzar sus caminos.'],
 ['Los pazos|de Ulloa','Emilia Pardo Bazán',1886,'novela',['tiron','lluvia'],1490,336,'29483e f4db9d 94af84','Un capellán llega a un caserón gallego donde manda el administrador. En la cocina, entre perros de caza, descubre quién paga el precio de ese orden.'],
 ['Peñas arriba','José María de Pereda',1895,'novela',['lluvia','regalo'],1850,512,'eac978 193e40 59887b','Marcelo sube al valle de su tío con el equipaje justo para una visita. La nieve se cierra sobre los caminos y cambia sus planes.'],
 ['Don Quijote|de la Mancha','Miguel de Cervantes',1605,'aventura',['regalo'],2800,1216,'234c69 f6e6be ee9455','Un hidalgo ensilla su caballo para corregir las injusticias del mundo. A su lado, Sancho aprende a discutir hasta con lo que ven sus ojos.','En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor.'],
 ['Rimas y|leyendas','Gustavo Adolfo Bécquer',1871,'poesia',['regalo','lluvia'],1290,352,'b5c8db 262844 88445c','Las golondrinas vuelven al balcón y una campana suena en la noche de difuntos. Del verso más íntimo pasamos al miedo que corre de boca en boca.'],
 ['Niebla','Miguel de Unamuno',1914,'novela',['tiron'],1150,224,'97b8ac 162f36 ece6c8','Augusto sale de casa sin saber hacia dónde caminar. Cuando decide tomar las riendas de su vida, tropieza con el hombre que la escribe.'],
 ['Campos de|Castilla','Antonio Machado',1912,'poesia',['lluvia'],1090,192,'e7a356 4b2430 f9dc98','Una curva del Duero basta para detener el paseo. Entre chopos y tierras de labor, Machado deja que el paisaje nos cuente a quién echa de menos.'],
 ['Romancero|gitano','Federico García Lorca',1928,'poesia',['regalo','tiron'],1400,144,'253451 f3d9b4 e15e49','La luna entra en una fragua y un niño le pide que se marche. Dieciocho romances donde el metal y el verde suenan a presagio.','La luna vino a la fragua\ncon su polisón de nardos.'],
 ['Frankenstein','Mary Shelley',1818,'misterio',['lluvia','tiron'],1650,288,'b3bd70 202e2c f4dfaa','Víctor consigue dar vida a un cuerpo y huye de la habitación. Su criatura tendrá que aprender sola las palabras con las que pedirle cuentas.','Te alegrará saber que ninguna desgracia ha acompañado el inicio de una empresa que mirabas con tan malos ojos.'],
 ['Drácula','Bram Stoker',1897,'misterio',['tiron'],1990,544,'301e35 f8d9ae d44839','Jonathan Harker encuentra cerradas todas las puertas de su castillo salvo una. Diarios, telegramas y cartas siguen la pista del conde hasta Londres.','Salí de Múnich a las ocho y treinta y cinco de la tarde del primero de mayo y llegué a Viena a primera hora de la mañana siguiente.'],
 ['Orgullo|y prejuicio','Jane Austen',1813,'novela',['regalo'],1790,432,'e6b8b4 522b3c a24752','En el primer baile Darcy se niega a bailar con Elizabeth. Harán falta varias visitas y una carta muy larga para deshacer aquella primera impresión.','Es una verdad universalmente admitida que un soltero con una gran fortuna ha de necesitar esposa.'],
 ['Jane Eyre','Charlotte Brontë',1847,'novela',['lluvia'],1890,624,'493d60 f9d89c c28489','Jane acepta un puesto de institutriz en Thornfield. Por la noche una carcajada al otro lado del pasillo desmiente la calma de la casa.','Aquel día era imposible salir a pasear.'],
 ['Cumbres|borrascosas','Emily Brontë',1847,'novela',['lluvia'],1590,384,'97acba 212942 eee1c4','Un huésped oye unos dedos en el cristal en plena tormenta. La historia de Catherine y Heathcliff lleva años golpeando esa ventana.','1801. Acabo de volver de visitar a mi casero, el único vecino que va a darme quehacer.'],
 ['Moby Dick','Herman Melville',1851,'aventura',['regalo','lluvia'],2290,768,'19526a f4dfb2 83baba','Ismael se embarca para quitarse de encima la melancolía. A bordo del Pequod descubre que su capitán solo sabe navegar detrás de una ballena.','Llamadme Ismael.'],
 ['Alicia en el país|de las maravillas','Lewis Carroll',1865,'aventura',['regalo','tiron'],1550,208,'ec8d69 352545 f9e3af','Un conejo consulta el reloj y Alicia se precipita tras él. Al fondo de la madriguera hasta su propia estatura es una sorpresa.','Alicia empezaba a cansarse de estar sentada junto a su hermana en la orilla sin tener nada que hacer.'],
 ['Mujercitas','Louisa May Alcott',1868,'novela',['regalo'],1890,560,'913e40 f6dcaa d89276','Las cuatro hermanas March preparan una Navidad con un dólar cada una. En el desván, Jo ya está escribiendo un papel para cada hermana.','La Navidad sin regalos no será Navidad, refunfuñó Jo, tumbada en la alfombra.'],
 ['Crimen|y castigo','Fiódor Dostoyevski',1866,'misterio',['tiron'],2190,704,'dc573c 231f27 f5d59b','Un estudiante cuenta los pasos que separan su cuarto de la casa de una prestamista. Después del crimen cada encuentro en la escalera se vuelve un interrogatorio.','A primeros de julio, en una tarde de calor sofocante, un joven salió de la buhardilla que alquilaba en el callejón S.'],
 ['Madame|Bovary','Gustave Flaubert',1857,'novela',['lluvia'],1450,368,'bcc697 383329 944658','Emma guarda el recuerdo de un baile como si fuera una promesa. En provincias intenta comprar a crédito la vida que imaginó aquella noche.','Estábamos en la sala de estudio cuando entró el director, seguido de un alumno nuevo vestido de paisano y de un bedel que traía un gran pupitre.'],
 ['El conde de|Montecristo','Alexandre Dumas',1844,'aventura',['tiron'],2650,1280,'26393d f2cb80 bd6842','Una denuncia anónima lleva a Edmond Dantès a una prisión en mitad del mar. Al otro lado del muro alguien cava un túnel en dirección equivocada.','El 24 de febrero de 1815, el vigía de Nuestra Señora de la Guarda anunció la llegada del tres palos Faraón, procedente de Esmirna, Trieste y Nápoles.'],
 ['Veinte mil leguas|de viaje submarino','Julio Verne',1870,'aventura',['regalo'],1990,496,'72b9b8 14394a f9cd74','Una expedición sale a cazar un monstruo marino y acaba viviendo dentro de él. Desde el salón del Nautilus vemos pasar bosques sumergidos.','El año 1866 estuvo marcado por un suceso extraño, un fenómeno inexplicado e inexplicable que nadie habrá olvidado.'],
 ['La metamorfosis','Franz Kafka',1915,'misterio',['tiron'],990,112,'efba58 2b2323 bb4b32','Gregorio despierta con un caparazón y lo primero que le preocupa es perder el tren. A la puerta del dormitorio ya está llamando su jefe.','Una mañana, al despertar de sueños intranquilos, Gregorio Samsa se encontró en su cama convertido en un insecto monstruoso.'],
 ['Una habitación|propia','Virginia Woolf',1929,'ensayo',['regalo','tiron'],1390,176,'704059 f7dca3 cd8171','Woolf hace las cuentas de lo que cuesta escribir una novela. Entran en el cálculo una cerradura, una renta y el derecho a pisar el césped.','Pero, diréis, te hemos pedido que hables de las mujeres y la novela. ¿Qué tiene eso que ver con una habitación propia?'],
 ['La isla|del tesoro','Robert Louis Stevenson',1883,'aventura',['tiron'],1490,304,'ecd69e 1a4847 c55534','Un marinero deja un cofre en la posada de Jim. Dentro hay un mapa que todos a bordo de la Hispaniola querrían guardar en su bolsillo.','El señor Trelawney, el doctor Livesey y los demás caballeros me han pedido que escriba todos los pormenores de la isla del tesoro.']
]
// Inés's own words stand in where there is no opening passage to quote.
const notes:Record<number,string>={
 1:'Empiézalo sin miedo a las páginas. A las cincuenta ya conoces a todo el barrio.',
 2:'Fíjate en la cocina. Todo lo que importa en esa casa se decide junto al fuego.',
 3:'Lo abro cuando desde Santander ya no se ven las montañas. En cuanto Marcelo entra en la cocina de su tío, me parece oír la leña.',
 5:'Las rimas, de día. El monte de las Ánimas, de noche y con alguien en casa.',
 7:'Abre por «A un olmo seco». Si te quedas un rato callado, llévatelo.'
}
export const books:Book[]=entries.map(([name,author,year,genre,moods,price,pages,colors,synopsis,opening],design)=>{
 const title=name.replace('|',' ')
 const slug=title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll(' ','-')
 const [paper,ink,accent]=colors.split(' ').map(c=>'#'+c)
 return {title,slug,author,year,genre,moods,price,pages,synopsis,opening,note:notes[design],stock:design===16?0:5,binding:price>=1500?'tapa dura':'bolsillo',cover:{paper,ink,accent,design,lines:name.split('|')}}
})
export const bookBySlug=(slug:string)=>books.find(b=>b.slug===slug)
export const euros=(n:number)=>(n/100).toFixed(2).replace('.',',')+' €'
