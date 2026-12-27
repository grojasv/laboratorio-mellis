// "Bons amics": what happens in each story of the yard, and what each feeling is called. How it is acted out is in plays.js.
// No hearts here: a wrong choice shows what happens and how the friend feels, she takes time back and chooses again.
// Nobody is the bad one, and what does not work is always a slip that real children make.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  // the = name with the Catalan article; f = feminine (for "trista / trist")
  const KIDS = {
    nur: { f: true, the: L('na Nur', 'Nur', 'Nur') },
    jan: { f: false, the: L('en Jan', 'Jan', 'Jan') },
    laia: { f: true, the: L('na Laia', 'Laia', 'Laia') },
    biel: { f: false, the: L('en Biel', 'Biel', 'Biel') },
    aina: { f: true, the: L("n'Aina", 'Aina', 'Aina') },
    pol: { f: false, the: L('en Pol', 'Pol', 'Pol') },
    martina: { f: true, the: L('na Martina', 'Martina', 'Martina') },
    luka: { f: false, the: L('en Luka', 'Luka', 'Luka') },
    marc: { f: false, the: L('en Marc', 'Marc', 'Marc') },
    bel: { f: true, the: L('na Bel', 'Bel', 'Bel') },
    samir: { f: false, the: L('en Samir', 'Samir', 'Samir') },
    tomeu: { f: false, the: L('en Tomeu', 'Tomeu', 'Tomeu') },
    lin: { f: true, the: L('na Lin', 'Lin', 'Lin') },
    nil: { f: false, the: L('en Nil', 'Nil', 'Nil') },
    toni: { f: false, the: L('en Toni', 'Toni', 'Toni') },
    neus: { f: true, the: L('na Neus', 'Neus', 'Neus') },
    sira: { f: true, the: L('na Sira', 'Sira', 'Sira') },
    guiem: { f: false, the: L('en Guiem', 'Guiem', 'Guiem') },
  };

  // adj: [masculine, feminine]; who: the question of the mission, with the noun, so the grammar never gives the answer away;
  // me: what somebody who feels it says, [masculine, feminine]; near: feelings that look too much like it to stand side by side
  const FEELINGS = {
    happy: { color: '#ffd23f', adj: { ca: ['content', 'contenta'], es: ['contento', 'contenta'], en: ['happy', 'happy'] }, near: ['proud', 'relieved'],
      who: L('Qui sent alegria?', '¿Quién siente alegría?', 'Who feels happy?'),
      me: [L('Estic content: avui jugam plegats!', 'Estoy contento: ¡hoy jugamos juntos!', "I'm happy: we're playing together today!"), L('Estic contenta: avui jugam plegats!', 'Estoy contenta: ¡hoy jugamos juntos!', "I'm happy: we're playing together today!")] },
    sad: { color: '#5bc0eb', adj: { ca: ['trist', 'trista'], es: ['triste', 'triste'], en: ['sad', 'sad'] }, near: ['shy'],
      who: L('Qui sent tristesa?', '¿Quién siente tristeza?', 'Who feels sad?'),
      me: [L('Estic trist: he perdut el meu peluix.', 'Estoy triste: he perdido mi peluche.', "I'm sad: I've lost my teddy."), L('Estic trista: he perdut el meu peluix.', 'Estoy triste: he perdido mi peluche.', "I'm sad: I've lost my teddy.")] },
    angry: { color: '#e5383b', adj: { ca: ['enfadat', 'enfadada'], es: ['enfadado', 'enfadada'], en: ['angry', 'angry'] }, near: ['jealous'],
      who: L('Qui sent ràbia?', '¿Quién siente rabia?', 'Who feels angry?'),
      me: [L("Estic enfadat: m'han pres el lloc!", 'Estoy enfadado: ¡me han quitado el sitio!', "I'm angry: somebody's taken my place!"), L("Estic enfadada: m'han pres el lloc!", 'Estoy enfadada: ¡me han quitado el sitio!', "I'm angry: somebody's taken my place!")] },
    scared: { color: '#9b5de5', adj: { ca: ['espantat', 'espantada'], es: ['asustado', 'asustada'], en: ['scared', 'scared'] }, near: ['nervous'],
      who: L('Qui té por?', '¿Quién tiene miedo?', 'Who feels scared?'),
      me: [L('Estic espantat: he sentit un tro molt fort!', 'Estoy asustado: ¡he oído un trueno muy fuerte!', "I'm scared: I heard loud thunder!"), L('Estic espantada: he sentit un tro molt fort!', 'Estoy asustada: ¡he oído un trueno muy fuerte!', "I'm scared: I heard loud thunder!")] },
    proud: { color: '#ff9f1c', adj: { ca: ['orgullós', 'orgullosa'], es: ['orgulloso', 'orgullosa'], en: ['proud', 'proud'] }, near: ['happy'],
      who: L('Qui sent orgull?', '¿Quién siente orgullo?', 'Who feels proud?'),
      me: [L('Estic orgullós: ho he fet tot sol!', 'Estoy orgulloso: ¡lo he hecho yo solo!', "I'm proud: I did it by myself!"), L('Estic orgullosa: ho he fet tota sola!', 'Estoy orgullosa: ¡lo he hecho yo sola!', "I'm proud: I did it by myself!")] },
    shy: { color: '#ff6fb5', adj: { ca: ['empegueït', 'empegueïda'], es: ['avergonzado', 'avergonzada'], en: ['embarrassed', 'embarrassed'] }, near: ['sad'],
      who: L('Qui sent vergonya?', '¿Quién siente vergüenza?', 'Who feels embarrassed?'),
      me: [L('Estic empegueït: tothom em mira.', 'Estoy avergonzado: todos me miran.', "I'm embarrassed: everybody is looking at me."), L('Estic empegueïda: tothom em mira.', 'Estoy avergonzada: todos me miran.', "I'm embarrassed: everybody is looking at me.")] },
    jealous: { color: '#3fb36b', adj: { ca: ['gelós', 'gelosa'], es: ['celoso', 'celosa'], en: ['jealous', 'jealous'] }, near: ['angry'],
      who: L('Qui té gelosia?', '¿Quién tiene celos?', 'Who feels jealous?'),
      me: [L('Estic gelós: jo també hi vull jugar!', 'Estoy celoso: ¡yo también quiero jugar!', "I'm jealous: I want to play too!"), L('Estic gelosa: jo també hi vull jugar!', 'Estoy celosa: ¡yo también quiero jugar!', "I'm jealous: I want to play too!")] },
    nervous: { color: '#4a7bd8', adj: { ca: ['nerviós', 'nerviosa'], es: ['nervioso', 'nerviosa'], en: ['nervous', 'nervous'] }, near: ['scared'],
      who: L('Qui té nervis?', '¿Quién tiene nervios?', 'Who feels nervous?'),
      me: [L('Estic nerviós: ara em toca sortir a mi.', 'Estoy nervioso: ahora me toca salir a mí.', "I'm nervous: it's my turn now."), L('Estic nerviosa: ara em toca sortir a mi.', 'Estoy nerviosa: ahora me toca salir a mí.', "I'm nervous: it's my turn now.")] },
    relieved: { color: '#2ec4b6', adj: { ca: ['alleujat', 'alleujada'], es: ['aliviado', 'aliviada'], en: ['relieved', 'relieved'] }, near: ['happy'],
      who: L('Qui sent alleujament?', '¿Quién siente alivio?', 'Who feels relieved?'),
      me: [L('Estic alleujat: uf, ja ha passat!', 'Estoy aliviado: ¡uf, ya ha pasado!', "I'm relieved: phew, it's over!"), L('Estic alleujada: uf, ja ha passat!', 'Estoy aliviada: ¡uf, ya ha pasado!', "I'm relieved: phew, it's over!")] },
  };
  const C = (ok, t, res) => ({ ok, t, res });

  // A story: text (acted out first), choices (the first one mends it; they are shuffled), end (what she takes with her).
  // Every text is two short sentences at most: it floats over the scene, and she has to look at the faces, not read.
  // Each story has its own friend: 18 stories, 18 friends for the tree (their order is for ever: it is how the hearts are saved).
  // crowd: who stands about in the mission, and ask: which of them she looks for (never two feelings that are `near`).
  // feel: what the friend feels at the beginning; after: what they feel once it is mended. calm: the hedgehog is at hand in this story.
  const LESSONS = [
    { id: 1, name: L('Fixa-t\'hi bé', 'Fíjate bien', 'Look closely'), spot: 'bench', crowd: ['sad', 'happy', 'angry', 'scared'], ask: ['sad', 'scared', 'angry'],
      stories: [
        { id: 'nur', e: ['🤝', '👋', '⏳'], kid: 'nur', place: 'pati', name: L('Una nina nova', 'Una niña nueva', 'A new girl'),
          text: L("Na Nur és nova a classe. A l'hora del pati està tota sola.", 'Nur es nueva en clase. En el recreo está sola.', 'Nur is new in our class. At playtime she\'s all alone.'),
          feel: { mood: 'sad', others: ['proud', 'angry'] },
          choices: [
            C(true, L('La convid a jugar amb nosaltres', 'La invito a jugar con nosotros', 'Invite her to play with us'), L('Na Nur somriu. Ja teniu una amiga nova!', 'Nur sonríe. ¡Ya tenéis una amiga nueva!', 'Nur smiles. Now you have a new friend!')),
            C(false, L('Li dic hola i me\'n vaig a jugar', 'Le digo hola y me voy a jugar', 'Say hello and run off to play'), L("Per un moment s'ha animat. Ara torna a estar sola.", 'Por un momento se ha animado. Ahora vuelve a estar sola.', 'For a moment she cheered up. Now she\'s alone again.')),
            C(false, L('Esper que m\'ho demani ella', 'Espero a que me lo pida ella', 'Wait for her to ask me'), L("Na Nur no s'atreveix a demanar-ho. El primer dia costa molt!", 'Nur no se atreve a pedirlo. ¡El primer día cuesta mucho!', "Nur doesn't dare to ask. The first day is hard!")),
          ],
          end: L('Convidar algú que està sol és ser un bon amic!', '¡Invitar a alguien que está solo es ser un buen amigo!', 'Inviting someone who is alone is what good friends do!') },
        { id: 'jan', e: ['🩹', '🤷', '😂'], kid: 'jan', place: 'pista', name: L('Quina caiguda!', '¡Vaya caída!', 'What a fall!'),
          text: L('En Jan corre, cau i es fa mal al genoll.', 'Jan corre, se cae y se hace daño en la rodilla.', 'Jan is running. He falls and hurts his knee.'),
          choices: [
            C(true, L("L'ajud a aixecar-se i avís la mestra", 'Le ayudo a levantarse y aviso a la maestra', 'Help him up and tell the teacher'), L('En Jan diu: «Gràcies!» Ja no li fa tant de mal.', 'Jan dice: «¡Gracias!» Ya no le duele tanto.', 'Jan says: “Thank you!” It hurts less already.')),
            C(false, L('Li dic: «No ha estat res!»', 'Le digo: «¡No ha sido nada!»', 'Tell him: “You\'re all right!”'), L('Però a en Jan sí que li fa mal. Es pensa que ningú no el creu.', 'Pero a Jan sí que le duele. Piensa que nadie le cree.', 'But it does hurt. Jan thinks nobody believes him.')),
            C(false, L('Ric: quina caiguda més graciosa!', 'Me río: ¡qué caída más graciosa!', 'Laugh: what a funny fall!'), L('Tothom riu. En Jan té mal i, a més, està empegueït.', 'Todos se ríen. A Jan le duele y, además, está avergonzado.', 'Everybody laughs. Jan is hurt and embarrassed too.')),
          ],
          end: L("Quan algú es fa mal, l'ajudam i cercam un adult.", 'Cuando alguien se hace daño, le ayudamos y buscamos a un adulto.', 'When someone gets hurt, we help and find a grown-up.') },
        { id: 'laia', e: ['🥪', '☝️', '😋'], kid: 'laia', place: 'menjador', name: L('Sense berenar', 'Sin bocadillo', 'No snack'),
          text: L("Na Laia s'ha deixat el berenar a casa. Té molta gana!", 'Laia se ha dejado el bocadillo en casa. ¡Tiene mucha hambre!', 'Laia has left her snack at home. She\'s so hungry!'),
          choices: [
            C(true, L('Compartesc un poc del meu', 'Comparto un poco del mío', 'Share some of mine'), L('Na Laia està contentíssima. Compartit, encara és més bo!', 'Laia está contentísima. ¡Compartido está aún más rico!', 'Laia is so happy. Shared food tastes even better!')),
            C(false, L("Li dic: «Demà no te'l deixis!»", 'Le digo: «¡Mañana no te lo dejes!»', 'Tell her: “Don\'t forget it tomorrow!”'), L('És un bon consell. Però avui na Laia continua tenint gana.', 'Es un buen consejo. Pero hoy Laia sigue teniendo hambre.', 'That\'s good advice. But today Laia is still hungry.')),
            C(false, L('Menj davant ella sense dir res', 'Como delante de ella sin decir nada', 'Eat in front of her and say nothing'), L('Na Laia et mira amb gana. Se sent ben trista.', 'Laia te mira con hambre. Se siente muy triste.', 'Laia watches you hungrily. She feels very sad.')),
          ],
          end: L('Compartir fa feliços els altres... i a nosaltres també!', 'Compartir hace felices a los demás... ¡y a nosotros también!', 'Sharing makes others happy... and us too!') },
      ] },

    { id: 2, name: L('És just?', '¿Es justo?', 'Is it fair?'), spot: 'swing', crowd: ['angry', 'happy', 'sad', 'nervous'], ask: ['angry', 'sad', 'happy'],
      stories: [
        { id: 'swing', e: ['🔄', '✋', '👀'], kid: 'biel', place: 'parc', name: L('Un gronxador per a dos', 'Un columpio para dos', 'One swing for two'),
          text: L('Només hi ha un gronxador. En Biel i tu el voleu alhora.', 'Solo hay un columpio. Biel y tú lo queréis a la vez.', 'There\'s only one swing. You and Biel both want it.'),
          choices: [
            C(true, L('Feim torns: una estona cadascú', 'Hacemos turnos: un rato cada uno', 'Take turns: a few minutes each'), L('Primer en Biel, després tu. Tots dos us ho passau bé!', 'Primero Biel, después tú. ¡Los dos os lo pasáis bien!', 'First Biel, then you. You both have fun!')),
            C(false, L('Hi puj primer i no en baix', 'Me subo primero y no me bajo', 'Get on first and stay on'), L("En Biel s'espera i s'espera... i s'enfada molt.", 'Biel espera y espera... y se enfada mucho.', 'Biel waits and waits... and gets very angry.')),
            C(false, L("Dic: «L'he vist jo primer!»", 'Digo: «¡Lo he visto yo primero!»', 'Say: “I saw it first!”'), L('Tots dos estirau el gronxador. I no es gronxa ningú!', 'Los dos tiráis del columpio. ¡Y no se columpia nadie!', 'You both pull at the swing. And nobody gets to swing!')),
          ],
          end: L('Fent torns, tothom juga!', '¡Con turnos, todos juegan!', 'When we take turns, everyone plays!') },
        { id: 'cookies', e: ['🍪', '😋', '🏃'], kid: 'aina', place: 'casa', name: L('Sis galetes', 'Seis galletas', 'Six biscuits'),
          text: L("Teniu sis galetes per a tres: n'Aina, en Pol i tu.", 'Tenéis seis galletas para tres: Aina, Pol y tú.', 'There are six biscuits for three: Aina, Pol and you.'),
          choices: [
            C(true, L('Dues per a cadascú', 'Dos para cada uno', 'Two for each of us'), L('Dues, dues i dues: és just! Tots tres estau contents.', 'Dos, dos y dos: ¡es justo! Los tres estáis contentos.', 'Two, two and two: that\'s fair! All three of you are happy.')),
            C(false, L('Quatre per a mi i una per a cada amic', 'Cuatro para mí y una para cada amigo', 'Four for me and one for each friend'), L("N'Aina i en Pol diuen: «No és just!» I tenen raó.", 'Aina y Pol dicen: «¡No es justo!» Y tienen razón.', 'Aina and Pol say: “That\'s not fair!” And they\'re right.')),
            C(false, L('Qui és més ràpid, en menja més', 'El más rápido come más', 'The fastest eats the most'), L("En Pol n'agafa quatre, i tu dues. N'Aina es queda sense!", 'Pol coge cuatro, y tú dos. ¡Aina se queda sin nada!', 'Pol grabs four and you grab two. Aina gets none!')),
          ],
          end: L('Repartir a parts iguals és ser just.', 'Repartir a partes iguales es ser justo.', 'It\'s fair when everyone gets the same.') },
        { id: 'game', calm: true, e: ['🎲', '🤫', '🙅'], kid: 'pol', place: 'classe', name: L('Vas perdent', 'Vas perdiendo', 'You\'re losing'),
          text: L('En Pol va guanyant. Podries moure la fitxa quan no mira...', 'Pol va ganando. Podrías mover la ficha cuando no mira...', 'Pol is winning. You could move your piece while he looks away...'),
          choices: [
            C(true, L('Jug net, encara que perdi', 'Juego limpio, aunque pierda', 'Play fair, even if I lose'), L('Avui guanya en Pol. I vol tornar a jugar amb tu!', 'Hoy gana Pol. ¡Y quiere volver a jugar contigo!', 'Today Pol wins. And he wants to play with you again!')),
            C(false, L('Faig trampa quan no mira', 'Hago trampa cuando no mira', "Cheat when he isn't looking"), L("En Pol se n'adona: «Has fet trampa!» Ja no vol jugar més.", 'Pol se da cuenta: «¡Has hecho trampa!» Ya no quiere jugar más.', 'Pol notices: “You cheated!” He doesn\'t want to play any more.')),
            C(false, L('Dic que ja no vull jugar', 'Digo que ya no quiero jugar', 'Say I don\'t want to play any more'), L('En Pol es queda sol, amb el joc a mitges.', 'Pol se queda solo, con el juego a medias.', 'Pol is left alone with half a game.')),
          ],
          end: L('Jugar net és més important que guanyar.', 'Jugar limpio es más importante que ganar.', 'Playing fair matters more than winning.') },
      ] },

    { id: 3, name: L('Quan ens enfadam', 'Cuando nos enfadamos', 'When we get angry'), spot: 'table', crowd: ['angry', 'relieved', 'proud', 'shy', 'nervous'], ask: ['angry', 'shy', 'relieved'],
      stories: [
        { id: 'water', e: ['🌬️', '💦', '📢'], kid: 'marc', place: 'dibuix', calm: true, name: L('El dibuix banyat', 'El dibujo mojado', 'The wet drawing'),
          text: L("En Marc, sense voler, t'ha banyat el dibuix. T'enfades molt!", 'Marc, sin querer, te ha mojado el dibujo. ¡Te enfadas mucho!', 'Marc has spilt water on your drawing by accident. You\'re very angry!'),
          choices: [
            C(true, L('Respir fondo i li dic com em sent', 'Respiro hondo y le digo cómo me siento', 'Take a deep breath and tell him how I feel'), L('En Marc diu: «Em sap molt de greu!» Feis un dibuix nou plegats.', 'Marc dice: «¡Lo siento mucho!» Hacéis un dibujo nuevo juntos.', 'Marc says: “I\'m so sorry!” You make a new drawing together.')),
            C(false, L('Li tir aigua damunt el seu dibuix', 'Le echo agua en su dibujo', 'Pour water on his drawing'), L('Ara hi ha dos dibuixos espatllats. I dos amics tristos.', 'Ahora hay dos dibujos estropeados. Y dos amigos tristes.', 'Now there are two ruined drawings. And two sad friends.')),
            C(false, L('Li peg un crit ben fort', 'Le pego un grito muy fuerte', 'Shout at him really loudly'), L("En Marc s'espanta i plora. No ho havia fet a posta!", 'Marc se asusta y llora. ¡No lo había hecho a propósito!', "Marc gets scared and cries. He didn't do it on purpose!")),
          ],
          end: L("Quan t'enfades, respira i explica-ho amb paraules.", 'Cuando te enfades, respira y explícalo con palabras.', 'When you get angry, breathe and use your words.') },
        { id: 'ball', e: ['🔄', '😤', '🗯️'], kid: 'bel', place: 'gimnas', calm: true, name: L('Pilota o corda?', '¿Pelota o comba?', 'Ball or skipping?'),
          text: L('Na Bel vol jugar a pilota. Tu vols saltar a corda.', 'Bel quiere jugar a la pelota. Tú quieres saltar a la comba.', 'Bel wants to play ball. You want to skip.'),
          choices: [
            C(true, L('Jugam una estona a cada cosa', 'Jugamos un rato a cada cosa', 'Play each game for a while'), L('Primer pilota, després corda. Totes dues contentes!', 'Primero pelota, después comba. ¡Las dos contentas!', 'First ball, then skipping. You\'re both happy!')),
            C(false, L('Si no feim el que jo vull, no jug', 'Si no hacemos lo que yo quiero, no juego', "If we don't do what I want, I won't play"), L("Na Bel se'n va a jugar amb en Jan. Tu et quedes sola.", 'Bel se va a jugar con Jan. Tú te quedas sola.', 'Bel goes off to play with Jan. You\'re left alone.')),
            C(false, L('Discutim fins que una guanyi', 'Discutimos hasta que una gane', 'Argue until one of us wins'), L('Sona el timbre. No heu jugat a res!', 'Suena el timbre. ¡No habéis jugado a nada!', 'The bell rings. You haven\'t played at all!')),
          ],
          end: L("Quan no estam d'acord, cercam una solució per a tots dos.", 'Cuando no estamos de acuerdo, buscamos una solución para los dos.', "When we don't agree, we look for something that suits us both.") },
        { id: 'castle', e: ['🏰', '🏃', '🙈'], kid: 'samir', place: 'platja', name: L("El castell d'arena", 'El castillo de arena', 'The sandcastle'),
          text: L("Sense voler, has trepitjat el castell d'en Samir.", 'Sin querer, has pisado el castillo de Samir.', "You've stepped on Samir's castle by accident."),
          feel: { mood: 'sad', others: ['proud', 'jealous'] },
          choices: [
            C(true, L("Li deman perdó i l'ajud a refer-lo", 'Le pido perdón y le ayudo a rehacerlo', 'Say sorry and help him rebuild it'), L("En Samir diu: «D'acord!» I el castell nou és encara més gran.", 'Samir dice: «¡Vale!» Y el castillo nuevo es aún más grande.', 'Samir says: “All right!” And the new castle is even bigger.')),
            C(false, L("Dic perdó corrents i me'n vaig", 'Pido perdón corriendo y me voy', 'Say a quick sorry and leave'), L('Has dit perdó, però el castell continua romput.', 'Has pedido perdón, pero el castillo sigue roto.', 'You said sorry, but the castle is still broken.')),
            C(false, L('Faig veure que no he estat jo', 'Hago como que no he sido yo', "Pretend it wasn't me"), L("En Samir t'ha vist. S'enfada encara més!", 'Samir te ha visto. ¡Se enfada todavía más!', 'Samir saw you. He gets even angrier!')),
          ],
          end: L('Demanar perdó i ajudar a arreglar-ho ho fa tot més fàcil.', 'Pedir perdón y ayudar a arreglarlo lo hace todo más fácil.', 'Saying sorry and helping to fix it makes everything easier.') },
      ] },

    { id: 4, name: L('Dir-ho o callar?', '¿Decirlo o callar?', 'Tell or keep quiet?'), spot: 'door', crowd: ['scared', 'relieved', 'proud', 'shy', 'angry'], ask: ['scared', 'relieved', 'proud'],
      stories: [
        { id: 'no', e: ['✋', '⬇️', '🐭'], kid: 'tomeu', place: 'parc', calm: true, name: L('No ho vull fer', 'No quiero hacerlo', "I don't want to"),
          text: L('En Tomeu vol que botis des de dalt de tot. A tu et fa por!', 'Tomeu quiere que saltes desde lo más alto. ¡A ti te da miedo!', 'Tomeu wants you to jump from the very top. You\'re scared!'),
          choices: [
            C(true, L('Dic: «No, això no ho vull fer»', 'Digo: «No, eso no quiero hacerlo»', "Say: “No, I don't want to do that”"), L('Ho has dit clar i sense cridar. En Tomeu ho entén!', 'Lo has dicho claro y sin gritar. ¡Tomeu lo entiende!', 'You said it clearly, without shouting. Tomeu understands!')),
            C(false, L('Hi bot, encara que tengui por', 'Salto, aunque tenga miedo', "Jump, even though I'm scared"), L("T'has fet mal. En Tomeu també s'ha espantat!", 'Te has hecho daño. ¡Tomeu también se ha asustado!', 'You got hurt. Tomeu got a fright too!')),
            C(false, L('Dic que no molt fluixet', 'Digo que no muy bajito', 'Say no very quietly'), L("En Tomeu no t'ha sentit. Continua: «Va, va, va!»", 'Tomeu no te ha oído. Sigue: «¡Va, va, va!»', 'Tomeu didn\'t hear you. He keeps saying: “Come on, come on!”')),
          ],
          end: L("Pots dir que no. Un bon amic t'escolta.", 'Puedes decir que no. Un buen amigo te escucha.', 'You can say no. A good friend listens.') },
        { id: 'party', e: ['🤫', '🗣️', '🙅'], kid: 'lin', place: 'passadis', name: L('Una sorpresa', 'Una sorpresa', 'A surprise'),
          text: L("N'Aina i tu preparau una festa per a na Lin. Ella us demana: «De què xerrau?»", 'Aina y tú preparáis una fiesta para Lin. Ella os pregunta: «¿De qué habláis?»', 'You and Aina are planning a party for Lin. She asks: “What are you talking about?”'),
          choices: [
            C(true, L('Dic: «És una sorpresa, demà ho sabràs!»', 'Digo: «Es una sorpresa, ¡mañana lo sabrás!»', "Say: “It's a surprise, you'll see tomorrow!”"), L("I l'endemà... sorpresa! Na Lin està contentíssima.", 'Y al día siguiente... ¡sorpresa! Lin está contentísima.', 'And the next day... surprise! Lin is so happy.')),
            C(false, L('Li ho cont tot', 'Se lo cuento todo', 'Tell her everything'), L("Ja no hi ha sorpresa. N'Aina, que ho preparava, es queda ben trista.", 'Ya no hay sorpresa. Aina, que la preparaba, se queda muy triste.', 'No more surprise. Aina, who was planning it, is very sad.')),
            C(false, L('Dic: «No és cosa teva!»', 'Digo: «¡No es asunto tuyo!»', "Say: “It's none of your business!”"), L('Na Lin es pensa que no la voleu. Se sent trista.', 'Lin piensa que no la queréis. Se siente triste.', "Lin thinks you don't want her. She feels sad.")),
          ],
          end: L('Un secret bo fa il·lusió i dura poc.', 'Un secreto bueno hace ilusión y dura poco.', 'A good secret is exciting and doesn\'t last long.') },
        { id: 'secret', e: ['👩‍🏫', '🤐', '💪'], kid: 'nil', place: 'bus', calm: true, name: L('Un secret que fa mal', 'Un secreto que duele', 'A secret that hurts'),
          text: L('Cada dia un al·lot gran pren el berenar a en Nil. Ell et diu: «No ho contis!»', 'Cada día un chico mayor le quita el bocadillo a Nil. Él te dice: «¡No lo cuentes!»', "Every day a big boy takes Nil's snack. Nil tells you: “Don't tell anyone!”"),
          feel: { mood: 'scared', others: ['proud', 'jealous'] }, after: { mood: 'relieved', others: ['jealous', 'angry'] },
          choices: [
            C(true, L("L'acompany a contar-ho a la mestra", 'Lo acompaño a contárselo a la maestra', 'Go with him to tell the teacher'), L("La mestra us escolta i ho arregla. També ajudarà l'al·lot gran.", 'La maestra os escucha y lo arregla. También ayudará al chico mayor.', 'The teacher listens and sorts it out. She will help the big boy too.')),
            C(false, L('Li promet que no ho diré', 'Le prometo que no lo diré', "Promise I won't tell"), L("L'endemà torna a passar. En Nil encara té més por.", 'Al día siguiente vuelve a pasar. Nil tiene aún más miedo.', 'The next day it happens again. Nil is even more scared.')),
            C(false, L('Hi vaig jo tota sola a renyir-lo', 'Voy yo sola a reñirle', 'Go and tell him off all by myself'), L("L'al·lot gran no et fa cas. Ara teniu por tots dos.", 'El chico mayor no te hace caso. Ahora tenéis miedo los dos.', "The big boy doesn't listen. Now you're both scared.")),
          ],
          end: L('Un secret que fa mal es conta a un adult. No és acusar: és ajudar!', 'Un secreto que duele se cuenta a un adulto. No es acusar: ¡es ayudar!', "If a secret hurts, tell a grown-up. That's not telling tales: it's helping!") },
      ] },

    { id: 5, name: L('Tots hi cabem', 'Cabemos todos', 'Room for everyone'), spot: 'circle', crowd: ['nervous', 'shy', 'proud', 'angry', 'relieved'], ask: ['nervous', 'shy', 'relieved'],
      stories: [
        { id: 'luka', calm: true, e: ['✏️', '📢', '🏃'], kid: 'luka', place: 'pati', name: L('Una altra llengua', 'Otro idioma', 'Another language'),
          text: L("En Luka ve d'un altre país. Et diu una cosa, però no l'entens.", 'Luka viene de otro país. Te dice algo, pero no le entiendes.', "Luka comes from another country. He says something, but you don't understand."),
          feel: { mood: 'nervous', others: ['proud', 'angry'] },
          choices: [
            C(true, L('Li parl amb gests i dibuixos', 'Le hablo con gestos y dibujos', 'Talk with gestures and drawings'), L("Ara us enteneu! I t'ensenya a dir «hola» en la seva llengua.", '¡Ahora os entendéis! Y te enseña a decir «hola» en su idioma.', 'Now you understand each other! And he teaches you his word for “hello”.')),
            C(false, L('Li ho repetesc cridant més fort', 'Se lo repito gritando más', 'Say it again, but louder'), L("En Luka hi sent molt bé! Són les paraules, que no entén.", '¡Luka oye muy bien! Son las palabras lo que no entiende.', "Luka can hear very well! It's the words he doesn't understand.")),
            C(false, L("No l'entenc, i me'n vaig a jugar", 'No le entiendo, y me voy a jugar', "I don't understand, so I go off to play"), L('En Luka es queda sol. Tenia moltes ganes de jugar!', 'Luka se queda solo. ¡Tenía muchas ganas de jugar!', 'Luka is left alone. He really wanted to play!')),
          ],
          end: L("Un somriure s'entén a tot el món!", '¡Una sonrisa se entiende en todo el mundo!', 'Everyone in the world understands a smile!') },
        { id: 'step', e: ['🏠', '👀', '♿'], kid: 'martina', place: 'porxo', name: L("L'escaló", 'El escalón', 'The step'),
          text: L("Jugau a agafar, i la casa és damunt l'escaló. Na Martina no hi pot pujar!", 'Jugáis a pillar, y la casa está en el escalón. ¡Martina no puede subir!', "You're playing tag, and home base is up a step. Martina can't get up there!"),
          choices: [
            C(true, L('Canviam la casa de lloc', 'Cambiamos la casa de sitio', 'Move home base somewhere else'), L('Ara tothom hi arriba! I na Martina va com el vent.', '¡Ahora todos llegan! Y Martina va como el viento.', 'Now everyone can reach it! And Martina is as fast as the wind.')),
            C(false, L('Li dic que miri com jugam', 'Le digo que mire cómo jugamos', 'Tell her to watch us play'), L('Na Martina no volia mirar. Volia jugar!', 'Martina no quería mirar. ¡Quería jugar!', "Martina didn't want to watch. She wanted to play!")),
            C(false, L('Empeny la cadira sense dir-li res', 'Empujo la silla sin decirle nada', 'Push her chair without asking'), L("Na Martina s'enfada. Abans de moure algú, l'hi has de demanar!", 'Martina se enfada. ¡Antes de mover a alguien, hay que preguntarle!', 'Martina gets angry. Always ask before you move someone!')),
          ],
          end: L('Si un joc no és per a tothom, canviam el joc!', 'Si un juego no es para todos, ¡cambiamos el juego!', "If a game isn't for everyone, we change the game!") },
        { id: 'mama', e: ['💛', '😂', '🔁'], kid: 'toni', place: 'classe', name: L('«Mamà!»', '«¡Mamá!»', '“Mum!”'),
          text: L('En Toni crida la mestra, i li surt: «Mamà!» Tota la classe riu.', 'Toni llama a la maestra, y le sale: «¡Mamá!» Toda la clase se ríe.', 'Toni calls the teacher, and out comes: “Mum!” The whole class laughs.'),
          feel: { mood: 'shy', others: ['proud', 'jealous'] },
          choices: [
            C(true, L("Li dic: «A mi també m'ha passat!»", 'Le digo: «¡A mí también me ha pasado!»', 'Tell him: “It happened to me too!”'), L('En Toni respira tranquil. Acabau rient tots dos!', 'Toni respira tranquilo. ¡Acabáis riendo los dos!', 'Toni can breathe again. You both end up laughing!')),
            C(false, L('Jo també ric amb els altres', 'Yo también me río con los demás', 'Laugh along with the others'), L('En Toni es posa ben vermell. Ja no vol tornar a xerrar.', 'Toni se pone muy rojo. Ya no quiere volver a hablar.', "Toni turns bright red. He doesn't want to speak again.")),
            C(false, L('Li dic «mamà» tot el pati', 'Le digo «mamá» todo el recreo', 'Call him “Mum” all playtime'), L("Una broma que es repeteix ja no fa gràcia. En Toni se'n va.", 'Una broma que se repite ya no hace gracia. Toni se va.', "A joke that goes on and on isn't funny. Toni leaves.")),
          ],
          end: L("Tothom s'equivoca. Amb un amic, passa més aviat.", 'Todos nos equivocamos. Con un amigo, se pasa antes.', 'Everyone makes mistakes. With a friend, you get over it sooner.') },
      ] },

    { id: 6, name: L('Coses que sentim', 'Cosas que sentimos', 'Things we feel'), spot: 'stage', crowd: ['jealous', 'nervous', 'proud', 'relieved', 'sad'], ask: ['jealous', 'nervous', 'proud'],
      stories: [
        { id: 'jealous', e: ['👋', '☝️', '⚽'], kid: 'neus', place: 'pista', calm: true, name: L('Na Neus us mira', 'Neus os mira', 'Neus is watching'),
          text: L('Avui jugues molt amb na Nur. Na Neus us mira de lluny.', 'Hoy juegas mucho con Nur. Neus os mira de lejos.', 'Today you\'re playing a lot with Nur. Neus watches from far away.'),
          feel: { mood: 'jealous', others: ['relieved', 'scared'] },
          choices: [
            C(true, L('La crid: «Vine, hi cabem totes tres!»', 'La llamo: «¡Ven, cabemos las tres!»', 'Call her: “Come on, there\'s room for three!”'), L('Na Neus somriu. Tenir una amiga nova no en lleva cap!', 'Neus sonríe. ¡Tener una amiga nueva no quita ninguna!', "Neus smiles. A new friend doesn't take an old one away!")),
            C(false, L('Li dic: «Ets una gelosa!»', 'Le digo: «¡Eres una celosa!»', 'Say: “You\'re so jealous!”'), L("Na Neus ja s'ho passava malament. Ara, a més, està enfadada.", 'Neus ya lo pasaba mal. Ahora, además, está enfadada.', 'Neus already felt bad. Now she\'s angry too.')),
            C(false, L('Continuam jugant i no li dic res', 'Seguimos jugando y no le digo nada', 'Keep playing and say nothing'), L("Na Neus es pensa que ja no la vols. Se'n va ben trista.", 'Neus piensa que ya no la quieres. Se va muy triste.', "Neus thinks you don't like her any more. She walks away sad.")),
          ],
          end: L('Tothom té gelosia a vegades. Jugar plegats la fa petita.', 'Todos tenemos celos a veces. Jugar juntos los hace pequeños.', 'Everyone feels jealous sometimes. Playing together makes it smaller.') },
        { id: 'poem', e: ['🌬️', '⚠️', '🙅'], kid: 'sira', place: 'escenari', calm: true, name: L('El poema', 'El poema', 'The poem'),
          text: L('Na Sira ha de dir un poema davant tothom. Li tremolen les cames!', 'Sira tiene que decir un poema delante de todos. ¡Le tiemblan las piernas!', 'Sira has to say a poem in front of everyone. Her legs are shaking!'),
          feel: { mood: 'nervous', others: ['angry', 'jealous'] }, after: { mood: 'proud', others: ['sad', 'shy'] },
          choices: [
            C(true, L('Respiram plegades, a poc a poc', 'Respiramos juntas, despacio', 'Breathe together, slowly'), L('Na Sira comença fluixet... i ho diu tot! Quins aplaudiments!', 'Sira empieza bajito... ¡y lo dice todo! ¡Qué aplausos!', 'Sira starts softly... and says it all! Everyone claps and claps!')),
            C(false, L("Li dic: «No t'equivoquis, eh?»", 'Le digo: «No te equivoques, ¿eh?»', "Tell her: “Don't get it wrong, OK?”"), L('Ara na Sira només pensa a equivocar-se. Encara tremola més!', 'Ahora Sira solo piensa en equivocarse. ¡Tiembla todavía más!', 'Now Sira only thinks about getting it wrong. She shakes even more!')),
            C(false, L('Li dic que no hi surti', 'Le digo que no salga', "Tell her not to go on"), L("Na Sira es queda asseguda. Li hauria agradat provar-ho.", 'Sira se queda sentada. Le habría gustado intentarlo.', 'Sira stays sitting down. She would have liked to try.')),
          ],
          end: L("Els nervis venen quan una cosa t'importa. Respira i prova-ho!", 'Los nervios vienen cuando algo te importa. ¡Respira e inténtalo!', 'We feel nervous when something matters to us. Breathe and try!') },
        { id: 'whistle', e: ['🤩', '🙄', '😠'], kid: 'guiem', place: 'parc', name: L('En Guiem sap xiular', 'Guiem sabe silbar', 'Guiem can whistle'),
          text: L("En Guiem ha après a xiular. Ve corrents a mostrar-t'ho!", 'Guiem ha aprendido a silbar. ¡Viene corriendo a enseñártelo!', 'Guiem has learnt to whistle. He comes running to show you!'),
          feel: { mood: 'proud', others: ['jealous', 'scared'] },
          choices: [
            C(true, L('Li dic: «Que bé! Com ho fas?»', 'Le digo: «¡Qué bien! ¿Cómo lo haces?»', 'Say: “Wow! How do you do it?”'), L("En Guiem te n'ensenya. Acabau xiulant plegats!", 'Guiem te enseña. ¡Acabáis silbando juntos!', 'Guiem teaches you. You end up whistling together!')),
            C(false, L('Li dic: «Això no és res!»', 'Le digo: «¡Eso no es nada!»', "Say: “That's nothing!”"), L('En Guiem es desinfla com un globus. Volia compartir la seva alegria.', 'Guiem se desinfla como un globo. Quería compartir su alegría.', 'Guiem goes flat like a balloon. He wanted to share his joy.')),
            C(false, L("Jo no en sé, i me'n vaig enfadada", 'Yo no sé, y me voy enfadada', "I can't do it, so I walk off angry"), L('En Guiem es queda sol. No volia fer-te enfadar!', 'Guiem se queda solo. ¡No quería hacerte enfadar!', "Guiem is left alone. He didn't mean to upset you!")),
          ],
          end: L("Quan t'alegres pels altres, hi ha alegria per a tothom!", 'Cuando te alegras por los demás, ¡hay alegría para todos!', "When you're happy for others, there's joy for everyone!") },
      ] },
  ];

  // What the yard, the mirror and the hedgehog that breathes say
  const SAY = {
    title: L('Aprenem: bons amics', 'Aprendemos: buenos amigos', "Let's learn: good friends"),
    unit: L('Bons amics', 'Buenos amigos', 'Good friends'),
    jan: L("Com ajudam en Jan, que s'ha fet mal al genoll?", '¿Cómo ayudamos a Jan, que se ha hecho daño en la rodilla?', 'How can we help Jan with his sore knee?'),
    yard: L('Qui necessita una amiga? Toca un núvol!', '¿Quién necesita una amiga? ¡Toca una nube!', 'Who needs a friend? Tap a cloud!'),
    allDone: L('Quin pati més feliç! Hi pots tornar sempre que vulguis.', '¡Qué patio más feliz! Puedes volver siempre que quieras.', 'What a happy playground! Come back any time.'),
    ask: L('Què fas?', '¿Qué haces?', 'What do you do?'),
    feelAsk: L('Com se sent {the}?', '¿Cómo se siente {the}?', 'How does {the} feel?'),
    feelIs: L('{The} està {adj}.', '{The} está {adj}.', '{The} feels {adj}.'),
    feelWrong: L("A veure... fixa't bé en què li passa.", 'Mmm... fíjate bien en lo que le pasa.', 'Hmm... think about what\'s happening.'),
    rewind: L('Fes tornar el temps enrere i prova una altra cosa!', '¡Echa el tiempo atrás y prueba otra cosa!', 'Turn back time and try something else!'),
    whatIf: L('I si...?', '¿Y si...?', 'What if...?'),
    mission: L('Mira bé les cares i el cos!', '¡Mira bien las caras y el cuerpo!', 'Look closely at faces and bodies!'),
    win: L('Has ajudat els teus amics!', '¡Has ayudado a tus amigos!', 'You helped your friends!'),
    tree: L("L'arbre dels amics", 'El árbol de los amigos', 'The friendship tree'),
    mirror: L('Toca una cara i fes-la tu també!', '¡Toca una cara y hazla tú también!', 'Tap a face, then make it yourself!'),
    calm: L("L'eriçó que respira", 'El erizo que respira', 'The breathing hedgehog'),
    in: L("Agafa aire", 'Coge aire', 'Breathe in'),
    out: L("Treu l'aire a poc a poc", 'Suelta el aire despacio', 'Breathe out slowly'),
    hold: L("Mantén el dit damunt l'eriçó i respira amb ell.", 'Mantén el dedo sobre el erizo y respira con él.', 'Keep your finger on the hedgehog and breathe with him.'),
    calmEnd: L("Mira, l'eriçó ja no punxa! I tu, com estàs?", 'Mira, ¡el erizo ya no pincha! Y tú, ¿cómo estás?', 'Look, the hedgehog isn\'t prickly any more! How are you?'),
    better: L('Millor!', '¡Mejor!', 'Better!'),
    more: L('Un poc més', 'Un poco más', 'A little more'),
  };
  window.FRIENDS = { KIDS, FEELINGS, LESSONS, SAY };
})();
