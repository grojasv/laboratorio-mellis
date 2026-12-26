// Read-aloud stories. Each node is one paragraph; choices let the reader decide
// what happens next. Every path ends on an `end` node, then one of three questions
// about the start of the story (so the answer is the same whichever path she took).
// The strips and linking words of "El conte desendreçat" are in repair-data.js, by node id.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const C = (icon, to, ca, es, en) => ({ icon, to, label: L(ca, es, en) });

  window.MELLIS_STORIES = [
    // ---------------------------------------------------------------- short
    {
      id: 'siurell', level: 'short', icon: '🎶', color: '#e5383b',
      title: L('El siurell que contava secrets', 'El siurell que contaba secretos', 'The Whistle That Told Secrets'),
      nodes: {
        start: {
          text: L(
            'A la fira, el batle va comprar un siurell. Era un xiulet de fang blanc, amb ratlles vermelles i verdes. El batle va bufar. FIUUU! I el siurell va cridar: —El bigoti del batle és de mentida!',
            'En la feria, el alcalde compró un siurell. Era un silbato de barro blanco, con rayas rojas y verdes. El alcalde sopló. ¡FIUUU! Y el siurell gritó: —¡El bigote del alcalde es de mentira!',
            "At the fair, the mayor bought a clay whistle. It was white, with red and green stripes. The mayor blew it. WHEEE! And the whistle shouted: 'The mayor's moustache is fake!'"),
          choices: [
            C('🎩', 'a', 'Amagar el siurell', 'Esconder el siurell', 'Hide the whistle'),
            C('💨', 'b', 'Tornar a bufar', 'Volver a soplar', 'Blow it again'),
          ],
        },
        a: {
          text: L(
            'El batle es va posar vermell com una tomàtiga. Va amagar el siurell davall el capell. Però feia vent, i el siurell va xiular tot sol. FIUUU! —El batle dorm amb un ós de peluix!',
            'El alcalde se puso rojo como un tomate. Escondió el siurell debajo del sombrero. Pero hacía viento, y el siurell silbó solo. ¡FIUUU! —¡El alcalde duerme con un osito de peluche!',
            "The mayor went as red as a tomato. He hid the whistle under his hat. But it was windy, and the whistle blew all by itself. WHEEE! 'The mayor sleeps with a teddy bear!'"),
          choices: 'end',
        },
        b: {
          text: L(
            "El batle va tornar a bufar, per veure si callava. FIUUU! —El forner es menja les ensaïmades d'amagat! Tothom va mirar el forner. Duia sucre fins a les celles.",
            'El alcalde volvió a soplar, para ver si se callaba. ¡FIUUU! —¡El panadero se come las ensaimadas a escondidas! Todos miraron al panadero. Tenía azúcar hasta en las cejas.',
            "The mayor blew it again, to see if it would stop. WHEEE! 'The baker eats the pastries in secret!' Everybody looked at the baker. He had sugar right up to his eyebrows."),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            "El batle es va llevar el bigoti. —És veritat: és de llana! Tothom va riure, però ningú no es va riure d'ell. I cada veí va contar un secret. Va ser la fira més divertida de l'any.",
            'El alcalde se quitó el bigote. —Es verdad: ¡es de lana! Todos se rieron, pero nadie se rio de él. Y cada vecino contó un secreto. Fue la feria más divertida del año.',
            "The mayor took off his moustache. 'It's true: it's made of wool!' Everybody laughed, but nobody laughed at him. And each neighbour told a secret too. It was the funniest fair of the year."),
        },
        e2: {
          end: true,
          text: L(
            "El batle va omplir el siurell d'aigua i va bufar. Ja no va contar cap secret: va cantar com un ocell! Tots els ocells varen venir a la plaça. I un va fer el niu dins el bigoti del batle.",
            'El alcalde llenó el siurell de agua y sopló. Ya no contó ningún secreto: ¡cantó como un pájaro! Todos los pájaros vinieron a la plaza. Y uno hizo su nido en el bigote del alcalde.',
            "The mayor filled the whistle with water and blew. It didn't tell any more secrets: it sang like a bird! All the birds came to the square. And one of them made its nest in the mayor's moustache."),
        },
      },
      choiceSets: {
        end: [
          C('@bigoti', 'e1', 'Dir la veritat', 'Decir la verdad', 'Tell the truth'),
          C('💧', 'e2', "Omplir-lo d'aigua", 'Llenarlo de agua', 'Fill it with water'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Per què el batle volia fer callar el siurell?', '¿Por qué el alcalde quería hacer callar al siurell?', 'Why did the mayor want the whistle to stop?'),
          options: [L('Contava el seu secret', 'Contaba su secreto', 'It told his secret'), L('Xiulava molt fluix', 'Silbaba muy bajito', 'It was too quiet'), L('Volia dormir', 'Quería dormir', 'He wanted to sleep')] },
        { q: L('Què és un siurell?', '¿Qué es un siurell?', 'What did the mayor buy?'),
          options: [L('Un xiulet de fang', 'Un silbato de barro', 'A clay whistle'), L('Un bigoti de llana', 'Un bigote de lana', 'A woolly moustache'), L('Un pastís de la fira', 'Un pastel de la feria', 'A cake from the fair')] },
        { q: L('Quin secret va contar primer el siurell?', '¿Qué secreto contó primero el siurell?', 'What secret did the whistle tell first?'),
          options: [L('El bigoti és de mentida', 'El bigote es de mentira', 'The moustache is fake'), L('El batle ronca', 'El alcalde ronca', 'The mayor snores'), L('El batle té por', 'El alcalde tiene miedo', 'The mayor is scared')] },
      ],
    },

    {
      id: 'dragon', level: 'short', icon: '🐉', color: '#2fbf71',
      title: L('El drac que feia rots', 'El dragón que eructaba', 'The Burping Dragon'),
      nodes: {
        start: {
          text: L(
            'En Drac era un drac petit i verd. Volia treure foc com el seu pare. Però cada vegada que ho provava, només li sortia un rot! BUUURP! Els altres dracs reien i reien.',
            'Drac era un dragón pequeño y verde. Quería echar fuego como su papá. Pero cada vez que lo intentaba, ¡solo le salía un eructo! ¡BUUURP! Los otros dragones se reían sin parar.',
            'Drac was a little green dragon. He wanted to breathe fire like his dad. But every time he tried, he just burped! BURRRP! The other dragons laughed and laughed.'),
          choices: [
            C('🌶️', 'a', 'Menjar un pebrot picant', 'Comer un pimiento picante', 'Eat a spicy pepper'),
            C('🦉', 'b', "Preguntar a l'òliba sàvia", 'Preguntar a la lechuza sabia', 'Ask the wise owl'),
          ],
        },
        a: {
          text: L(
            'En Drac es va menjar un pebrot vermell molt picant. Se li va posar la cara vermella. Li sortia fum per les orelles. Llavors va obrir la boca i... va sortir una bombolla gegant de color rosa!',
            'Drac se comió un pimiento rojo muy picante. Se le puso la cara roja. Le salía humo por las orejas. Entonces abrió la boca y... ¡salió una burbuja gigante de color rosa!',
            'Drac ate a very spicy red pepper. His face turned red. Smoke came out of his ears. Then he opened his mouth and... out came a giant pink bubble!'),
          choices: 'jokes',
        },
        b: {
          text: L(
            "L'òliba sàvia es va posar les ulleres i va llegir un llibre gros i ple de pols. —És fàcil —va dir—. Si rius molt fort, el foc sortirà.",
            'La lechuza sabia se puso las gafas y leyó un libro grande y lleno de polvo. —Es fácil —dijo—. Si te ríes muy fuerte, el fuego saldrá.',
            "The wise owl put on her glasses and read a big, dusty book. 'It's easy,' she said. 'If you laugh really hard, the fire will come out.'"),
          choices: 'jokes',
        },
        e1: {
          end: true,
          text: L(
            "Un caragol li va explicar l'acudit més ximple del món. En Drac va riure i riure fins que... FUUUM! Va sortir foc de veritat! Ara en Drac fa torrades per a tot el poble.",
            'Un caracol le contó el chiste más tonto del mundo. Drac se rio y se rio hasta que... ¡FUUUM! ¡Salió fuego de verdad! Ahora Drac hace tostadas para todo el pueblo.',
            'A snail told Drac the silliest joke in the world. Drac laughed and laughed until... WHOOOSH! Real fire came out! Now Drac makes toast for the whole village.'),
        },
        e2: {
          end: true,
          text: L(
            'Tothom li va fer pessigolles als peus. En Drac reia tant que rodolava per terra. FUUUM! Va sortir foc, però era blau! Ara és l\'únic drac del món amb foc blau.',
            'Todos le hicieron cosquillas en los pies. Drac se reía tanto que rodaba por el suelo. ¡FUUUM! Salió fuego, ¡pero era azul! Ahora es el único dragón del mundo con fuego azul.',
            "Everybody tickled Drac's feet. He laughed so much that he rolled about on the floor. WHOOOSH! Fire came out, but it was blue! Now he is the only dragon in the world with blue fire."),
        },
      },
      choiceSets: {
        jokes: [
          C('🐌', 'e1', "Explicar-li un acudit", 'Contarle un chiste', 'Tell him a joke'),
          C('🪶', 'e2', 'Fer-li pessigolles', 'Hacerle cosquillas', 'Tickle him'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Què passava quan en Drac intentava treure foc?', '¿Qué pasaba cuando Drac intentaba echar fuego?', 'What happened when Drac tried to breathe fire?'),
          options: [L('Li sortia un rot', 'Le salía un eructo', 'He burped'), L('Cantava una cançó', 'Cantaba una canción', 'He sang a song'), L('Esternudava', 'Estornudaba', 'He sneezed')] },
        { q: L('De quin color era en Drac?', '¿De qué color era Drac?', 'What colour was Drac?'),
          options: [L('Verd', 'Verde', 'Green'), L('Groc', 'Amarillo', 'Yellow'), L('Lila', 'Morado', 'Purple')] },
        { q: L('Qui reia quan en Drac feia un rot?', '¿Quién se reía cuando Drac eructaba?', 'Who laughed when Drac burped?'),
          options: [L('Els altres dracs', 'Los otros dragones', 'The other dragons'), L('La seva padrina', 'Su abuela', 'His grandma'), L('Uns ocells', 'Unos pájaros', 'Some birds')] },
      ],
    },

    {
      id: 'sock', level: 'short', icon: '🧦', color: '#ff6fb5',
      title: L('On és el mitjó?', '¿Dónde está el calcetín?', 'Where Is the Sock?'),
      nodes: {
        start: {
          text: L(
            "Cada matí, el padrí Pep té dos mitjons. Però avui només en té un! —On és l'altre mitjó? —crida. La moixa Mixa es posa el capell de detectiva.",
            'Cada mañana, el abuelo Pep tiene dos calcetines. ¡Pero hoy solo tiene uno! —¿Dónde está mi otro calcetín? —grita. La gata Mixa se pone su sombrero de detective.',
            "Every morning, Grandpa Pep has two socks. But today he's only got one! 'Where's my other sock?' he shouts. Mixa the cat puts on her detective hat."),
          choices: [
            C('🛏️', 'a', 'Mirar sota el llit', 'Mirar debajo de la cama', 'Look under the bed'),
            C('🧺', 'b', 'Mirar al cistell de la roba', 'Mirar en el cesto de la ropa', 'Look in the laundry basket'),
          ],
        },
        a: {
          text: L(
            'Sota el llit hi ha molta pols... i un ratolí! El ratolí du un capell vermell i llarg. Un moment. Això no és un capell. És el mitjó!',
            'Debajo de la cama hay mucho polvo... ¡y un ratón! El ratón lleva un gorro rojo y largo. Un momento. Eso no es un gorro. ¡Es el calcetín!',
            "Under the bed there's a lot of dust... and a mouse! The mouse is wearing a long red hat. Wait a minute. That's not a hat. That's the sock!"),
          choices: 'end',
        },
        b: {
          text: L(
            'Al cistell hi ha samarretes i tovalloles. Alguna cosa es mou! A dins hi ha un canet adormit. Empra el mitjó de coixí.',
            'En el cesto hay camisetas y toallas. ¡Algo se mueve! Dentro hay un perrito dormido. Usa el calcetín como almohada.',
            'In the basket there are T-shirts and towels. Something\'s moving! There\'s a puppy asleep inside. He\'s using the sock as a pillow.'),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            'Na Mixa ofereix una galeta. El petit lladre somriu i torna el mitjó. El padrí Pep està molt content. Però el mitjó està ple de molles! Cruix, cruix, cruix.',
            'Mixa ofrece una galleta. El pequeño ladrón sonríe y devuelve el calcetín. El abuelo Pep está muy contento. ¡Pero el calcetín está lleno de migas! Cronch, cronch, cronch.',
            'Mixa offers him a biscuit. The little thief smiles and gives back the sock. Grandpa Pep is very happy. But the sock is full of crumbs! Crunch, crunch, crunch.'),
        },
        e2: {
          end: true,
          text: L(
            "Na Mixa canta una cançó molt forta. MEEEUUU! El petit lladre es tapa les orelles i amolla el mitjó. El padrí Pep se'l posa. Cas resolt, detectiva Mixa!",
            'Mixa canta una canción muy fuerte. ¡MIAAAUUU! El pequeño ladrón se tapa las orejas y suelta el calcetín. El abuelo Pep se lo pone. ¡Caso resuelto, detective Mixa!',
            'Mixa sings a very loud song. MIAAAOW! The little thief covers its ears and drops the sock. Grandpa Pep puts it on. Case closed, Detective Mixa!'),
        },
      },
      choiceSets: {
        end: [
          C('🍪', 'e1', 'Canviar-lo per una galeta', 'Cambiarlo por una galleta', 'Swap it for a biscuit'),
          C('🎤', 'e2', 'Cantar una cançó', 'Cantar una canción', 'Sing a song'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Què havia perdut el padrí Pep?', '¿Qué había perdido el abuelo Pep?', 'What did Grandpa Pep lose?'),
          options: [L('Un mitjó', 'Un calcetín', 'A sock'), L('Les ulleres', 'Las gafas', 'His glasses'), L('Una galeta', 'Una galleta', 'A biscuit')] },
        { q: L('Qui es posa el capell de detectiva?', '¿Quién se pone el sombrero de detective?', 'Who puts on the detective hat?'),
          options: [L('La moixa Mixa', 'La gata Mixa', 'Mixa the cat'), L('El padrí Pep', 'El abuelo Pep', 'Grandpa Pep'), L('Un veí', 'Un vecino', 'A neighbour')] },
        { q: L('Quants mitjons té el padrí Pep cada matí?', '¿Cuántos calcetines tiene el abuelo Pep cada mañana?', 'How many socks does Grandpa Pep have every morning?'),
          options: [L('Dos', 'Dos', 'Two'), L('Tres', 'Tres', 'Three'), L('Cap', 'Ninguno', 'None')] },
      ],
    },

    {
      id: 'alien', level: 'short', icon: '👽', color: '#9b5de5',
      title: L("La pizza de l'espai", 'La pizza del espacio', 'The Pizza from Space'),
      nodes: {
        start: {
          text: L(
            'Una nit, una pizza voladora va aterrar al jardí. Damunt la pizza hi havia un extraterrestre petitó. Tenia tres ulls i molta gana. —Teniu formatge? —va preguntar.',
            'Una noche, una pizza voladora aterrizó en el jardín. Encima de la pizza había un extraterrestre pequeñito. Tenía tres ojos y mucha hambre. —¿Tenéis queso? —preguntó.',
            "One night, a flying pizza landed in the garden. On top of the pizza there was a tiny alien. He had three eyes and he was very hungry. 'Have you got any cheese?' he asked."),
          choices: [
            C('🧀', 'a', 'Donar-li formatge', 'Darle queso', 'Give him cheese'),
            C('🍦', 'b', 'Donar-li un gelat', 'Darle un helado', 'Give him ice cream'),
          ],
        },
        a: {
          text: L(
            "L'extraterrestre es va menjar tot el formatge de la nevera. Després es va menjar també el formatge dels veïns! La panxa se li va posar rodona com una pilota.",
            'El extraterrestre se comió todo el queso de la nevera. ¡Después se comió también el queso de los vecinos! La barriga se le puso redonda como una pelota.',
            "The alien ate all the cheese in the fridge. Then he ate the neighbours' cheese too! His tummy went as round as a ball."),
          choices: 'end',
        },
        b: {
          text: L(
            "L'extraterrestre no havia vist mai cap gelat. El va llepar i els tres ulls se li varen tornar rosa. —Ui, que fred! —va dir, i va començar a tremolar i a riure.",
            'El extraterrestre nunca había visto un helado. Lo lamió y los tres ojos se le volvieron rosas. —¡Brrr, qué frío! —dijo, y empezó a temblar y a reírse.',
            "The alien had never seen ice cream before. He licked it and his three eyes turned pink. 'Brrr, it's cold!' he said, and he started to shiver and giggle."),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            "Tots plegats varen empènyer la nau pizza. Un, dos i tres! La pizza va volar fins a les estrelles. Ara, cada nit, l'extraterrestre els saluda des de la lluna.",
            'Todos juntos empujaron la nave pizza. ¡Una, dos y tres! La pizza voló hasta las estrellas. Ahora, cada noche, el extraterrestre los saluda desde la luna.',
            'Everybody pushed the pizza ship together. One, two, three! The pizza flew up into the stars. Now, every night, the alien waves to them from the moon.'),
        },
        e2: {
          end: true,
          text: L(
            "L'extraterrestre va dormir al llit del ca. Va roncar com una trompeta tota la nit. Al matí, tota la família estava cansada... però molt i molt contenta.",
            'El extraterrestre durmió en la cama del perro. Roncó como una trompeta toda la noche. Por la mañana, toda la familia estaba cansada... pero muy, muy contenta.',
            "The alien slept in the dog's bed. He snored like a trumpet all night long. In the morning the whole family was tired... but very, very happy."),
        },
      },
      choiceSets: {
        end: [
          C('🚀', 'e1', 'Ajudar-lo a tornar a casa', 'Ayudarlo a volver a casa', 'Help him go home'),
          C('🛏️', 'e2', 'Convidar-lo a dormir', 'Invitarlo a dormir', 'Invite him to sleep over'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L("Quants ulls tenia l'extraterrestre?", '¿Cuántos ojos tenía el extraterrestre?', 'How many eyes did the alien have?'),
          options: [L('Tres', 'Tres', 'Three'), L('Dos', 'Dos', 'Two'), L('Cinc', 'Cinco', 'Five')] },
        { q: L('On va aterrar la pizza voladora?', '¿Dónde aterrizó la pizza voladora?', 'Where did the flying pizza land?'),
          options: [L('Al jardí', 'En el jardín', 'In the garden'), L('A la platja', 'En la playa', 'On the beach'), L("A l'escola", 'En la escuela', 'At the school')] },
        { q: L("Què va demanar l'extraterrestre?", '¿Qué pidió el extraterrestre?', 'What did the alien ask for?'),
          options: [L('Formatge', 'Queso', 'Cheese'), L('Un mapa', 'Un mapa', 'A map'), L('Una manta', 'Una manta', 'A blanket')] },
      ],
    },

    {
      id: 'umbrella', level: 'short', icon: '☂️', color: '#3a86ff',
      title: L('El paraigua de la padrina', 'El paraguas de la abuela', "Grandma's Umbrella"),
      nodes: {
        start: {
          text: L(
            "La padrina Rosa té un paraigua lila. Quan plou, l'obre... i vola! Avui plou molt. —Veniu amb mi! —diu la padrina.",
            'La abuela Rosa tiene un paraguas morado. Cuando llueve, lo abre... ¡y vuela! Hoy llueve mucho. —¡Venid conmigo! —dice la abuela.',
            "Grandma Rosa has got a purple umbrella. When it rains, she opens it... and she flies! Today it's raining a lot. 'Come with me!' says Grandma."),
          choices: [
            C('⛰️', 'a', 'Volar a les muntanyes', 'Volar a las montañas', 'Fly to the mountains'),
            C('🌊', 'b', 'Volar a la mar', 'Volar al mar', 'Fly to the sea'),
          ],
        },
        a: {
          text: L(
            "Volen per damunt les muntanyes. Les cabres miren amunt i diuen: —Beeee! Una cabra salta molt alt i s'agafa a la sabata de la padrina. Ara són tres viatgers!",
            'Vuelan por encima de las montañas. Las cabras miran hacia arriba y dicen: —¡Beeee! Una cabra salta muy alto y se agarra al zapato de la abuela. ¡Ahora son tres viajeros!',
            "They fly over the mountains. The goats look up and say, 'Maaa!' One goat jumps very high and grabs Grandma's shoe. Now there are three travellers!"),
          choices: 'end',
        },
        b: {
          text: L(
            "Volen per damunt la mar. Una balena salta fora de l'aigua. XAPLAF! Tothom queda xop, però la padrina riu. —Per això serveixen els paraigües!",
            'Vuelan por encima del mar. Una ballena salta fuera del agua. ¡PLAF! Todos quedan empapados, pero la abuela se ríe. —¡Para eso sirven los paraguas!',
            "They fly over the sea. A whale jumps out of the water. SPLASH! Everybody's soaking wet, but Grandma laughs. 'That's what umbrellas are for!'"),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            'Para de ploure i surt el sol. El paraigua es tanca a poc a poc i aterren suaument al jardí. La padrina fa xocolata calenta per a tothom.',
            'Deja de llover y sale el sol. El paraguas se cierra poco a poco y aterrizan suavemente en el jardín. La abuela hace chocolate caliente para todos.',
            'The rain stops and the sun comes out. The umbrella closes slowly, and they land softly in the garden. Grandma makes hot chocolate for everyone.'),
        },
        e2: {
          end: true,
          text: L(
            'Apareix un arc de Sant Martí enorme. Hi baixen com si fos un tobogan. IUUUHUUU! Aterren al jardí amb els cabells de colors. Ara la padrina té els cabells verds!',
            'Aparece un arcoíris enorme. Bajan por él como si fuera un tobogán. ¡YUJUUU! Aterrizan en el jardín con el pelo de colores. ¡Ahora la abuela tiene el pelo verde!',
            "A huge rainbow appears. They whizz down it like a slide. WHEEEE! They land in the garden with rainbow hair. Now Grandma's hair is green!"),
        },
      },
      choiceSets: {
        end: [
          C('☀️', 'e1', 'Esperar que surti el sol', 'Esperar a que salga el sol', 'Wait for the sun'),
          C('🌈', 'e2', "Baixar per l'arc de Sant Martí", 'Bajar por el arcoíris', 'Slide down the rainbow'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('De quin color és el paraigua de la padrina?', '¿De qué color es el paraguas de la abuela?', "What colour is Grandma's umbrella?"),
          options: [L('Lila', 'Morado', 'Purple'), L('Groc', 'Amarillo', 'Yellow'), L('Vermell', 'Rojo', 'Red')] },
        { q: L('Quan vola el paraigua?', '¿Cuándo vuela el paraguas?', 'When does the umbrella fly?'),
          options: [L('Quan plou', 'Cuando llueve', 'When it rains'), L('Quan neva', 'Cuando nieva', 'When it snows'), L('Quan fa sol', 'Cuando hace sol', 'When it\'s sunny')] },
        { q: L('Com es diu la padrina?', '¿Cómo se llama la abuela?', "What is Grandma's name?"),
          options: [L('Rosa', 'Rosa', 'Rosa'), L('Carme', 'Carmen', 'Carmen'), L('Maria', 'María', 'Maria')] },
      ],
    },

    // ----------------------------------------------------------------- long
    {
      id: 'geganta', level: 'long', icon: '🎈', color: '#3b4ba8',
      title: L("La geganta que tenia por de l'altura", 'La giganta que tenía miedo a las alturas', 'The Giantess Who Was Afraid of Heights'),
      nodes: {
        start: {
          text: L(
            "Na Tonina era la geganta del poble. Era tan alta que veia dins els nius dels ocells. Però tenia un problema: li feia por l'altura! Quan mirava avall, les cames li feien figa.",
            'Tonina era la giganta del pueblo. Era tan alta que veía dentro de los nidos de los pájaros. Pero tenía un problema: ¡le daban miedo las alturas! Cuando miraba abajo, las piernas le temblaban como un flan.',
            "Tonina was the village giantess. She was so tall that she could see inside the birds' nests. But she had a problem: she was afraid of heights! When she looked down, her legs turned to jelly."),
          next: 'p2',
        },
        p2: {
          text: L(
            'El dia de la festa, na Tonina havia de ballar a la plaça. —Ballaré amb els ulls tancats! —va dir. Va fer una passa, dues passes i... XOF! Va posar el peu dins la paella gegant.',
            'El día de la fiesta, Tonina tenía que bailar en la plaza. —¡Bailaré con los ojos cerrados! —dijo. Dio un paso, dos pasos y... ¡CHOF! Metió el pie en la paella gigante.',
            "On the day of the festival, Tonina had to dance in the square. 'I'll dance with my eyes shut!' she said. She took one step, two steps and... SPLOSH! She put her foot in the giant paella."),
          choices: [
            C('@capgros', 'a1', 'Demanar ajuda al capgròs', 'Pedir ayuda al cabezudo', 'Ask Big-Head for help'),
            C('🎈', 'b1', 'Fermar-se globus', 'Atarse globos', 'Tie on some balloons'),
          ],
        },
        a1: {
          text: L(
            'El capgròs era el més petit de la festa, però tenia un cap enorme. —A mi em fan por les formigues —va confessar—. Des d\'aquí baix són grossíssimes! Na Tonina es va posar a riure.',
            'El cabezudo era el más pequeño de la fiesta, pero tenía una cabeza enorme. —A mí me dan miedo las hormigas —confesó—. ¡Desde aquí abajo son grandísimas! Tonina se echó a reír.',
            "Big-Head was the smallest one at the festival, but he had an enormous head. 'I'm afraid of ants,' he said. 'From down here they look huge!' Tonina started to laugh."),
          next: 'a2',
        },
        a2: {
          text: L(
            'El capgròs es va enfilar damunt el cap de na Tonina. —No miris avall. Mira enfora! —li va dir. Na Tonina va veure la mar, una barca i un senyor que dormia dins la barca. Que n\'era, de guapo!',
            'El cabezudo se subió a la cabeza de Tonina. —No mires abajo. ¡Mira a lo lejos! —le dijo. Tonina vio el mar, una barca y un señor que dormía en la barca. ¡Qué bonito era aquello!',
            "Big-Head climbed onto Tonina's head. 'Don't look down. Look far away!' he said. Tonina saw the sea, a boat and a man asleep in the boat. How lovely it was!"),
          choices: 'end',
        },
        b1: {
          text: L(
            "Na Tonina es va fermar cent globus a la cintura. —Així no cauré! —va dir. Però els globus l'estiraven cap amunt. Primer un peu, després l'altre... La geganta volava!",
            'Tonina se ató cien globos a la cintura. —¡Así no me caeré! —dijo. Pero los globos tiraban de ella hacia arriba. Primero un pie, después el otro... ¡La giganta volaba!',
            "Tonina tied a hundred balloons around her waist. 'Now I won't fall!' she said. But the balloons pulled her up. First one foot, then the other... The giantess was flying!"),
          next: 'b2',
        },
        b2: {
          text: L(
            "El capgròs la va agafar per la faldilla. —Amolla els globus d'un en un! Na Tonina va baixar a poc a poc. I llavors se'n va adonar: havia mirat avall tota l'estona, i no havia passat res!",
            'El cabezudo la agarró de la falda. —¡Suelta los globos de uno en uno! Tonina bajó poco a poco. Y entonces se dio cuenta: ¡había mirado abajo todo el rato, y no había pasado nada!',
            "Big-Head caught her by the skirt. 'Let go of the balloons one by one!' Tonina came down little by little. And then she noticed: she had been looking down all the time, and nothing bad had happened!"),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            'Na Tonina va ballar tota la nit, amb el capgròs damunt el cap. Donava voltes i més voltes, i ja no tenia por. Qui es va marejar va ser el capgròs! Va tornar a casa caminant de costat, com un cranc.',
            'Tonina bailó toda la noche, con el cabezudo en la cabeza. Daba vueltas y más vueltas, y ya no tenía miedo. ¡El que se mareó fue el cabezudo! Volvió a casa andando de lado, como un cangrejo.',
            'Tonina danced all night, with Big-Head on top of her head. She went round and round, and she wasn\'t afraid any more. It was Big-Head who got dizzy! He walked home sideways, like a crab.'),
        },
        e2: {
          end: true,
          text: L(
            "Dalt del campanar hi havia un moixet que no sabia baixar. Na Tonina va estirar el braç i el va agafar. —Et fa por l'altura? A mi també! —li va dir fluixet. Des d'aquell dia, el moixet dorm dins la seva butxaca.",
            'En lo alto del campanario había un gatito que no sabía bajar. Tonina estiró el brazo y lo cogió. —¿Te dan miedo las alturas? ¡A mí también! —le dijo bajito. Desde aquel día, el gatito duerme en su bolsillo.',
            "At the top of the bell tower there was a kitten who couldn't get down. Tonina stretched out her arm and picked it up. 'Are you afraid of heights? Me too!' she whispered. From that day on, the kitten slept in her pocket."),
        },
      },
      choiceSets: {
        end: [
          C('🎶', 'e1', 'Tornar a ballar', 'Volver a bailar', 'Dance again'),
          C('@moixet', 'e2', 'Mirar dalt del campanar', 'Mirar en el campanario', 'Look up at the bell tower'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Per què ballava amb els ulls tancats?', '¿Por qué bailaba con los ojos cerrados?', 'Why did she dance with her eyes shut?'),
          options: [L('Per no mirar avall', 'Para no mirar abajo', 'So as not to look down'), L('Perquè tenia son', 'Porque tenía sueño', 'Because she was sleepy'), L('Per fer riure', 'Para hacer reír', 'To make people laugh')] },
        { q: L('On va posar el peu na Tonina?', '¿Dónde metió el pie Tonina?', 'Where did Tonina put her foot?'),
          options: [L('Dins una paella', 'En una paella', 'In a paella'), L('Dins una font', 'En una fuente', 'In a fountain'), L('Dins un niu', 'En un nido', 'In a nest')] },
        { q: L('Què podia veure na Tonina, tan alta?', '¿Qué podía ver Tonina, tan alta?', 'What could Tonina see because she was so tall?'),
          options: [L('Dins els nius', 'Dentro de los nidos', 'Inside the nests'), L('Dins les cases', 'Dentro de las casas', 'Inside the houses'), L('Dins la mar', 'Dentro del mar', 'Inside the sea')] },
      ],
    },

    {
      id: 'fridge', level: 'long', icon: '🧊', color: '#ff9f1c',
      title: L('El misteri de la nevera que parlava', 'El misterio de la nevera que hablaba', 'The Mystery of the Talking Fridge'),
      nodes: {
        start: {
          text: L(
            'A casa de les Mellis passava una cosa molt estranya. Cada nit, a les dotze en punt, algú deia «Hola!» des de la cuina. Una nit, les bessones es varen aixecar sense fer renou, amb les llanternes i la lupa.',
            'En casa de las Mellis pasaba algo muy extraño. Cada noche, a las doce en punto, alguien decía «¡Hola!» desde la cocina. Una noche, las gemelas se levantaron sin hacer ruido, con sus linternas y su lupa.',
            "In the Mellis' house, something very strange was happening. Every night at midnight, someone said 'Hello!' from the kitchen. One night, the twins got out of bed very quietly, with their torches and their magnifying glass."),
          next: 'p2',
        },
        p2: {
          text: L(
            'La cuina estava fosca i silenciosa. De sobte, una veu va sortir de la nevera: —Hola! Tenc gana! Les bessones es varen mirar. Una nevera que parla? Això era impossible... o no?',
            'La cocina estaba oscura y silenciosa. De repente, una voz salió de la nevera: —¡Hola! ¡Tengo hambre! Las gemelas se miraron. ¿Una nevera que habla? Eso era imposible... ¿o no?',
            "The kitchen was dark and silent. Suddenly, a voice came from the fridge: 'Hello! I'm hungry!' The twins looked at each other. A talking fridge? That was impossible... or was it?"),
          choices: [
            C('🚪', 'a1', 'Obrir la nevera', 'Abrir la nevera', 'Open the fridge'),
            C('🔦', 'b1', 'Mirar darrere la nevera', 'Mirar detrás de la nevera', 'Look behind the fridge'),
          ],
        },
        a1: {
          text: L(
            'Varen obrir la porta molt a poc a poc. A dins, entre la llet i els iogurts, hi havia un lloro! Era verd i groc, i tenia un tros de formatge enorme al bec.',
            'Abrieron la puerta muy despacio. Dentro, entre la leche y los yogures, ¡había un loro! Era verde y amarillo, y tenía un trozo enorme de queso en el pico.',
            'They opened the door very slowly. Inside, between the milk and the yogurts, there was a parrot! It was green and yellow, and it had a big piece of cheese in its beak.'),
          next: 'a2',
        },
        a2: {
          text: L(
            '—Hola! Tenc gana! —va repetir el lloro. Era en Paco, el lloro dels veïns. Cada nit entrava volant per la finestra per menjar un mos de mitjanit.',
            '—¡Hola! ¡Tengo hambre! —repitió el loro. Era Paco, el loro de los vecinos. Cada noche entraba volando por la ventana para buscar una merienda de medianoche.',
            "'Hello! I'm hungry!' said the parrot again. It was Paco, the neighbours' parrot. Every night he flew in through the window to look for a midnight snack."),
          choices: 'end',
        },
        b1: {
          text: L(
            'Darrere la nevera hi havia un forat petit a la paret. Del forat sortia una veueta molt fina. Les bessones hi varen enfocar les llanternes i varen veure dos ulls brillants.',
            'Detrás de la nevera había un agujero pequeño en la pared. Del agujero salía una vocecita muy fina. Las gemelas apuntaron con sus linternas y vieron dos ojos brillantes.',
            'Behind the fridge there was a little hole in the wall. A tiny voice was coming out of the hole. The twins pointed their torches and saw two shiny eyes.'),
          next: 'b2',
        },
        b2: {
          text: L(
            'Era un ratolí amb un telèfon de joguina! Estava jugant a un joc: deia «Hola!» i després s\'amagava. Reia tant que li tremolaven els bigotis.',
            '¡Era un ratón con un teléfono de juguete! Estaba jugando a un juego: decía «¡Hola!» y luego se escondía. Se reía tanto que le temblaban los bigotes.',
            "It was a mouse with a toy telephone! He was playing a game: he said 'Hello!' and then hid. He laughed so much that his whiskers shook."),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            "Les bessones es varen asseure a terra i varen compartir unes galetes amb el seu amic nou. Varen prometre guardar el secret. Des d'aquella nit, cada divendres hi ha una festa de mitjanit a la cuina.",
            'Las gemelas se sentaron en el suelo y compartieron unas galletas con su nuevo amigo. Prometieron guardar el secreto. Desde aquella noche, cada viernes hay una fiesta de medianoche en la cocina.',
            'The twins sat on the floor and shared some biscuits with their new friend. They promised to keep the secret. Since that night, there has been a midnight party in the kitchen every Friday.'),
        },
        e2: {
          end: true,
          text: L(
            'Les bessones varen cridar: —Mama! Papa! Els pares varen entrar corrents a la cuina en pijama. El pare va relliscar amb una pell de plàtan i va caure de cul. Tothom va riure, fins i tot el petit visitant.',
            'Las gemelas gritaron: —¡Mamá! ¡Papá! Sus padres entraron corriendo en la cocina en pijama. Papá resbaló con una piel de plátano y se cayó de culo. Todos se rieron, incluso el pequeño visitante.',
            "The twins shouted: 'Mum! Dad!' Their parents ran into the kitchen in their pyjamas. Dad slipped on a banana skin and landed on his bottom. Everybody laughed, even the little visitor."),
        },
      },
      choiceSets: {
        end: [
          C('🍪', 'e1', 'Fer-se amigues', 'Hacerse amigas', 'Make friends'),
          C('📣', 'e2', 'Despertar els pares', 'Despertar a los padres', 'Wake up Mum and Dad'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Quan se sentia la veu a la cuina?', '¿Cuándo se oía la voz en la cocina?', 'When did someone say hello in the kitchen?'),
          options: [L('A mitjanit', 'A medianoche', 'At midnight'), L("A l'hora de dinar", 'A la hora de comer', 'At lunchtime'), L('Al matí', 'Por la mañana', 'In the morning')] },
        { q: L('Què duien les bessones quan es varen aixecar?', '¿Qué llevaban las gemelas cuando se levantaron?', 'What did the twins take when they got up?'),
          options: [L('Les llanternes i la lupa', 'Las linternas y la lupa', 'Torches and a magnifying glass'), L('Un paraigua', 'Un paraguas', 'An umbrella'), L('Una pilota', 'Una pelota', 'A ball')] },
        { q: L('Què deia la veu de la nevera?', '¿Qué decía la voz de la nevera?', 'What did the voice in the fridge say?'),
          options: [L('Que tenia gana', 'Que tenía hambre', 'That it was hungry'), L('Que tenia fred', 'Que tenía frío', 'That it was cold'), L('Que tenia son', 'Que tenía sueño', 'That it was sleepy')] },
      ],
    },

    {
      id: 'robot', level: 'long', icon: '🤖', color: '#2ec4b6',
      title: L('El robot que no sabia ballar', 'El robot que no sabía bailar', "The Robot Who Couldn't Dance"),
      nodes: {
        start: {
          text: L(
            'En una escola plena de robots, hi havia un robot petit que es deia Bolt. En Bolt sabia comptar fins a un milió i escriure qualsevol paraula del món. Però hi havia una cosa que no sabia fer: ballar.',
            'En una escuela llena de robots, había un robot pequeño que se llamaba Bolt. Bolt sabía contar hasta un millón y escribir cualquier palabra del mundo. Pero había una cosa que no sabía hacer: bailar.',
            "In a school full of robots, there was a little robot called Bolt. Bolt could count to a million and spell any word in the world. But there was one thing he couldn't do: dance."),
          next: 'p2',
        },
        p2: {
          text: L(
            'Divendres hi havia una gran festa amb música i llums. Tots els robots ballaven. En Bolt va intentar moure els braços, però varen fer BIP, CLANC, CLONC! i va caure a terra.',
            'El viernes había una gran fiesta con música y luces. Todos los robots bailaban. Bolt intentó mover los brazos, pero hicieron ¡BIP, CLANC, CLONC! y se cayó al suelo.',
            'On Friday there was a big party with music and lights. All the robots were dancing. Bolt tried to move his arms, but they went BEEP, CLANK, CLONK! and he fell over.'),
          choices: [
            C('🐱', 'a1', 'Practicar amb la moixa', 'Practicar con la gata', 'Practise with the cat'),
            C('🔧', 'b1', 'Arreglar-se les cames', 'Arreglarse las piernas', 'Fix his legs'),
          ],
        },
        a1: {
          text: L(
            'En Bolt va anar a casa i va demanar ajuda a la seva moixa, na Nina. Na Nina saltava, rodolava i bellugava la cua. En Bolt la imitava. Saltava, rodolava i bellugava un cable que no sabia que tenia!',
            'Bolt fue a casa y le pidió ayuda a su gata, Nina. Nina saltaba, rodaba y movía la cola. Bolt la imitaba. ¡Saltaba, rodaba y movía un cable que no sabía que tenía!',
            "Bolt went home and asked his cat, Nina, for help. Nina jumped, rolled and wiggled her tail. Bolt copied her. He jumped, rolled and wiggled a cable he didn't know he had!"),
          next: 'a2',
        },
        a2: {
          text: L(
            "Varen practicar cada horabaixa. Al principi, en Bolt va rompre un llum i dos plats. Però a poc a poc, els seus moviments es varen tornar suaus, com els d'una moixa que persegueix una papallona.",
            'Practicaron todas las tardes. Al principio, Bolt rompió una lámpara y dos platos. Pero poco a poco, sus movimientos se volvieron suaves, como los de una gata que persigue una mariposa.',
            'They practised every afternoon. At first, Bolt broke a lamp and two plates. But little by little, his moves became smooth, like a cat chasing a butterfly.'),
          choices: 'end',
        },
        b1: {
          text: L(
            "En Bolt va obrir la caixa d'eines i va trobar una llauna d'oli. Se'n va posar un poc als genolls, un poc als colzes i un poc al nas, per si de cas.",
            'Bolt abrió su caja de herramientas y encontró una lata de aceite. Se puso un poco en las rodillas, un poco en los codos y un poco en la nariz, por si acaso.',
            'Bolt opened his toolbox and found a can of oil. He put a little on his knees, a little on his elbows, and a little on his nose, just in case.'),
          next: 'b2',
        },
        b2: {
          text: L(
            'Ara tenia les cames molt i molt relliscoses. Quan va intentar caminar, va lliscar per tota la cuina com un patinador sobre gel. ZUUUM! —Ei, això és divertit! —va dir en Bolt.',
            'Ahora tenía las piernas muy, muy resbaladizas. Cuando intentó caminar, se deslizó por toda la cocina como un patinador sobre hielo. ¡ZUUUM! —¡Eh, esto es divertido! —dijo Bolt.',
            "Now his legs were very, very slippery. When he tried to walk, he slid across the kitchen like an ice skater. ZOOOM! 'Hey, this is fun!' said Bolt."),
          choices: 'end',
        },
        e1: {
          end: true,
          text: L(
            'En Bolt va tornar a la festa amb un gran somriure. Ballava tan bé que tots els robots varen fer una rotllana al seu voltant. Fins i tot la mestra, una robot vella i rondinaire, es va posar a ballar.',
            'Bolt volvió a la fiesta con una gran sonrisa. Bailaba tan bien que todos los robots hicieron un corro a su alrededor. Incluso la maestra, una robot vieja y gruñona, se puso a bailar.',
            'Bolt went back to the party with a big smile. He danced so well that all the robots made a circle around him. Even the teacher, a grumpy old robot, started to dance.'),
        },
        e2: {
          end: true,
          text: L(
            'En Bolt es va apuntar al gran concurs de ball. No va guanyar el primer premi. Va guanyar el premi al ball més divertit! I per a en Bolt, aquest era el millor premi del món.',
            'Bolt se apuntó al gran concurso de baile. No ganó el primer premio. ¡Ganó el premio al baile más divertido! Y para Bolt, ese era el mejor premio del mundo.',
            "Bolt entered the big dance competition. He didn't win first prize. He won the prize for the funniest dance! And for Bolt, that was the best prize in the world."),
        },
      },
      choiceSets: {
        end: [
          C('🎶', 'e1', 'Tornar a la festa', 'Volver a la fiesta', 'Go back to the party'),
          C('🏆', 'e2', 'Apuntar-se al concurs de ball', 'Apuntarse al concurso de baile', 'Enter the dance contest'),
        ],
      },
      // one of these at the end of each reading, in turn: all about the start of the story
      questions: [
        { q: L('Què no sabia fer en Bolt?', '¿Qué no sabía hacer Bolt?', "What couldn't Bolt do?"),
          options: [L('Ballar', 'Bailar', 'Dance'), L('Comptar', 'Contar', 'Count'), L('Escriure paraules', 'Escribir palabras', 'Spell words')] },
        { q: L('Fins a quin número sabia comptar en Bolt?', '¿Hasta qué número sabía contar Bolt?', 'How high could Bolt count?'),
          options: [L('Fins a un milió', 'Hasta un millón', 'To a million'), L('Fins a cent', 'Hasta cien', 'To a hundred'), L('Fins a deu', 'Hasta diez', 'To ten')] },
        { q: L('Què li va passar a en Bolt quan va moure els braços?', '¿Qué le pasó a Bolt cuando movió los brazos?', 'What happened when Bolt moved his arms?'),
          options: [L('Va caure a terra', 'Se cayó al suelo', 'He fell over'), L('Es va adormir', 'Se durmió', 'He fell asleep'), L('Va volar', 'Voló', 'He flew')] },
      ],
    },
  ];
})();
