// La impremta boja: the 15 silly books. One book = one drawing (games/press/press-art.js) and a four-line page per language (two in Catalan).
// The four lines tell the four moments of the drawing, in order; each language has its own words and its own spelling to
// practise (never a translation). A round prints one page: the first time it brings the book, the next times a gatecrasher
// into its drawing, and the lines change kind (see `kinds`).
//
//   line(kinds, text, tiles, also)
//   kinds  the ways this line can be worked, one letter each: c cut · b build · g repair (gaps). The first printing uses the
//          first letter, the next one the second, and so on.
// Catalan, the language of the school and of the house, comes first: each book has two Catalan pages that take turns (a list of
// pages instead of a page; any language can have more).
//   text   the right line, with its gaps as [right/wrong/wrong]: 'Es ba[ny/ni]a.' A wrong choice must never make a line that is
//          also right,
//          nor a real word that could fit in a silly page (balla/bala, l'olla/l'ola, room/rum). A c line has no word that may be written both together and apart (tictac, ice cream, hair dryer).
//   tiles  for b: 'a|b|c' in the right order, lower-case; a * in front of the first one means it is already in its place. The
//          capital letter and the final mark are put on by the press, whatever word comes first.
//   also   every other order of the tiles that a teacher would not call wrong (the tiles joined with spaces).
// After any change run: node scripts/press-check.mjs (every order of every b line, every choice of every g line) and read it.
(function () {
  const L = (ca, es, en) => ({ ca, es, en });
  const line = (kinds, text, tiles, also) => ({ kinds, text, tiles: tiles || null, also: also || [] });

  window.PRESS_BOOKS = [
    // ---------- 1: short lines ----------
    { id: 'dog', level: 1, e: '🐶', color: '#e5533b', title: L('El ca i la sabata', 'El perro y el zapato', 'The dog and the shoe'), pages: {
      ca: [
        [
          line('cg', 'El ca té [g/gu]ana.'),
          line('gc', 'Es me[nj/ny]a la sa[b/v]ata.'),
          line('bc', 'La panxa li fa toc-toc.', '*la|panxa|li|fa|toc-toc'),
          line('cg', 'Ara ba[ll/y]a [pel/per el] carrer.'),
        ], [
          line('cg', 'El ca [v/b]ol [b/v]erenar.'),
          line('gc', '[Qu/C]ina sabata tan [b/v]ona!'),
          line('cg', 'Li ba[ll/y]a dins la pan[x/tx]a.'),
          line('bg', 'Fa festa am[b/p] tot el ca[rr/r]er!', '*fa|festa|amb|tot el carrer', ['fa amb tot el carrer festa']),
        ],
      ],
      es: [
        line('gc', 'El perro t[ie/ei]ne ha[mb/nb]re.'),
        line('cg', 'Se [c/qu]ome un [z/c]apato.'),
        line('bc', 'La tripa le hace ruidos.', '*la|tripa|le|hace|ruidos'),
        line('cg', '¡A[ho/o]ra baila en la ca[ll/y]e!'),
      ],
      en: [
        line('cb', 'The dog is hungry.', '*the|dog|is|hungry'),
        line('gc', 'He eats [an/a] old [sh/ch]oe.'),
        line('cg', 'His tu[mm/m]y makes [a/an] noise.'),
        line('bc', 'He can dance on two legs.', '*he|can|dance|on|two legs'),
      ],
    } },
    { id: 'cow', level: 1, e: '🐮', color: '#3a9bdc', title: L('La vaca que vola', 'La vaca voladora', 'The flying cow'), pages: {
      ca: [
        [
          line('gc', '[Qu/C]ina pudor fa la vaca!'),
          line('cg', "Se['n/ en] va dins la ba[ny/ni]era."),
          line('bg', 'Hi [ha/a] bo[mb/nb]olles pertot!', '*hi|ha|bombolles|pertot', ['hi ha pertot bombolles']),
          line('cg', 'Mira, una vaca [al/a el] cel!'),
        ], [
          line('cg', 'La vaca va [b/v]ruta.'),
          line('gc', 'Es ba[ny/ni]a amb sa[b/v]ó.'),
          line('bg', "L'escuma a[rr/r]iba fins [al/a el] sostre.", "*l'escuma|arriba|fins|al|sostre", ["l'escuma fins al sostre arriba"]),
          line('cg', 'Vola di[ns/nts] una bo[mb/nb]olla.'),
        ],
      ],
      es: [
        line('cg', 'La vaca [hue/ue/güe]le mal.'),
        line('gc', 'Se [b/v]aña con ja[b/v]ón.'),
        line('bg', 'La espuma [ll/y]ega [ha/a]sta el techo.', '*la espuma|llega|hasta|el|techo', ['la espuma hasta el techo llega']),
        line('cg', '¡[V/B]uela en una bur[b/v]uja!'),
      ],
      en: [
        line('cg', 'The c[ow/ou] sme[ll/l]s bad.'),
        line('gc', '[Sh/Ch]e has a hot ba[th/f].'),
        line('bg', 'The f[oa/ow]m fills the whole r[oo/ou]m.', '*the foam|fills|the|whole|room'),
        line('cg', '[Sh/S]e flies in a bu[bb/b]le.'),
      ],
    } },
    { id: 'ghost', level: 1, e: '👻', color: '#ff6fb5', title: L('El fantasma rosa', 'El fantasma rosa', 'The pink ghost'), pages: {
      ca: [
        [
          line('cg', 'El fantasma [v/b]a [b/v]rut.'),
          line('bc', 'Es fica dins la rentadora.', '*es|fica|dins|la|rentadora'),
          line('gb', '[G/J]ira amb un mi[tj/tg]ó vermell.', '*gira|amb|un|mitjó|vermell', ['gira amb un vermell mitjó']),
          line('cg', 'Ara [és/es] de color [r/rr]osa!'),
        ], [
          line('cg', '[Qu/C]in fantasma tan [b/v]rut!'),
          line('gc', "Se['n/ en] va a fer bu[g/gu]ada."),
          line('cg', 'El mi[tj/tg]ó deste[ny/ni]eix.'),
          line('bg', 'Ja [és/es] rosa de cap a peus!', '*ja|és|rosa|de cap|a peus', ['ja és de cap a peus rosa']),
        ],
      ],
      es: [
        line('cg', 'El fantasma tiene [b/v]arro.'),
        line('bg', 'Se mete en la la[v/b]adora.', '*se|mete|en|la|lavadora'),
        line('gc', '[G/J]ira con un calcetín [r/rr]ojo.'),
        line('cg', '¡A[ho/o]ra es de color [r/rr]osa!'),
      ],
      en: [
        line('cg', 'The ghost is d[ir/ur]ty.'),
        line('bg', 'He jumps into the wa[sh/ch]ing ma[ch/sh]ine.', '*he|jumps|into|the|washing machine'),
        line('gc', 'He spins wi[th/f] a red so[ck/k].'),
        line('cg', 'N[ow/ou] the ghost is pi[nk/nc]!'),
      ],
    } },
    { id: 'penguin', level: 1, e: '🐧', color: '#2ec4b6', title: L('Festa a la nevera', 'Fiesta en la nevera', 'Party in the fridge'), pages: {
      ca: [
        [
          line('gc', 'El pin[gü/gu/g]í té [c/qu]alor.'),
          line('cg', "S'ama[g/gu]a dins la ne[v/b]era."),
          line('bg', 'Es me[nj/ny]a tots els [g/j]elats.', '*es|menja|tots|els|gelats', ['es menja els gelats tots']),
          line('cg', '[Qu/C]ina festa fan a dins!'),
        ], [
          line('bg', '[Qu/C]ina calor que fa a[v/b]ui!', '*quina|calor|que|fa|avui', ['quina calor que avui fa', 'quina calor avui que fa']),
          line('cg', 'Viu tan[c/qu]at dins la ne[v/b]era.'),
          line('gc', 'No de[ix/x]a cap [g/j]elat.'),
          line('cg', 'Tots els pin[gü/gu/g]ins ba[ll/y]en!'),
        ],
      ],
      es: [
        line('gc', 'El pin[gü/gu/g]ino tiene [c/qu]alor.'),
        line('cg', 'Se es[c/qu]onde en la ne[v/b]era.'),
        line('bg', 'Se come todos los [he/e]lados.', '*se|come|todos|los|helados'),
        line('cg', '¡[Qu/C]é fiesta [ha/a]y dentro!'),
      ],
      en: [
        line('cg', 'The penguin is t[oo/u] hot.'),
        line('bg', 'He hides in [th/d]e fri[dg/j]e.', '*he|hides|in|the|fridge'),
        line('gc', 'He [ea/ee]ts all the lo[ll/l]ies.'),
        line('cg', '[Wh/W]at [a/an] party in there!'),
      ],
    } },
    { id: 'frog', level: 1, e: '🐸', color: '#4fb84c', title: L('La granota amb singlot', 'La rana con hipo', 'The frog with hiccups'), pages: {
      ca: [
        [
          line('cg', 'La granota té [s/c]inglot.'),
          line('gc', 'Bota damunt un ar[br/b]e!'),
          line('bg', 'Ara seu damunt un nú[v/b]ol.', '*ara|seu|damunt un|núvol', ['ara damunt un núvol seu']),
          line('cg', 'I el sol ta[mb/nb]é en té!'),
        ], [
          line('cg', '[Qu/C]in singlot més fort!'),
          line('gc', "La granota pu[j/tj]a a l'ar[br/b]e."),
          line('bg', 'Un altre bot i to[c/qu]a un nú[v/b]ol!', '*un altre bot|i|toca|un|núvol', ['un altre bot i un núvol toca']),
          line('cg', 'A[r/rr]a el sol fa hic, hic, hic!'),
        ],
      ],
      es: [
        line('cg', 'La [r/rr]ana tiene [hi/i]po.'),
        line('gc', 'Salta encima de un á[rb/br]ol.'),
        line('bg', 'A[ho/o]ra toca una nu[b/v]e.', '*ahora|toca|una|nube', ['ahora una nube toca']),
        line('cg', '¡El sol ta[mb/nb/nv]ién tiene [hi/i]po!'),
      ],
      en: [
        line('cg', 'The frog has hi[cc/c]ups.'),
        line('gc', '[Sh/S]e jumps on a tr[ee/ea].'),
        line('bg', 'She lands on [a/an] white cl[ou/ow]d.', '*she|lands|on|a white|cloud'),
        line('cg', 'N[ow/ou] the sun has them t[oo/u]!'),
      ],
    } },

    // ---------- 2: a little longer ----------
    { id: 'snail', level: 2, e: '🐌', color: '#ff9f1c', title: L('El caragol coet', 'El caracol cohete', 'The rocket snail'), pages: {
      ca: [
        [
          line('cg', 'El cara[g/gu]ol a[rr/r]iba tard.'),
          line('gc', "Du un [c/qu]oet a l'es[qu/q]ena."),
          line('cg', 'Adeu, se[ny/ni]or ba[tl/ll]e!'),
          line('bg', 'Cau damunt una [ll/l]etu[g/gu]a!', '*cau|damunt|una|lletuga'),
        ], [
          line('bg', 'El cara[g/gu]ol té molta pre[ss/ç]a.', '*el|caragol|té|molta|pressa', ['el caragol molta pressa té']),
          line('gc', 'Es ferma un [c/qu]oet.'),
          line('cg', 'Avan[ç/ss]a el co[tx/x]e del batle.'),
          line('cg', 'Frena dins una [ll/l]etu[g/gu]a!'),
        ],
      ],
      es: [
        line('bg', 'El cara[c/qu]ol tiene mu[ch/ll]a prisa.', '*el|caracol|tiene|mucha|prisa', ['el caracol mucha prisa tiene']),
        line('gc', 'Se ata un co[he/e]te.'),
        line('cg', '¡Co[rr/r]e más [qu/c]e un coche!'),
        line('cg', 'Ate[rr/r]iza en una lechu[g/gu]a.'),
      ],
      en: [
        line('bg', 'The sn[ai/ae]l is in [a/an] hurry.', '*the|snail|is|in|a hurry'),
        line('gc', 'It puts on [a/an] ro[ck/k]et.'),
        line('cb', 'It goes faster than a car.', '*it|goes|faster|than|a car'),
        line('cg', 'It lands in a gr[ee/ie]n salad.'),
      ],
    } },
    { id: 'dragon', level: 2, e: '🐲', color: '#3fb36b', title: L('El drac torrador', 'El dragón tostador', 'The toast dragon'), pages: {
      ca: [
        [
          line('bg', 'Al dra[c/k] li [c/qu]au el moc.', '*al drac|li|cau|el|moc', ['al drac el moc li cau']),
          line('cg', 'Esternuda fo[c/g] i fu[m/n].'),
          line('gc', '[Ja/Ia] tenim pa to[rr/r]at!'),
          line('cg', '[Qu/C]i [v/b]ol pa amb oli?'),
        ], [
          line('cg', 'El dra[c/k] està [r/rr]efredat.'),
          line('bg', 'Li surt fo[c/g] [pel/per el] nas.', '*li|surt|foc|pel|nas', ['li surt pel nas foc']),
          line('gc', 'To[rr/r]a el pa [del/de el] poble.'),
          line('cg', 'Tot[ho/o]m [v/b]e a berenar!'),
        ],
      ],
      es: [
        line('cg', 'El dra[g/gu]ón está [r/rr]esfriado.'),
        line('bc', 'Le sale fuego por la nariz.', '*le|sale|fuego|por|la nariz', ['le sale por la nariz fuego']),
        line('gc', '[Qu/C]ema el pan del pue[b/v]lo.'),
        line('cg', '¡[Qu/C]é tostadas tan [r/rr]icas!'),
      ],
      en: [
        line('bc', 'The dragon has a cold.', '*the|dragon|has|a|cold'),
        line('cg', 'It sn[ee/ea]zes a big fire.'),
        line('gc', 'It t[oa/ow]sts all [th/d]e bread.'),
        line('cg', '[Wh/W]at [an/a] easy breakfast!'),
      ],
    } },
    { id: 'robot', level: 2, e: '🤖', color: '#7a6ff0', title: L('Sopa de rellotge', 'Sopa de reloj', 'Clock soup'), pages: {
      ca: [
        [
          line('cg', 'El robot [cu/qu]ina una sopa.'),
          line('bg', 'Hi po[s/ss]a un rello[tg/tj]e vell.', '*hi|posa|un|rellotge|vell', ['hi posa un vell rellotge']),
          line('cb', 'La sopa fa tic-tac.', '*la|sopa|fa|tic-tac'),
          line('gc', 'Ring! [És/Es] [ho/o]ra de dinar.'),
        ], [
          line('cg', "El ro[b/v]ot remena l'o[ll/y]a."),
          line('bg', 'Li cau el re[ll/l]o[tg/tj]e a dins.', '*li|cau|el|rellotge|a dins', ['li cau a dins el rellotge']),
          line('cb', 'La sopa fa molt de renou!', '*la sopa|fa|molt|de|renou', ['la sopa molt de renou fa']),
          line('gc', 'A taula, que ja [és/es] [ho/o]ra!'),
        ],
      ],
      es: [
        line('cg', 'El [r/rr]obot co[c/qu]ina una sopa.'),
        line('bg', '[E/He]cha un reloj en la o[ll/y]a.', '*echa|un|reloj|en|la olla', ['echa en la olla un reloj']),
        line('cg', '¡La sopa [ha/a]ce [r/rr]uido!'),
        line('gc', '¿Ya es [ho/o]ra de comer[?/.]'),
      ],
      en: [
        line('cg', 'The robot makes some s[ou/oo]p.'),
        line('bg', 'It drops in [an/a] old clo[ck/k].', '*it|drops|in|an old|clock', ['it drops an old clock in']),
        line('gb', 'The soup s[ay/ai]s tick tock.', '*the|soup|says|tick tock'),
        line('cg', 'Ring! It is time to [ea/ee]t!'),
      ],
    } },
    { id: 'mouse', level: 2, e: '🐭', color: '#5b6ee1', title: L('El ratolí a la lluna', 'El ratón en la luna', 'The mouse on the moon'), pages: {
      ca: [
        [
          line('cg', "L'elefant pu[j/tj]a [al/a el] balancí."),
          line('bg', 'El ratolí surt [v/b]olant cap [al/a el] cel.', '*el ratolí|surt|volant|cap al|cel', ['el ratolí surt cap al cel volant', 'el ratolí volant surt cap al cel', 'el ratolí cap al cel surt volant']),
          line('cg', 'A[rr/r]iba a la [ll/l]una plena.'),
          line('gc', 'Li fa una mo[ss/s]e[g/gu]ada!'),
        ], [
          line('cg', "L'elefant pe[s/ss]a ma[ss/s]a."),
          line('cg', 'El ratolí sur[t/d] dispara[t/d]!'),
          line('bg', 'Ha cai[g/gu]ut damunt la [ll/l]una.', '*ha|caigut|damunt la|lluna'),
          line('gc', 'La lluna [és/es] de forma[tg/tj]e!'),
        ],
      ],
      es: [
        line('bg', 'El elefante su[b/v]e al balan[c/qu]ín.', '*el|elefante|sube|al|balancín', ['el elefante al balancín sube']),
        line('cg', 'El [r/rr]atón sale [v/b]olando.'),
        line('gc', '[Ll/Y]ega [ha/a]sta la luna.'),
        line('cg', '¡[Qu/C]é mordisco le [ha/a] dado!'),
      ],
      en: [
        line('bg', '[An/A] elephant sits on the s[ee/ie]saw.', '*an elephant|sits|on|the|seesaw'),
        line('cg', 'The m[ou/ow]se flies up hi[gh/g].'),
        line('gc', 'It lands on [th/d]e m[oo/u]n.'),
        line('cg', 'It [ea/ee]ts a bit of [ch/sh]eese!'),
      ],
    } },
    { id: 'cat', level: 2, e: '🐱', color: '#e8842a', title: L('El moix i la balena', 'El gato y la ballena', 'The cat and the whale'), pages: {
      ca: [
        [
          line('cg', 'El mo[ix/x] surt a pes[c/qu]ar.'),
          line('gc', 'Treu una sa[b/v]ata mu[ll/y]ada!'),
          line('bg', 'Ara pi[c/qu]a un pe[ix/x] molt gros.', '*ara|pica|un|peix|molt gros', ['ara un peix molt gros pica', 'ara pica un molt gros peix', 'ara un molt gros peix pica']),
          line('cg', 'És una [b/v]alena! [Qu/C]in esglai!'),
        ], [
          line('bg', 'El moix du una ca[ny/ni]a no[v/b]a.', '*el moix|du|una|canya|nova', ['el moix du una nova canya', 'el moix una canya nova du', 'el moix una nova canya du']),
          line('gc', 'Només pes[c/qu]a una sa[b/v]ata.'),
          line('cg', 'Esti[r/rr]a amb molta for[ç/ss]a!'),
          line('cg', 'La [b/v]alena el fa [v/b]olar!'),
        ],
      ],
      es: [
        line('cg', 'El gato [v/b]a a pes[c/qu]ar.'),
        line('gc', 'Saca una bota [v/b]ie[j/g]a.'),
        line('bg', 'A[ho/o]ra pi[c/qu]a un pez enorme.', '*ahora|pica|un|pez|enorme', ['ahora un pez enorme pica', 'ahora pica un enorme pez', 'ahora un enorme pez pica']),
        line('cg', '¡Es una [b/v]a[ll/y]ena gigante!'),
      ],
      en: [
        line('cg', 'The cat goes fi[sh/ch]ing.'),
        line('gc', 'He pu[ll/l]s out [an/a] old boot.'),
        line('bg', '[Th/D]en a big fi[sh/ch] bites.', '*then|a|big|fish|bites'),
        line('cg', 'It is [a/an] whale! [Wh/W]at a ride!'),
      ],
    } },

    // ---------- 3: the hard ones ----------
    { id: 'giraffe', level: 3, e: '🦒', color: '#e0a21b', title: L('La bufanda infinita', 'La bufanda infinita', 'The endless scarf'), pages: {
      ca: [
        [
          line('cg', 'La [g/j]irafa té fred [al/a el] coll.'),
          line('bg', 'Fes[-li/ li] una bufanda molt [ll/l]arga!', '*fes-li|una|bufanda|molt|llarga', ['fes-li una molt llarga bufanda']),
          line('gc', "La padrina no [s'a/se a]tura mai."),
          line('cg', 'Ara ta[mb/nb]é a[b/v]riga la lluna!'),
        ], [
          line('bg', '[Qu/C]in fred que té la [g/j]irafa!', '*quin fred|que|té|la girafa', ['quin fred que la girafa té']),
          line('cg', 'La padrina fa cal[ç/ss]a.'),
          line('gc', 'I en[c/qu]ara no [ha/a] acabat!'),
          line('cg', 'La [ll/l]una ta[mb/nb]é en vol!'),
        ],
      ],
      es: [
        line('cg', 'La [j/g]irafa tiene frío.'),
        line('bg', 'La a[b/v]uela le [ha/a]ce una bufanda.', '*la abuela|le|hace|una|bufanda'),
        line('gc', '¿[Cu/Qu]ándo va a terminar[?/.]'),
        line('cg', '¡Ta[mb/nb/nv]ién a[b/v]riga a la luna!'),
      ],
      en: [
        line('cg', '[A/An] giraffe has a cold ne[ck/k].'),
        line('bg', 'Granny [kn/n]its a very lo[ng/n] scarf.', '*granny|knits|a|very long|scarf'),
        line('gc', '[Sh/S]e never stops [kn/n]itting.'),
        line('cg', 'It goes ar[ou/ow]nd the m[oo/u]n!'),
      ],
    } },
    { id: 'pirate', level: 3, e: '🏴‍☠️', color: '#c0392b', title: L('El tresor pudent', 'El tesoro apestoso', 'The stinky treasure'), pages: {
      ca: [
        [
          line('cg', 'El pirata [c/s]er[c/qu]a un tresor.'),
          line('bg', "Cava a l'o[mb/nb]ra d'una pa[l/ll]mera.", "*cava|a|l'ombra|d'una|palmera"),
          line('gc', "Dona['m/ me] la clau [del/de el] cofre!"),
          line('cg', 'És ple de forma[tg/tj]e [p/b]udent!'),
        ], [
          line('cg', 'El pirata mi[r/rr]a el mapa.'),
          line('bc', "Fa un clot a l'arena.", "*fa|un|clot|a|l'arena", ["fa a l'arena un clot"]),
          line('gc', '[Qu/C]i té la clau de la cai[x/tx]a?'),
          line('cg', 'Uf, [qu/c]in forma[tg/tj]e més fort!'),
        ],
      ],
      es: [
        line('cg', 'El pirata [b/v]us[c/qu]a un tesoro.'),
        line('bg', 'Ca[v/b]a deba[j/g]o de una palmera.', '*cava|debajo|de|una|palmera'),
        line('gc', '¿Dónde está la [ll/y]a[v/b]e?'),
        line('cg', '¡Es un [qu/c]eso [g/j]igante!'),
      ],
      en: [
        line('cg', '[Th/D]e pirate has [an/a] old map.'),
        line('bg', 'He digs a hole under [th/d]e tr[ee/ea].', '*he|digs|a hole|under|the tree', ['he digs under the tree a hole']),
        line('gc', '[Wh/W]ere is the golden k[ey/ee]?'),
        line('cg', 'It is fu[ll/l] of old [ch/sh]eese!'),
      ],
    } },
    { id: 'croc', level: 3, e: '🐊', color: '#2f9e5b', title: L('El paraigua del cocodril', 'El paraguas del cocodrilo', "The crocodile's umbrella"), pages: {
      ca: [
        [
          line('bg', 'El [c/qu]ocodril plora de mal.', '*el cocodril|plora|de|mal', ['el cocodril de mal plora']),
          line('cg', 'O[b/v]re bé la bo[c/qu]a, guapo!'),
          line('gc', 'Hi ha[v/b]ia un parai[gu/g]a!'),
          line('cg', 'Ara [ja/ia] pot riure a gus[t/d].'),
        ], [
          line('bg', 'Al [c/qu]ocodril li fa mal un que[ix/x]al.', '*al cocodril|li|fa|mal|un queixal', ['al cocodril un queixal li fa mal']),
          line('cg', 'La ga[ll/l]ina hi fi[c/qu]a el cap.'),
          line('gb', 'En treu un parai[gu/g]a gro[c/g]!', '*en treu|un|paraigua|groc', ['en treu un groc paraigua']),
          line('cg', "Renta['t/ te] les den[ts/s] cada dia!"),
        ],
      ],
      es: [
        line('bg', 'Al [c/qu]oco[dr/rd]ilo le duele una muela.', '*al cocodrilo|le|duele|una|muela', ['al cocodrilo una muela le duele']),
        line('gc', '¿[Qu/C]ién le mira la [b/v]oca?'),
        line('cg', '¡Sale un para[gu/g]as enorme[!/.]'),
        line('cg', '¡A[ho/o]ra son[r/rr]íe sin miedo!'),
      ],
      en: [
        line('bg', 'The cro[c/k]odile has a bad t[oo/u]th.', '*the crocodile|has|a|bad|tooth'),
        line('cg', '[A/An] hen looks in its m[ou/ow]th.'),
        line('gc', '[Sh/S]e pulls out [an/a] umbrella!'),
        line('cg', 'Now bru[sh/ch] your t[ee/ea]th!'),
      ],
    } },
    { id: 'gorilla', level: 3, e: '🦍', color: '#9b5de5', title: L('El pentinat de la goril·la', 'El peinado del gorila', "The gorilla's hairdo"), pages: {
      ca: [
        [
          line('bg', 'La gori[l·l/ll]a va a la pe[rr/r]uqueria.', '*la goril·la|va|a|la|perruqueria', ['la goril·la a la perruqueria va']),
          line('gc', "Posa'm xa[mp/np]ú de pi[ny/ni]a!"),
          line('cg', "[Qu/C]in renou fa l'a[ss/s]ecador!"),
          line('cg', 'Se[mb/nb]la un nú[v/b]ol amb potes!'),
        ], [
          line('bg', 'La gori[l·l/ll]a [v/b]a molt despentinada.', '*la goril·la|va|molt|despentinada', ['la goril·la molt despentinada va']),
          line('cg', '[Qu/C]ina olor de pi[ny/ni]a!'),
          line('gc', "L'a[ss/s]ecador bufa ma[ss/s]a!"),
          line('cg', 'On [és/es] la gori[l·l/ll]a?'),
        ],
      ],
      es: [
        line('bg', 'El gorila va a la pelu[qu/c]ería.', '*el gorila|va|a|la|peluquería'),
        line('gc', '[Qu/C]iero cha[mp/np]ú de plátano.'),
        line('cg', '¡[Qu/C]é [r/rr]uido hace el secador!'),
        line('cg', '¡Pare[c/qu]e una nu[b/v]e con patas!'),
      ],
      en: [
        line('bg', 'The gori[ll/l]a wants a new h[ai/ae]rcut.', '*the gorilla|wants|a|new|haircut'),
        line('gc', 'Can I have banana [sh/ch]amp[oo/u]?'),
        line('cg', '[Wh/W]at a l[ou/ow]d noise!'),
        line('cg', 'She l[oo/u]ks like a cl[ou/ow]d!'),
      ],
    } },
    { id: 'king', level: 3, e: '👑', color: '#d9356b', title: L('El rei sense calçons', 'El rey sin pantalones', 'The king with no trousers'), pages: {
      ca: [
        [
          line('bg', 'El rei surt a pa[ss/s]e[j/tj]ar.', '*el|rei|surt|a|passejar', ['el rei a passejar surt']),
          line('cg', "El [v/b]ent s'endú els cal[ç/ss]ons!"),
          line('gc', 'Ara els du una o[v/b]e[ll/y]a.'),
          line('cg', '[Qu/C]ins cal[ç/ss]otets amb cors!'),
        ], [
          line('bg', 'El rei [v/b]a molt ben [v/b]estit.', '*el rei|va|molt|ben|vestit', ['el rei molt ben vestit va']),
          line('cg', 'De cop [b/v]ufa molt de [v/b]ent!'),
          line('gc', "L'o[v/b]ella va amb cal[ç/ss]ons!"),
          line('cg', 'Fins [i tot/itot] el rei r[iu/ui]!'),
        ],
      ],
      es: [
        line('bg', 'El re[y/i] sale a pasear.', '*el|rey|sale|a|pasear', ['el rey a pasear sale']),
        line('cg', 'Se le [v/b]uela el pantal[ó/o]n.'),
        line('gc', '¡Lo [ll/y]eva una o[v/b]eja!'),
        line('cg', '¡Se [r/rr]íe [ha/a]sta el rey!'),
      ],
      en: [
        line('bg', '[Th/D]e king goes for a w[al/a]k.', '*the king|goes|for|a|walk'),
        line('cg', 'His tr[ou/ow]sers fly aw[ay/ai]!'),
        line('gc', 'Now [a/an] sh[ee/ie]p wears them.'),
        line('cg', 'L[oo/u]k at his pi[nk/nc] pants!'),
      ],
    } },
  ];

  // The first round (?go=1): four tiny two-line cut-only pages of its own, so none of the fifteen books is spent beforehand.
  // Each line is 3–4 everyday words with no apostrophes or hyphens, ending on act 4 so the hero peels straight off the paper.
  const firstPage = (id, acts, peeks, ca, es, en) => ({ id, title: window.PRESS_BOOKS.find((b) => b.id === id).title, acts, peeks, lines: { ca, es, en } });
  window.PRESS_FIRST = [
    firstPage('dog', [2, 4], [1, 4], ['El ca té gana.', 'Ara balla content!'], ['El perro come.', '¡Ahora baila feliz!'], ['The dog is hungry.', 'Now he can dance!']),
    firstPage('cow', [2, 4], [2, 4], ['La vaca es banya.', 'Ara vola pel cel!'], ['La vaca se baña.', '¡Vuela por el cielo!'], ['The cow gets clean.', 'Now she can fly!']),
    firstPage('ghost', [3, 4], [3, 4], ['El mitjó gira!', 'Ara és rosa!'], ['Lava un calcetín.', '¡Ahora es rosa!'], ['He washes a sock.', 'Now he is pink!']),
    firstPage('penguin', [2, 4], [2, 4], ['Obre la nevera.', 'Ara fan festa!'], ['Abre la nevera.', '¡Ahora hay fiesta!'], ['He opens the fridge.', 'Now they dance!']),
  ];
})();
