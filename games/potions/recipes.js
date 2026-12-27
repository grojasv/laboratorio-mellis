// Finite banks of doses. A card describes what to measure, not which
// bottle to touch. Deal the options and their colours afresh on each visit.
(function () {
  const {shuffle} = window.Mellis;
  const L = (ca,es,en) => ({ca,es,en});
  const banks = {};
  function add(level,kind,parts,answer,slips,extra={}) {
    const key=[level,kind,...parts].join(':');
    const choices=[...new Set(slips)].filter(n=>Number.isInteger(n) && n>0 && n<=999 && n!==answer && !parts.includes(n));
    if (choices.length<2 || !answer || answer>999) return;
    (banks[level] ||= new Map()).set(key,{key,kind,parts,answer,choices,...extra});
  }
  function arithmetic(level,a,b,sign,missing=false) {
    const sum=sign==='+'?a+b:a-b;
    if (a<2 || b<2 || sum<=0 || (level<9 && sum>(level===1?20:100))) return;
    const answer=missing?b:sum;
    const delta=level===1 || (level===4 && a<20) ? 2 : 10;
    const parts=missing?[a,sign,'?','=',sum]:[a,sign,b,'=','?'];
    const errors=[1,-1,delta,-delta];
    if (level===9 && sign==='−') errors.push(-100,100);
    const slips=errors.map(n=>answer+n).filter(n=>level===9 || n<=(level===1?20:100));
    add(level,missing?'missing':'sum',parts,answer,slips);
    if (missing && sign==='+') add(level,'missing',['?',sign,a,'=',sum],answer,slips);
  }
  for(let a=1;a<=20;a++) for(let b=1;b<=16;b++) for(const op of ['+','−']) {
    arithmetic(1,a,b,op);
    arithmetic(4,a,b,op,true);
    if(a<=10 && b<10) arithmetic(4,a*10,b*10,op,true);
  }
  for(let a=11;a<100;a++) for(const b of [2,3,5,7,9,10,20,30,14,26,38,47,51]) for(const op of ['+','−']){
    const carry = op==='+'?a%10+b%10>=10:a%10<b%10;
    arithmetic(carry?3:2,a,b,op);
  }
  for(let a=1;a<=25;a++) {
    for(const [kind,n,r] of [['double',a,a*2],['half',a*2,a],['double',a*5,a*10],['half',a*10,a*5],['quarter',a*4,a]]) {
      if(n<=100 && r<=100) add(5,kind,[n],r,[r-1,r+1,r-2,r+2,n/2,n+2].filter(v=>v<=100),{n});
    }
  }
  for(const step of [2,5,10]) for(let a=1;a<=100-step*3;a++) for(const hole of [1,2,3]) {
    const parts=Array.from({length:4},(_,i)=>a+i*step), ans=parts[hole];
    parts[hole]='?';
    add(6,'hop',parts,ans,[ans+1,ans-1,ans+2,ans-2,...[2,5,10].map(s=>ans-step+s)].filter(n=>n<=100),{step});
  }
  for(let n=100;n<=900;n+=100) for(let d=2;d<=9;d++) {
    if(d<9) for(const b of [5,17,28,49]) add(9,'trio',[n+d,'+',b,'+',10-d,'=','?'],n+10+b,[n+b,n+b+20,n+9+b,n+11+b,n+d+b]);
    for(const b of [7,19,37,48,69]) if(d<b%10) arithmetic(9,n+30+d,b,'−');
    // At 999, adding 10 would leave the starting number as the only
    // other in-range slip besides 998. Leave room for a third choice.
    arithmetic(9,n+70+d,20,'+');
  }
  // The jug is marked in quarter litres. On scale cards it already contains
  // a dose; a second jug is filled from the tap to match it.
  for(let amount=1;amount<=4;amount++){
    const others=[1,2,3,4].filter(i=>i!==amount);
    add(10,'litres',[amount+'L/4'],amount,others);
    add(10,'scale',[amount+'x'],amount,others);
    for(let start=1;start<amount;start++) add(10,'topUp',[start+'x',amount+'L/4'],amount-start,[1,2,3,4],{start,target:amount});
  }

  const materials={
    salt:L('Sal','Sal','Salt'), sugar:L('Sucre','Azúcar','Sugar'), sand:L('Arena','Arena','Sand'),
    oil:L('Oli','Aceite','Oil'), rocks:L('Pedres','Piedras','Stones'), iron:L('Ferro','Hierro','Iron'),
    sieve:L('Sedàs','Tamiz','Sieve'), filter:L('Filtre','Filtro','Filter'), magnet:L('Imant','Imán','Magnet'),
    sun:L('Sol','Sol','Sun'),
  };
  // What the explorer does with each one: what is seen after stirring it into water, the tool that takes it apart and what is seen
  // then. The two dry ones (name) are sand with something in it.
  const mixtures=[
    {id:'salt',tool:'sun',seen:L('La sal es dissol.','La sal se disuelve.','Salt dissolves.'),apart:L("Quan l’aigua s’evapora, queda la sal.",'Al evaporarse el agua, queda la sal.','When the water evaporates, the salt stays.')},
    {id:'sugar',tool:'sun',seen:L('El sucre es dissol.','El azúcar se disuelve.','Sugar dissolves.'),apart:L("Quan l’aigua s’evapora, queda el sucre.",'Al evaporarse el agua, queda el azúcar.','When the water evaporates, the sugar stays.')},
    {id:'sand',tool:'filter',seen:L("L’arena va al fons.",'La arena se hunde.','Sand sinks.'),apart:L("El filtre deixa passar l’aigua.",'El filtro deja pasar el agua.','Water passes through the filter.'),
      sunny:L("L’aigua s’evapora i queda l’arena.",'El agua se evapora y queda la arena.','The water evaporates and the sand stays.')},
    {id:'oil',tool:null,seen:L("L’oli no es dissol. Sura damunt l’aigua.",'El aceite no se disuelve. Flota en el agua.','Oil doesn\'t dissolve. It floats on water.')},
    {id:'rocks',tool:'sieve',name:L('Pedres i arena','Piedras y arena','Stones and sand'),apart:L("El sedàs reté les pedres i deixa passar l’arena.",'El tamiz retiene las piedras y deja pasar la arena.','The sieve catches stones and lets sand through.')},
    {id:'iron',tool:'magnet',name:L('Ferro i arena','Hierro y arena','Iron and sand'),apart:L("L’imant atreu el ferro, però no l’arena.",'El imán atrae el hierro, pero no la arena.','The magnet picks up iron but leaves the sand.')},
  ];
  const science=[];
  function scienceCard(kind,id,line,answer,choices){
    science.push({key:'11:'+kind+':'+id,kind,id,line,answer,choices,parts:[]});
  }
  for(const id of ['salt','sugar']){
    scienceCard('dissolve',id,L("Què es dissol dins l’aigua?",'¿Qué se disuelve en agua?','What dissolves in water?'),id,['sand','rocks','oil']);
    scienceCard('sun',id,id==='salt'?L("Com recuperam la sal dissolta?",'¿Cómo recuperamos la sal disuelta?','How can we get dissolved salt back?'):L("Com recuperam el sucre dissolt?",'¿Cómo recuperamos el azúcar disuelto?','How can we get dissolved sugar back?'),'sun',['filter','magnet','sieve']);
  }
  scienceCard('float','oil',L("Què sura damunt l’aigua?",'¿Qué flota en el agua?','What floats on water?'),'oil',['sand','salt','sugar']);
  scienceCard('sink','sand',L("Què queda al fons de l’aigua?",'¿Qué queda en el fondo del agua?','What stays at the bottom of the water?'),'sand',['salt','oil','sugar']);
  scienceCard('separate','sand',L("Com deixam passar l’aigua però no l’arena fina?",'¿Cómo dejamos pasar el agua, pero no la arena fina?','How can we let the water through, but not the fine sand?'),'filter',['sieve','magnet','sun']);
  scienceCard('separate','rocks',L("Com separam les pedres de l’arena?",'¿Cómo separamos las piedras grandes de la arena?','How can we get stones out of sand?'),'sieve',['sun','magnet']);
  scienceCard('separate','iron',L("Com treim el ferro de l’arena?",'¿Cómo sacamos el hierro de la arena?','How can we get iron out of sand?'),'magnet',['sun','filter']);
  function pool(level) {return level===11?science:[...banks[level].values()];}
  function options(q) { return shuffle([q.answer,...shuffle(q.choices.slice()).slice(0,2)]); }
  function deal(level,weak=[],previous='',firstVisit=false) {
    const plan={
      1:['+','−','+','−','+','−'],2:['+','−','+','−','+','−'],3:['+','−','+','−','+','−'],
      4:['+','−','+','−','+','−'],5:['double','half','quarter','half','quarter','double'],
      6:[2,5,10,2,5,10],9:['sum','trio','−','trio','−','sum'],
      10:['litres','scale','topUp','scale','litres','topUp'],
      11:['dissolve','float','sink','sun','separate','separate'],
      12:[2,4,5,6,9,3],
    }[level];
    const deck=[];
    // The short order uses the same linked doses, all countable on two hands.
    for(const skill of firstVisit ? plan.slice(0,4) : plan){
      const src=pool(level===12?skill:level);
      const possible=src.filter(q=>(level===12 || (q.kind===skill && !(skill==='sum' && q.parts[1]==='−')) || q.step===skill || typeof skill==='string' && q.parts[1]===skill)
        && (!firstVisit || (q.parts[0]<=10 && q.answer<=10)) && !deck.includes(q));
      const first=possible.filter(q=>q.key!==previous);
      const choices=first.length?first:possible;
      const review=weak.map(key=>choices.find(q=>q.key===key)).find(Boolean);
      // In an addition / subtraction recipe a dose carries over whenever
      // the next operation fits her chosen number range.
      const linked=level<=3 && deck.length ? choices.filter(q=>q.parts[0]===deck.at(-1).answer) : [];
      const draw=linked.length ? linked : choices;
      deck.push(review || draw[Math.floor(Math.random()*draw.length)]);
    }
    // Never open a restart with the same task.
    const cards=level===11?shuffle(deck):deck;
    if(cards[0].key===previous) [cards[0],cards[1]]=[cards[1],cards[0]];
    return cards;
  }
  // The level the big button starts: the last one until she has its three stars, then what she misses most, then the next one on
  // the path. stars = her best by level, weak = the doses she missed ('3:sum:…', the level first).
  const path=[1,2,4,3,6,5,7,10,9,8,11,12];
  function suggest({stars={},last=0,weak=[],veteran=false}={}) {
    if(!path.includes(last)) return veteran ? 3 : 1;
    if((stars[last]||0)<3) return last;
    const misses=Object.fromEntries(path.map(l=>[l,weak.filter(key=>String(key).split(':')[0]===String(l)).length]));
    const worst=path.filter(l=>l!==last && misses[l]>2).sort((a,b)=>misses[b]-misses[a])[0];
    if(worst) return worst;
    const i=path.indexOf(last)+1, rest=[...path.slice(i),...path.slice(0,i)];
    return rest.find(l=>(stars[l]||0)<3) || rest[0];
  }
  window.PotionRecipes={pool,options,deal,materials,mixtures,suggest,path};
})();
