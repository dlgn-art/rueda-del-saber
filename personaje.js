// ¿Quién soy?: cada persona tiene un personaje que solo ven los demás y lo saca haciendo preguntas de sí o no.
// Con un solo móvil se juega con la pantalla en la frente (s.lo=1); en una sala, cada móvil enseña los personajes ajenos (s.lo=0).
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,{store}=window.RUEDA;
// Una línea por personaje: nombre|pista para quien no lo conozca. En la partida viaja solo su número.
const LIS=[`Felipe VI|Rey de España desde 2014
Letizia Ortiz|Reina consorte y antes periodista
Princesa Leonor|Hija mayor de Felipe VI y heredera
Juan Carlos I|Rey de España hasta 2014
Froilán|Nieto mayor de Juan Carlos I
Pedro Sánchez|Político del PSOE, llegó a presidente del Gobierno en 2018
Alberto Núñez Feijóo|Político gallego del PP
Isabel Díaz Ayuso|Política del PP, llegó a presidenta de Madrid en 2019
Santiago Abascal|Político, líder de Vox
Yolanda Díaz|Política gallega, ministra de Trabajo con Pedro Sánchez
Pablo Iglesias|Cofundador de Podemos
Irene Montero|Política de Podemos, fue ministra de Igualdad
Gabriel Rufián|Político catalán de ERC
Carles Puigdemont|Expresidente de la Generalitat de Cataluña
José María Aznar|Presidente del Gobierno de 1996 a 2004
José Luis Rodríguez Zapatero|Presidente del Gobierno de 2004 a 2011
Mariano Rajoy|Presidente del Gobierno de 2011 a 2018
Felipe González|Presidente del Gobierno de 1982 a 1996
José Luis Martínez-Almeida|Político del PP, llegó a alcalde de Madrid en 2019
Ada Colau|Fue alcaldesa de Barcelona
Rafa Nadal|Tenista mallorquín, 14 veces campeón en Roland Garros
Carlos Alcaraz|Tenista murciano
Fernando Alonso|Piloto asturiano de Fórmula 1
Carlos Sainz|Piloto madrileño de Fórmula 1, hijo de un campeón de rallies
Marc Márquez|Piloto catalán de MotoGP
Andrés Iniesta|Futbolista que marcó el gol de la final del Mundial 2010
Iker Casillas|Portero, capitán de la España campeona en 2010
Sergio Ramos|Futbolista sevillano, defensa del Real Madrid muchos años
Gerard Piqué|Futbolista del Barça y creador de la Kings League
Xavi Hernández|Centrocampista y después entrenador del Barça
Lamine Yamal|Futbolista del Barça nacido en 2007
Alexia Putellas|Futbolista, dos veces Balón de Oro
Aitana Bonmatí|Centrocampista catalana, Balón de Oro
Jenni Hermoso|Futbolista campeona del mundo en 2023
Nico Williams|Extremo navarro, campeón de la Eurocopa 2024
Rodri|Centrocampista madrileño, Balón de Oro 2024
Pep Guardiola|Entrenador catalán, campeón con el Barça y el City
Luis Enrique|Entrenador asturiano, exseleccionador
Vicente del Bosque|Seleccionador campeón del mundo en 2010
Luis de la Fuente|Seleccionador campeón de la Eurocopa 2024
Florentino Pérez|El presidente del Real Madrid de los galácticos
Joan Laporta|Abogado, presidente del Barça de Guardiola
Luis Rubiales|Expresidente de la Federación de Fútbol
Pau Gasol|Jugador de baloncesto, dos anillos con los Lakers
Ricky Rubio|Base catalán, debutó en la ACB con 14 años
Mireia Belmonte|Nadadora, oro olímpico en 2016
Carolina Marín|Jugadora de bádminton de Huelva
Saúl Craviotto|Piragüista con seis medallas olímpicas
Ilia Topuria|Luchador, campeón de la UFC
Miguel Induráin|Ciclista navarro con cinco Tours
Alberto Contador|Ciclista madrileño, ganador de dos Tours
Gemma Mengual|Nadadora de sincronizada
Joaquín Sánchez|Futbolista del Betis, muy bromista
Kilian Jornet|Corredor de montaña catalán
Rosalía|Cantante catalana de «El mal querer» y «Motomami»
Aitana|Cantante que salió de OT 2017
Lola Índigo|Cantante y bailarina, primera expulsada de OT 2017
Amaia Romero|Cantante navarra, ganadora de OT 2017
Ana Guerra|Cantante canaria de OT 2017
Chanel|Tercera en Eurovisión 2022 con «SloMo»
Alejandro Sanz|Cantante de «Corazón partío»
Pablo Alborán|Cantante malagueño de «Solamente tú»
David Bisbal|Cantante almeriense de «Ave María»
David Bustamante|Cantante cántabro de OT 1
Rosa López|Cantante, ganadora del primer OT
Enrique Iglesias|Cantante de «Bailando»
Julio Iglesias|Cantante de «Soy un truhan, soy un señor»
Raphael|Cantante de «Mi gran noche»
Isabel Pantoja|Tonadillera de «Marinero de luces»
Melendi|Cantante asturiano de «Lágrimas desordenadas»
Estopa|Los hermanos rumberos de Cornellà
Joaquín Sabina|Cantautor de «19 días y 500 noches»
Joan Manuel Serrat|Cantautor de «Mediterráneo»
Camela|Dúo de tecnorrumba
C. Tangana|Músico madrileño de «El Madrileño»
Quevedo|Cantante canario de «Quédate» y «Columbia»
Bad Gyal|Cantante catalana de dancehall
Nathy Peluso|Cantante nacida en Argentina y criada en España
Leiva|Músico madrileño, antes en Pereza
Dani Martín|Fue el cantante de El Canto del Loco
Amaia Montero|Cantante de La Oreja de Van Gogh
Marta Sánchez|Cantante de «Desesperada»
Mónica Naranjo|Cantante de «Sobreviviré»
Manolo García|Cantante de El Último de la Fila
Estrella Morente|Cantaora flamenca
Miguel Poveda|Cantaor flamenco
Ana Belén|Actriz y cantante, pareja de Víctor Manuel
Nebulossa|Dúo de «Zorra», Eurovisión 2024
Melody|Cantante de «El baile del gorila» y «Esa diva»
Pablo Motos|Presentador de «El hormiguero»
Andreu Buenafuente|Presentador y humorista catalán
Berto Romero|Humorista, compañero de Buenafuente
David Broncano|Presentador de «La resistencia» y «La revuelta»
Risto Mejide|Publicista y jurado con gafas de sol
Jorge Javier Vázquez|Presentador de «Sálvame»
Belén Esteban|Colaboradora de televisión, «la princesa del pueblo»
Ana Rosa Quintana|Presentadora de las mañanas de Telecinco
Susanna Griso|Presentadora de «Espejo público»
Jordi Évole|Periodista de «Salvados»
Antonio García Ferreras|Presentador de «Al rojo vivo»
Iker Jiménez|Presentador de «Cuarto milenio»
Jordi Hurtado|Presentador de «Saber y ganar»
Carlos Sobera|Presentador de «First Dates»
Arturo Valls|Presentador de «Ahora caigo»
Roberto Leal|Presentador de «Pasapalabra»
Christian Gálvez|Presentó «Pasapalabra» muchos años
Jesús Vázquez|Presentador de «Supervivientes» y «La Voz»
Jesús Calleja|Aventurero leonés de «Planeta Calleja»
Frank Cuesta|Presentador de «Frank de la jungla»
Cristina Pedroche|La de los vestidos de las campanadas
Anne Igartiburu|Presentadora vasca que decía «hola, corazones»
Ramón García|Presentador del «Grand Prix»
Bertín Osborne|Cantante y presentador de «En la tuya o en la mía»
El Gran Wyoming|Presentador de «El intermedio»
Dani Mateo|Humorista de «El intermedio»
Ángel Martín|Humorista del «Informativo matinal para ahorrar tiempo»
Juan y Medio|Presentador andaluz muy alto
Matías Prats|Presentador de informativos y de chistes malos
Pedro Piqueras|Presentó muchos años los informativos de Telecinco
Mercedes Milá|Presentadora de «Gran Hermano»
Karlos Arguiñano|Cocinero vasco, «rico, rico»
Alberto Chicote|Chef de «Pesadilla en la cocina»
José Andrés|Chef asturiano, fundador de World Central Kitchen
Ferran Adrià|Chef de El Bulli
Jordi Cruz|Chef y jurado de «MasterChef»
Dabiz Muñoz|Chef de DiverXO
Samantha Vallejo-Nágera|Jurado de «MasterChef»
Pepe Rodríguez|Chef manchego y jurado de «MasterChef»
Ibai Llanos|Streamer bilbaíno, creador de La Velada del Año
AuronPlay|Youtuber y streamer catalán
ElRubius|Youtuber malagueño, «Rubius»
Willyrex|Youtuber madrileño de videojuegos
TheGrefg|Streamer murciano de récord en Twitch
Jordi Wild|Presentador de «The Wild Project»
Dulceida|Influencer catalana de moda
María Pombo|Influencer madrileña
Georgina Rodríguez|Modelo criada en Jaca, protagonista de «Soy Georgina»
Tamara Falcó|Marquesa de Griñón, hija de Isabel Preysler
Isabel Preysler|«La reina de corazones» de las revistas
Ana Obregón|Actriz de «Ana y los siete», bióloga
Pilar Rubio|Presentadora que colaboró en «El hormiguero»
Sara Carbonero|Periodista deportiva
Paz Padilla|Humorista y presentadora gaditana
Santiago Segura|Director y actor de «Torrente»
Antonio Banderas|Actor malagueño de «La máscara del Zorro»
Penélope Cruz|Actriz con un Óscar por «Vicky Cristina Barcelona»
Javier Bardem|Actor con un Óscar por «No es país para viejos»
Pedro Almodóvar|Director manchego de «Volver»
Alejandro Amenábar|Director de «Los otros» y «Mar adentro»
Mario Casas|Actor de «Tres metros sobre el cielo»
Úrsula Corberó|Actriz, Tokio en «La casa de papel»
Álvaro Morte|Actor, el Profesor en «La casa de papel»
Ester Expósito|Actriz de «Élite»
Miguel Ángel Silvestre|Actor, el Duque en «Sin tetas no hay paraíso»
Blanca Suárez|Actriz de «Las chicas del cable»
Dani Rovira|Actor de «Ocho apellidos vascos»
Leo Harlem|Humorista leonés de monólogos
José Mota|Humorista manchego de Cruz y Raya
Joaquín Reyes|Humorista de «Muchachada Nui»
Jordi Sánchez|Actor, Antonio Recio en «La que se avecina»
Paco León|Actor, el Luisma en «Aída»
Carmen Machi|Actriz, protagonista de «Aída»
Belén Rueda|Actriz de «El orfanato»
Maribel Verdú|Actriz de «Y tu mamá también»
Imanol Arias|Actor, Antonio Alcántara en «Cuéntame»
Rossy de Palma|Actriz «chica Almodóvar» de perfil inconfundible
Los Javis|Creadores de «Veneno» y «La mesías»
Macarena García|Actriz de «Blancanieves» y «La llamada»
Luis Tosar|Actor gallego, Malamadre en «Celda 211»
Eduardo Casanova|Director y actor, Fidel en «Aída»
Arturo Pérez-Reverte|Escritor de «El capitán Alatriste»
Juan Roig|Empresario, dueño de Mercadona
Amancio Ortega|Empresario gallego, fundador de Inditex
Juan del Val|Escritor y tertuliano de «El hormiguero»
Nuria Roca|Presentadora valenciana
Pedro Duque|Astronauta y exministro
Ágatha Ruiz de la Prada|Diseñadora de corazones y colores
Jesulín de Ubrique|Torero que cantó «Toda, toda, toda»
Cayetano Martínez de Irujo|Hijo de la duquesa de Alba, jinete
Fernando Simón|Médico, portavoz durante la pandemia`,`Don Quijote|Hidalgo que confunde molinos con gigantes
Sancho Panza|Escudero de don Quijote
La Celestina|Vieja alcahueta de Fernando de Rojas
Don Juan Tenorio|Seductor de la obra de Zorrilla
Lazarillo de Tormes|Pícaro que sirve a un ciego
Capitán Alatriste|Espadachín del Madrid de Felipe IV
Mortadelo|Agente de la T.I.A. que se disfraza de todo
Filemón|Jefe de Mortadelo, con dos pelos
Superlópez|Superhéroe español con bigote
Zipi y Zape|Gemelos traviesos, uno rubio y otro moreno
Rompetechos|Señor cegato de los tebeos de Ibáñez
Torrente|Expolicía casposo del cine español
El Profesor|Cerebro del atraco de «La casa de papel»
Tokio|Atracadora que narra «La casa de papel»
Antonio Alcántara|Padre de «Cuéntame cómo pasó»
Antonio Recio|Mayorista que no limpia pescado
Amador Rivas|El «merengue» de «La que se avecina»
Aída|Limpiadora de Esperanza Sur
El Luisma|Hermano de Aída
Paco el de «Los hombres de Paco»|Inspector torpe de la comisaría
Emilio Delgado|Portero de «Aquí no hay quien viva»
Juan Cuesta|Presidente de «Aquí no hay quien viva»
Curro Jiménez|Bandolero de la serie de los setenta
El Zorro|Justiciero enmascarado que firma con una Z
Harry Potter|Mago con una cicatriz en la frente
Hermione Granger|La alumna más lista de Gryffindor
Lord Voldemort|El que no debe ser nombrado
Albus Dumbledore|Director de Hogwarts
Gandalf|Mago gris de «El señor de los anillos»
Frodo|Hobbit que lleva el anillo
Gollum|El de «mi tesoro»
Darth Vader|Villano de respiración ruidosa
Yoda|Maestro jedi pequeño y verde
Han Solo|Piloto del Halcón Milenario
Princesa Leia|Líder rebelde de los moños
Batman|Superhéroe de Gotham
Joker|El payaso enemigo de Batman
Superman|Superhéroe llegado de Krypton
Wonder Woman|Amazona con un lazo mágico
Spider-Man|Héroe que trepa por las paredes
Iron Man|Millonario con armadura
Hulk|Científico que se vuelve verde
Thor|Dios del trueno con martillo
Lobezno|Mutante de garras metálicas
Deadpool|Antihéroe de rojo que no se calla
Shrek|Ogro verde de la ciénaga
Asno|El amigo parlanchín de Shrek
Gato con Botas|Felino espadachín de ojos tiernos
Homer Simpson|Padre amarillo que adora los dónuts
Bart Simpson|Niño gamberro con monopatín
Lisa Simpson|La saxofonista de la familia
Señor Burns|El dueño de la central nuclear
Peter Griffin|Padre de «Padre de familia»
Bob Esponja|Vive en una piña debajo del mar
Patricio Estrella|El mejor amigo de Bob Esponja
Pikachu|El Pokémon amarillo
Super Mario|Fontanero con bigote
Sonic|Erizo azul muy rápido
Lara Croft|Arqueóloga de «Tomb Raider»
Son Goku|Guerrero de «Bola de Dragón»
Vegeta|Príncipe de los saiyans
Doraemon|Gato cósmico con un bolsillo mágico
Nobita|El niño que llora y pide inventos
Shin-chan|Niño que enseña el culo
Naruto|Ninja rubio de Konoha
Monkey D. Luffy|Pirata de goma con sombrero de paja
Heidi|Niña de los Alpes
Marco|Niño que busca a su madre
Willy Fog|León que da la vuelta al mundo
D'Artacán|Perro mosquetero
David el Gnomo|Gnomo médico que viaja en zorro
La abeja Maya|Abeja curiosa y su amigo Willy
Pocoyó|Niño de azul, amigo de Pato y Elly
Peppa Pig|Cerdita rosa que salta en los charcos
Mickey Mouse|El ratón de Disney
Pato Donald|Pato gruñón vestido de marinero
Blancanieves|Vive con siete enanitos
La Cenicienta|Pierde un zapato de cristal
Elsa|La reina de hielo de «Frozen»
Simba|El rey león
Buzz Lightyear|Hasta el infinito y más allá
Woody|El vaquero de «Toy Story»
Nemo|Pez payaso perdido
Peter Pan|El niño que no quiere crecer
Capitán Garfio|Pirata que teme a un cocodrilo
Pinocho|Marioneta a la que le crece la nariz
Caperucita Roja|Lleva la cesta a su abuela
Mary Poppins|Niñera que vuela con paraguas
Sherlock Holmes|Detective de Baker Street
Drácula|Conde vampiro de Transilvania
Frankenstein|El monstruo hecho a trozos
Indiana Jones|Arqueólogo con látigo y sombrero
James Bond|Agente 007
Jack Sparrow|Capitán pirata del Caribe
Forrest Gump|Corre sin parar y come bombones
Terminator|Robot que dice «volveré»
E.T.|Extraterrestre que quiere llamar a casa
King Kong|Gorila gigante
Rocky Balboa|Boxeador de Filadelfia
Vito Corleone|El padrino
Hannibal Lecter|Psiquiatra caníbal
Barbie|La muñeca rubia
Walter White|Profesor de química que fabrica droga
Dr. House|Médico cojo y borde
Sheldon Cooper|Físico maniático de «The Big Bang Theory»
Joey Tribbiani|Actor de «Friends» que no comparte comida
Michael Scott|Jefe de «The Office»
Daenerys Targaryen|La madre de dragones
Jon Nieve|Bastardo de Invernalia
Tyrion Lannister|El pequeño de los Lannister
Eleven|Niña con poderes de «Stranger Things»
Miércoles Addams|Hija siniestra de los Addams
Tony Soprano|Mafioso que va al psicólogo
El Chavo del 8|Niño que vive en un barril
Astérix|Galo pequeño con poción mágica
Obélix|Galo grande que reparte menhires
Tintín|Periodista belga con tupé
Mafalda|Niña argentina que odia la sopa
Papá Noel|Reparte regalos en trineo
Ratoncito Pérez|Se lleva los dientes de leche`,`Isabel la Católica|Reina de Castilla que apoyó a Colón
Fernando el Católico|Rey de Aragón
Cristóbal Colón|Llegó a América en 1492
El Cid|Caballero castellano que tomó Valencia
Hernán Cortés|Conquistador de México
Francisco Pizarro|Conquistador del Perú
Juan Sebastián Elcano|Completó la primera vuelta al mundo
Carlos V|Emperador y rey de España
Felipe II|Rey que construyó El Escorial
Juana la Loca|Reina encerrada en Tordesillas
Carlos III|Rey del siglo XVIII, «el mejor alcalde de Madrid»
Fernando VII|Rey que abolió la Constitución de Cádiz
Isabel II de España|Reina destronada en 1868
Alfonso XIII|Rey que dejó España en 1931
Miguel de Cervantes|Autor del «Quijote»
Lope de Vega|Autor de «Fuenteovejuna»
Francisco de Quevedo|Poeta del Siglo de Oro, enemigo de Góngora
Santa Teresa de Jesús|Mística y escritora de Ávila
Diego Velázquez|Pintor de «Las meninas»
Francisco de Goya|Pintor aragonés de «Los fusilamientos»
El Greco|Pintor de Toledo nacido en Creta
Pablo Picasso|Pintor malagueño del «Guernica»
Salvador Dalí|Pintor surrealista de los bigotes
Joan Miró|Pintor de estrellas y manchas de color
Antoni Gaudí|Arquitecto de la Sagrada Família
Joaquín Sorolla|Pintor valenciano de la luz
Federico García Lorca|Poeta granadino asesinado en 1936
Antonio Machado|Poeta de «Campos de Castilla»
Miguel Hernández|Poeta de Orihuela, «Nanas de la cebolla»
Gustavo Adolfo Bécquer|Poeta de las «Rimas»
Rosalía de Castro|Poeta gallega
Emilia Pardo Bazán|Autora de «Los pazos de Ulloa»
Benito Pérez Galdós|Autor canario de «Fortunata y Jacinta»
Miguel de Unamuno|Autor de «Niebla» y rector de Salamanca
Santiago Ramón y Cajal|Nobel que estudió las neuronas
Severo Ochoa|Nobel de Medicina asturiano
Clara Campoamor|Defendió el voto de las mujeres en 1931
Agustina de Aragón|Heroína de los sitios de Zaragoza
Francisco Franco|Dictador de España de 1939 a 1975
Manuel Azaña|Presidente de la Segunda República
Dolores Ibárruri|«La Pasionaria»
Adolfo Suárez|Primer presidente de la democracia
Santiago Carrillo|Líder del PCE en la Transición
Duquesa de Alba|Cayetana, la aristócrata con más títulos
Lola Flores|«La Faraona»
Rocío Jurado|Cantante de Chipiona, «la más grande»
Camarón de la Isla|Cantaor gaditano de «La leyenda del tiempo»
Paco de Lucía|Guitarrista de «Entre dos aguas»
Nino Bravo|Cantante de «Libre»
Rocío Dúrcal|Actriz y cantante de rancheras
Montserrat Caballé|Soprano que cantó «Barcelona» con Freddie Mercury
Félix Rodríguez de la Fuente|Naturalista de «El hombre y la Tierra»
Chiquito de la Calzada|Humorista de «fistro» y «pecador»
Gloria Fuertes|Poeta madrileña de versos para niños
Luis García Berlanga|Director de «Bienvenido, Mister Marshall»
Luis Buñuel|Director aragonés de «Un perro andaluz»
Paco Martínez Soria|Actor aragonés de «La ciudad no es para mí»
Manolete|Torero cordobés muerto en Linares
Severiano Ballesteros|Golfista cántabro
Johan Cruyff|Holandés que cambió el Barça
Séneca|Filósofo romano nacido en Córdoba
Trajano|Emperador romano nacido en Itálica
Averroes|Filósofo andalusí de Córdoba
Boabdil|Último rey de Granada
Viriato|Caudillo lusitano contra Roma
Cleopatra|Reina de Egipto
Tutankamón|Faraón niño de la máscara de oro
Julio César|Romano asesinado en los idus de marzo
Nerón|Emperador al que culpan del incendio de Roma
Alejandro Magno|Conquistó Persia antes de los 33 años
Sócrates|Filósofo que bebió la cicuta
Aníbal|Cruzó los Alpes con elefantes
Atila|Rey de los hunos
Carlomagno|Emperador de los francos
Gengis Kan|Fundador del Imperio mongol
Marco Polo|Viajero veneciano que llegó a China
Juana de Arco|Heroína francesa quemada en Ruan
Leonardo da Vinci|Pintor de «La Gioconda»
Miguel Ángel|Escultor del «David»
Enrique VIII|Rey inglés de las seis esposas
William Shakespeare|Autor de «Romeo y Julieta»
Galileo Galilei|Astrónomo juzgado por la Inquisición
Isaac Newton|El de la manzana y la gravedad
Luis XIV|El Rey Sol
María Antonieta|Reina de Francia guillotinada
Napoleón Bonaparte|Emperador derrotado en Waterloo
Wolfgang Amadeus Mozart|Niño prodigio de la música
Ludwig van Beethoven|Compositor sordo de la «Novena»
George Washington|Primer presidente de Estados Unidos
Abraham Lincoln|Presidente que abolió la esclavitud en Estados Unidos
Reina Victoria|Reina británica que dio nombre a una época
Charles Darwin|Científico de la evolución
Karl Marx|Autor de «El capital»
Vincent van Gogh|Pintor que se cortó la oreja
Marie Curie|Científica con dos premios Nobel
Albert Einstein|Físico de la relatividad
Sigmund Freud|Padre del psicoanálisis
Rasputín|Místico de la corte de los zares
Lenin|Líder de la Revolución rusa
Stalin|Dictador de la Unión Soviética
Adolf Hitler|Dictador de la Alemania nazi
Winston Churchill|Primer ministro británico del puro
Mahatma Gandhi|Líder pacifista de la India
Che Guevara|Guerrillero argentino de la boina
Frida Kahlo|Pintora mexicana de autorretratos
Evita Perón|Primera dama argentina
John F. Kennedy|Presidente asesinado en Dallas
Martin Luther King|Pastor que dijo «tengo un sueño»
Marilyn Monroe|Actriz de «Con faldas y a lo loco»
Charles Chaplin|Actor del bombín y el bastón
Elvis Presley|El rey del rock
Freddie Mercury|Cantante de Queen
Michael Jackson|El rey del pop
Diana de Gales|«Lady Di»
Isabel II del Reino Unido|Reina británica durante 70 años
Nelson Mandela|Líder sudafricano contra el apartheid
Neil Armstrong|El primero en pisar la Luna
Diego Armando Maradona|Futbolista argentino de «la mano de Dios»
Ana Frank|Niña judía que escribió un diario`].map(t=>t.split('\n').map(l=>l.split('|')));
const CAT=['España actual','Ficción','Historia'],P=LIS.flatMap((l,c)=>l.map(([n,d])=>({n,d,c})));
const ids=c=>range(P.length,i=>i).filter(i=>P[i].c===c),CUENTA=4000,QMAX=60;
// Los personajes no se repiten hasta que han salido todos los de su grupo, tampoco entre partidas.
function saca(cat,fuera=[]){
  const c=cat?cat-1:[0,0,1,2][rnd(4)];let v=store.get('pjVistos',[]);if(!Array.isArray(v))v=[];
  const libre=()=>ids(c).filter(i=>!v.includes(P[i].n)&&!fuera.includes(i));let l=libre();
  if(!l.length){v=v.filter(n=>!P.some(p=>p.n===n&&p.c===c));l=libre()}
  const i=mix(l)[0];store.set('pjVistos',[...v,P[i].n]);return i}
const pasa=s=>{const l=range(s.np,k=>(s.t+k+1)%s.np).filter(i=>!s.ok[i]);s.q=0;if(l.length)s.t=l[0];else s.ph='fin'};
G.personaje={min:2,max:12,opts:[
    {k:'pj',l:'Personajes',o:[[0,'De todo'],[1,'España actual'],[2,'Ficción'],[3,'Históricos']],d:0},
    {k:'ti',l:'En un solo móvil, cada turno',o:[[0,'Un personaje, sin prisa'],[2,'Los que saques en 2 min'],[4,'Los que saques en 4 min']],d:0},
    {k:'vu',l:'En un solo móvil, turnos por persona',o:[[1,'1'],[2,'2'],[3,'3']],d:2}],
  init(np,cfg,local){
    if(local)return {np,lo:1,pj:cfg.pj,ti:cfg.ti,vu:cfg.vu,rd:1,t:0,ph:'lis',p:-1,t0:0,l:[],sc:range(np,()=>0),tm:range(np,()=>0)};
    const p=[];range(np,()=>p.push(saca(cfg.pj,p)));
    return {np,lo:0,ph:'va',p,t:rnd(np),q:0,ok:range(np,()=>0),pr:range(np,()=>0),hi:range(np,()=>[]),u:-1}},
  can:(s,i)=>s.ph!=='fin'&&(!s.lo||i===s.t),
  act(s,i,a){
    if(s.lo){
      const t=a.t;
      if(s.ph==='lis'){if(t!=='go')return 0;s.l=[];s.p=saca(s.pj);s.t0=Date.now()+CUENTA;s.ph='va';return 1}
      if(s.ph==='va'){
        if(Date.now()<s.t0)return 0;
        if(t==='fin'){if(!s.ti)return 0;s.l.push([s.p,0]);s.ph='res';return 1}
        if(t!=='ok'&&t!=='no')return 0;
        s.l.push([s.p,t==='ok'?1:0]);if(t==='ok')s.sc[i]++;
        if(s.ti)s.p=saca(s.pj);else{s.el=Date.now()-s.t0;s.tm[i]+=s.el;s.ph='res'}return 1}
      if(t==='vol'&&!s.ti){const [,o]=s.l.pop();if(o)s.sc[i]--;s.tm[i]-=s.el;s.t0=Date.now()-s.el;s.ph='va';return 1}
      if(t!=='next')return 0;s.p=-1;s.l=[];if(++s.t===s.np){s.t=0;s.rd++}s.ph=s.rd>s.vu?'fin':'lis';return 1}
    const t=s.t;
    if(a.t==='des'){if(s.u<0)return 0;s.ok[s.u]=0;s.t=s.u;s.u=-1;s.q=0;return 1}
    if(a.t==='pas'){s.u=-1;pasa(s);return 1}
    if(i===t){
      if(a.t==='q'){const q=R.burEnc(R.burDec(a.x,QMAX),QMAX);if(!q.length)return 0;s.q=q;s.u=-1;return 1}
      if(a.t==='rin'){s.ok[t]=-1;s.u=-1;pasa(s);return 1}return 0}
    if(a.t==='ok'){s.ok[t]=1;s.u=t;pasa(s);return 1}
    if(a.t!=='r'||![0,1,2].includes(a.v))return 0;
    s.pr[t]++;s.hi[t]=[...s.hi[t],[s.q,a.v]].slice(-5);s.q=0;s.u=-1;if(a.v===0)pasa(s);return 1},
  over(s){
    if(s.ph!=='fin')return null;const l=range(s.np,i=>i);
    if(s.lo){const m=Math.max(...s.sc),e=l.filter(i=>m&&s.sc[i]===m),b=Math.min(...e.map(i=>s.tm[i]));return {w:s.ti?e:e.filter(i=>s.tm[i]===b),r:'pjf'}}
    const g=l.filter(i=>s.ok[i]===1),m=Math.min(...g.map(i=>s.pr[i]));return {w:g.filter(i=>s.pr[i]===m),r:'pjs'}}};

/* ---------- Pantallas ---------- */
window.PERSONAJE=({esc,range,PCOL,th,pl,tab})=>{
const $=id=>document.getElementById(id),mmss=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
let iv=0,wl=null,ac=null;
const suelta=()=>{clearInterval(iv);iv=0;wl?.release?.().catch(()=>{});wl=null};
const despierta=async()=>{try{const w=await navigator.wakeLock?.request('screen');if(iv)wl=w;else w?.release()}catch(e){}};
const pita=()=>{try{navigator.vibrate?.([300,120,300])}catch(e){}
  try{[0,.25,.5].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g).connect(ac.destination);o.start(ac.currentTime+d);o.stop(ac.currentTime+d+.15)})}catch(e){}};
const ficha=(i,x='')=>`<div class="pj-f c${P[i].c}"><small>${CAT[P[i].c]}</small><b>${esc(P[i].n)}</b><span>${esc(P[i].d)}</span>${x}</div>`;
const tapada=x=>`<div class="pj-f no"><small>Tu personaje</small><b>?</b><span>${x}</span></div>`;
const RES=[['No','n'],['Sí','s'],['Depende','d']],hist=l=>l.length?`<ul class="pj-h">${l.map(([q,v],k)=>`<li><span>${q?esc(R.burDec(q,QMAX)):'Pregunta en voz alta'}</span><b class="${RES[v]?.[1]}">${RES[v]?.[0]||''}</b></li>`).join('')}</ul>`:'';
// La letra crece hasta llenar la pantalla; los nombres solo se parten por los espacios.
function ajusta(b){const c=b.parentNode;let z=Math.min(c.clientWidth/3,c.clientHeight*.62);do{b.style.fontSize=z+'px';z*=.94}while(z>18&&(b.scrollWidth>c.clientWidth||b.scrollHeight>c.clientHeight*.68))}
function frente(E,c){
  const s=c.s,p=P[s.p];
  E.innerHTML=`<div class="pj-o"><div class="pj-in" id="pj-in"><div class="pj-t"><span id="pj-c"></span><span id="pj-r"></span></div><div class="pj-n" id="pj-n"></div>
    <div class="pj-b" id="pj-b" hidden><button id="pj-no">${s.ti?'Pasar':'Se rinde'}</button><button class="ok" id="pj-ok">¡Acertado!</button></div></div></div>`;
  const N=$('pj-n'),fin=s.t0+s.ti*60000;let vis=0,tam='',ido=0;
  const paso=()=>{
    if(!N.isConnected)return suelta();
    const t=Date.now(),w=innerWidth+'x'+innerHeight;
    if(t<s.t0){const n=Math.ceil((s.t0-t)/1000);if(vis!==n){vis=n;N.innerHTML=n>3?'<p>¡A la frente!</p>':`<b>${n}</b>`;const b=N.querySelector('b');if(b)ajusta(b)}return}
    if(vis!=='p'){vis='p';$('pj-in').classList.add('c'+p.c);$('pj-c').textContent=CAT[p.c];N.innerHTML=`<b>${esc(p.n)}</b><span>${esc(p.d)}</span>`;$('pj-b').hidden=false;tam=''}
    if(tam!==w){tam=w;ajusta(N.querySelector('b'))}
    $('pj-r').textContent=s.ti?mmss(fin-t):mmss(t-s.t0);
    if(s.ti&&t>=fin&&!ido){ido=1;pita();c.send({t:'fin'})}};
  clearInterval(iv);iv=setInterval(paso,100);if(!wl)despierta();paso();
  $('pj-ok').onclick=()=>c.send({t:'ok'});
  // Rendirse pide dos toques, para que no pase al rozar la pantalla con la mano.
  $('pj-no').onclick=e=>{const b=e.currentTarget;if(s.ti||b.dataset.si)return c.send({t:'no'});b.dataset.si=1;b.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{if(b.isConnected){delete b.dataset.si;b.textContent='Se rinde'}},3000)}}
const lista=l=>`<ul class="pj-h">${l.map(([i,o])=>`<li><span><strong>${esc(P[i].n)}</strong><small>${esc(P[i].d)}</small></span><b class="${o?'s':'n'}">${o?'Acertado':'No'}</b></li>`).join('')}</ul>`;
function uno(E,c){ // un solo móvil
  const {s}=c,n=esc(c.n(s.t));
  if(c.end){suelta();E.innerHTML=tab(['','Aciertos',...s.ti?[]:['Tiempo']],range(s.np,i=>i).sort((a,b)=>s.sc[b]-s.sc[a]||s.tm[a]-s.tm[b]).map(i=>[esc(c.n(i)),s.sc[i],...s.ti?[]:[mmss(s.tm[i])]]));return}
  if(s.ph==='va')return frente(E,c);
  suelta();
  if(s.ph==='lis'){
    E.innerHTML=`<div class="pj-l"><h3>${n}, te toca</h3><p>Coge el móvil y pulsa el botón. Antes de que acabe la cuenta atrás, póntelo tumbado en la frente, con la pantalla hacia los demás.</p><p>Pregunta cosas de sí o no. Los demás te contestan y pulsan «¡Acertado!» cuando lo saques.</p><button class="mj-btn big2" id="pj-go">Empezar</button></div>`;
    $('pj-go').onclick=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}c.send({t:'go'})};return}
  const u=s.l[0],hay=s.l.filter(x=>x[1]).length;
  E.innerHTML=s.ti?`<h3 class="pj-tt">¡Tiempo! ${n} ha sacado ${pl(hay,'personaje','personajes')}</h3>${lista(s.l)}`:`<h3 class="pj-tt">${u[1]?`¡${n} lo ha sacado en ${mmss(s.el)}!`:`${n} se ha rendido`}</h3>${ficha(u[0])}`;
  c.panel.innerHTML=`<div class="pj-go"><button class="mj-btn big2" id="pj-nx">${s.t===s.np-1&&s.rd===s.vu?'Ver el resultado':`Siguiente: ${esc(c.n((s.t+1)%s.np))}`}</button>${s.ti?'':'<button class="mj-btn alt" id="pj-vo">Ha sido sin querer: seguir</button>'}</div>`;
  $('pj-nx').onclick=()=>c.send({t:'next'});if($('pj-vo'))$('pj-vo').onclick=()=>c.send({t:'vol'})}
function sala(E,c){ // un móvil por persona
  const {s,me,ui}=c,t=s.t,yo=me===t,q=s.q?esc(R.burDec(s.q,QMAX)):'',otros=range(s.np,i=>i).filter(i=>c.end||i!==t);
  const una=i=>`<div class="pj-u"><p><i style="background:${PCOL[i]}"></i>${esc(c.n(i))}${s.ok[i]?` · ${s.ok[i]>0?'¡lo ha sacado!':'se rindió'}`:''}</p>${i===me&&!s.ok[i]&&!c.end?tapada('Solo lo ven los demás.'):ficha(s.p[i])}</div>`;
  E.innerHTML=(c.end?'':`<div class="pj-a">${yo?tapada('Pregunta algo que se conteste con sí o no.'):ficha(s.p[t])}${q?`<p class="pj-q">${yo?'Has preguntado':`${esc(c.n(t))} pregunta`}: <b>${q}</b></p>`:''}${hist(s.hi[t])}</div><div id="pj-ct"></div><h3 class="pj-tt">Los demás</h3>`)+`<div class="pj-g">${otros.map(una).join('')}</div>`;
  if(c.end||me<0)return;const A=$('pj-ct');
  const des=s.u>=0?`<button class="mj-btn alt" id="pj-de">${s.u===me?'No lo había sacado':`${esc(c.n(s.u))} no lo había sacado`}: deshacer</button>`:'';
  if(yo){
    A.innerHTML=`<div class="pj-go"><p>Pregunta en voz alta, o escríbela si no estáis hablando.</p><form id="pj-w" class="mj-row"><input class="mj-in" id="pj-x" maxlength="${QMAX}" autocomplete="off" aria-label="Tu pregunta" placeholder="¿Soy de verdad?"><button class="mj-btn">Enviar</button></form><div class="jg-row"><button class="mj-btn alt" id="pj-pa">Pasar turno</button><button class="mj-btn alt" id="pj-ri">Me rindo</button></div>${des}</div>`;
    const x=$('pj-x');x.value=ui.tx||'';x.oninput=()=>ui.tx=x.value;x.onfocus=()=>ui.fo=1;if(ui.fo&&c.can)x.focus({preventScroll:true});
    $('pj-w').onsubmit=e=>{e.preventDefault();const z=R.burEnc(x.value,QMAX);if(z.length)c.send({t:'q',x:z})};
    $('pj-ri').onclick=e=>{const b=e.currentTarget;if(b.dataset.si)return c.send({t:'rin'});b.dataset.si=1;b.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{if(b.isConnected){delete b.dataset.si;b.textContent='Me rindo'}},3000)};
  }else{
    A.innerHTML=`<div class="pj-go"><p>Contesta a ${esc(c.n(t))}. Basta con que pulse uno.</p><div class="pj-si"><button class="mj-btn s" data-v="1">Sí</button><button class="mj-btn n" data-v="0">No</button><button class="mj-btn d" data-v="2">Depende</button></div><button class="mj-btn big2 ok" id="pj-ok">¡Lo ha sacado!</button><button class="mj-btn alt" id="pj-pa">Saltar su turno</button>${des}</div>`;
    A.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>c.send({t:'r',v:+b.dataset.v}));$('pj-ok').onclick=()=>c.send({t:'ok'})}
  $('pj-pa').onclick=()=>c.send({t:'pas'});if($('pj-de'))$('pj-de').onclick=()=>c.send({t:'des'})}
const U={personaje:{n:'¿Quién soy?',grupo:1,time:'20 min',d:'Ponte el móvil en la frente y saca tu personaje a base de preguntas: famosos de España, ficción e historia.',col:(s,i)=>PCOL[i],
  hl:(s,i)=>s.ph!=='fin'&&i===s.t,
  rules:['Te toca un <b>personaje</b> que ven todos menos tú. Haz preguntas de sí o no hasta sacarlo: «¿estoy vivo?», «¿soy español?», «¿salgo en la tele?».',
    '<b>Con un solo móvil</b>, póntelo tumbado en la frente, con la pantalla hacia los demás. Son ellos quienes pulsan «¡Acertado!». Gana quien saca más personajes y, si jugáis sin prisa, el empate lo rompe el tiempo.',
    '<b>Con un móvil cada uno</b>, en una sala, ves los personajes de todos menos el tuyo. Si te contestan que sí, sigues preguntando; si es que no, pasa el turno. Gana quien lo saca con menos preguntas.',
    'Debajo del nombre hay una <b>pista</b> para quien tenga que contestar y no conozca al personaje. No la leáis en voz alta.'],
  stat:(s,i)=>s.lo?`${pl(s.sc[i],'acierto','aciertos')}${s.ti||!s.tm[i]?'':` · ${mmss(s.tm[i])}`}`:`${pl(s.pr[i],'pregunta','preguntas')}${s.ok[i]?s.ok[i]>0?' · sacado':' · rendido':''}`,
  who:(s,c)=>c.end?c.g.S.w.w.length?'':'Nadie lo ha sacado':s.lo?`Turno de ${c.n(s.t)}`:c.me===s.t?'Te toca preguntar':`Pregunta ${c.n(s.t)}`,
  note:s=>s.lo&&s.vu>1?`Vuelta ${Math.min(s.rd,s.vu)} de ${s.vu}.`:'',hint:()=>'',
  paint(E,c){if(c.s.lo)uno(E,c);else sala(E,c)}}};
const TH={personaje:th('#2b6f8f','<path d="M36 100c2-24 20-34 44-34s42 10 44 34z" fill="#c8352f"/><rect x="69" y="54" width="22" height="20" rx="8" fill="#e0a77c"/><ellipse cx="80" cy="42" rx="25" ry="29" fill="#f2bd92"/><path d="M54 36c-2-24 12-32 26-32s28 8 26 32z" fill="#4a2c1a"/><circle cx="71" cy="45" r="3" fill="#2a1a10"/><circle cx="89" cy="45" r="3" fill="#2a1a10"/><path d="M71 57q9 7 18 0" fill="none" stroke="#2a1a10" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-4 80 24)"><rect x="46" y="9" width="68" height="29" rx="6" fill="#1d211f"/><rect x="51" y="13" width="58" height="21" rx="3" fill="#ffd23f"/><path d="M75 19.500a5 4.500 0 1 1 6.500 4.300q-1.500.6-1.500 2.200" fill="none" stroke="#1d211f" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="30.500" r="1.900" fill="#1d211f"/></g><path d="M20 34h14M22 50l12-4M140 34h-14M138 50l-12-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')};
return {U,TH,REASON:{pjf:'Se han jugado todos los turnos.',pjs:'Todos los personajes están descubiertos.'}};
};
}
