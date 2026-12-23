// The glass on the witch's table: a small drawn model of what really happens to a handful of salt, sand or oil in water, and of what
// the sun, a filter, a sieve and a magnet can and cannot take out. The explorer (level 11) plays with it before the recipe, and the
// recipe's own questions prove their answers in it. Nothing here is drunk. Below: the measuring jug of level 10.
(function () {
  const M=window.Mellis, {svg,flask}=window.PotionArt, {p,e,r,dot,frame,ink}=window.PotionCast;
  const {materials,mixtures}=window.PotionRecipes;
  const L=(ca,es,en)=>({ca,es,en});
  const $=id=>document.getElementById(id);
  const wait=ms=>new Promise(done=>setTimeout(done,M.calm?Math.min(ms,30):ms));
  const range=n=>Array.from({length:n},(_,i)=>i);
  const some=(i,k)=>((i*7919+k*104729)%997)/997;      // the same scatter every time

  // ---------- drawings ----------
  const stone=(x,y,k,c='#a99a93')=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-9 4L-6-6L3-8L10-1L7 8L-3 9Z" fill="${c}" stroke="${ink}" stroke-width="2"/>`;
  const filing=(x,y,a,k=1)=>`<rect transform="translate(${x} ${y}) rotate(${a}) scale(${k})" x="-6" y="-2" width="12" height="4" rx="1" fill="#66748f" stroke="${ink}" stroke-width="1.4"/>`;
  const cube=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10-4L0-10L10-4V6L0 12L-10 6Z" fill="#fff" stroke="${ink}" stroke-width="2.4"/><path d="M-10-4L0 2L10-4M0 2V12" fill="none" stroke="${ink}" stroke-width="2"/></g>`;
  const grains=(y,c)=>p(`M22 ${y}Q36 ${y-7} 50 ${y}T78 ${y}V82Q78 88 72 88H28Q22 88 22 82Z`,c,'none');
  const jar=(inside,lid='#c98250')=>frame(r(18,24,64,66,'#e4fbff',12)+inside+p('M27 38V60','none','white',5)+r(22,11,56,15,lid,5));
  const funnel='<path d="M-36-20H36L9 14V36H-9V14Z" fill="#fff" stroke="'+ink+'" stroke-width="4"/><path d="M-27-14H27L6 11H-6Z" fill="#ffd9a0" stroke="none"/>';
  const mesh='<path d="M34-8L62-18" stroke="'+ink+'" stroke-width="9"/><path d="M-34-8Q0 42 34-8Z" fill="#ffefc2" stroke="'+ink+'" stroke-width="4"/><path d="M-20-6L4 14M-6-6L16 8M20-6L-4 14M6-6L-16 8" stroke="#a98a5c" stroke-width="2.4"/><path d="M-37-8H37" stroke="'+ink+'" stroke-width="6"/>';
  const horseshoe='<path d="M-24 20V-4A24 24 0 0 1 24-4V20H8V-4A8 8 0 0 0-8-4V20Z" fill="#ee525e" stroke="'+ink+'" stroke-width="4"/><path d="M-24 20V8H-8V20ZM24 20V8H8V20Z" fill="#e6ecf8" stroke="'+ink+'" stroke-width="4"/>';
  const at=(x,y,k,body)=>`<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
  const pictures={
    salt:jar(grains(50,'#fff')+range(9).map(i=>dot(28+i*5.6,56+i%3*9,2,'#bcd3e6')).join('')+p('M42 18h16','none','white',4),'#7a8cc4'),
    sugar:jar(cube(36,74,1)+cube(62,74,1)+cube(49,55,1),'#ff8aa9'), sand:jar(grains(48,'#e9b45f')+range(12).map(i=>dot(27+i*4.4,56+i%4*8,1.8,'#b97b32')).join('')),
    oil:flask('#f5cd26',1), rocks:jar(grains(66,'#e9b45f')+stone(36,58,1.2)+stone(60,60,1.35,'#8f8a9c')+stone(48,44,1.1)),
    iron:jar(grains(66,'#e9b45f')+filing(36,52,20,1.4)+filing(58,46,-30,1.4)+filing(62,62,12,1.4)+filing(42,66,-14,1.4)),
    magnet:frame(at(50,52,1.5,horseshoe)), sieve:frame(at(40,48,.95,mesh)), filter:frame(at(50,44,1.25,funnel)), sun:window.PotionSets.draw('sun'),
  };

  // ---------- the glass, as something that happens ----------
  // Every bit has a place in the scene (200 × 176) and is moved there with a transition; the methods come back when they are over.
  const DRY=['rocks','iron'], CLEAR=['salt','sugar'], WATER=74;
  const COUNT={salt:26,sugar:16,sand:40,oil:9,rocks:34,iron:38};
  const isHeavy=(id,i)=>i<({rocks:6,iron:12}[id]||0);      // the stones, or the iron, among the sand
  function bitOf(id,i) {
    if(id==='salt') return `<rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#fff" stroke="#7f9cc0" stroke-width="1"/>`;
    if(id==='sugar') return cube(0,0,.42);
    if(id==='oil') return `<circle r="${8+i%3}" fill="#ffc632" stroke="#c98a1a" stroke-width="1.4"/>`;
    if(isHeavy(id,i)) return id==='rocks'?stone(0,0,1.15,i%2?'#8f8a9c':'#a99a93'):filing(0,0,some(i,3)*180);
    return `<circle r="2.9" stroke="none" fill="${i%3?'#e0a24a':'#c07f33'}"/>`;
  }
  function scene(box) {
    box.innerHTML=svg('16 0 168 172',`<ellipse class="shade" cx="100" cy="162" rx="66" ry="8" fill="#1c1230" opacity=".5" stroke="none"/><g class="tabletop" stroke="none"><rect x="-400" y="162" width="1000" height="700" fill="#93503b"/><rect x="-400" y="162" width="1000" height="8" fill="#ffc07a"/><rect x="-400" y="170" width="1000" height="3" fill="#6a3427"/></g>
      <g class="sunny">${at(0,0,.62,`<g transform="translate(-50 -50)">${window.PotionSets.props.sun}</g>`)}</g><g class="cup"><path d="M60 58V150Q60 160 70 160H130Q140 160 140 150V58" fill="#effcff" stroke="none"/><g class="wet"><rect x="60" y="${WATER}" width="80" height="86" rx="9" fill="#62ceee" stroke="none"/><path d="M60 ${WATER+2}Q80 ${WATER-4} 100 ${WATER+2}T140 ${WATER+2}" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></g>
        <rect class="film" x="60" y="${WATER-4}" width="80" height="13" rx="5" fill="#ffc632" stroke="none"/><path d="M58 52V150Q58 162 70 162H130Q142 162 142 150V52M53 52H64M136 52H147" fill="none" stroke-width="5"/><path d="M69 70V118" stroke="#fff" stroke-width="6" opacity=".85"/></g>
      <g class="catch"><path d="M80 106V152Q80 162 90 162H140Q150 162 150 152V106" fill="#effcff" stroke-width="5"/><g class="wet2"><rect x="83" y="124" width="64" height="35" rx="6" fill="#62ceee" stroke="none"/></g></g>
      <path class="stream" d="M84 60Q104 60 110 84" fill="none" stroke="#62ceee" stroke-width="8"/><g class="tool"></g><g class="bits"></g>
      <g class="steam" fill="none" stroke="#fff" stroke-width="6">${range(5).map(i=>`<path d="M${70+i*15} 70q-8-9 0-18t0-18" style="--i:${i}"/>`).join('')}</g><g class="pourer"></g><g class="paddle"><path d="M0 0L26-104" stroke-width="13"/><path d="M0 0L26-104" stroke="#de8847" stroke-width="7"/><ellipse rx="10" ry="15" fill="#de8847"/></g>`);
    const q=c=>box.querySelector('.'+c), bits=q('bits');
    let id=null, list=[], wet=true;
    const mv=(el,{x=0,y=0,s=1,r:turn=0,o=1},ms=0,late=0,ease='ease-in-out')=>{
      el.style.transition=ms&&!M.calm?`transform ${ms}ms ${ease} ${late}ms, opacity ${Math.min(ms,300)}ms ${late}ms`:'none';
      el.style.transform=`translate(${x}px,${y}px) rotate(${turn}deg) scale(${s})`;
      el.style.opacity=o;
    };
    const flat=(el,k,ms=0,late=0)=>{ el.style.transition=ms&&!M.calm?`transform ${ms}ms linear ${late}ms`:'none'; el.style.transform=`scaleY(${k})`; };
    // where a bit rests once everything is quiet
    function rest(i) {
      if(id==='oil') return {x:66+i*8.5,y:WATER+1+i%2*3};
      if(isHeavy(id,i)) return id==='rocks'?{x:[74,97,122,84,110,130][i],y:[150,146,151,133,130,136][i]}:{x:68+some(i,1)*64,y:134+some(i,2)*22};
      const n=i-(id==='rocks'?6:id==='iron'?12:0), col=id==='sugar'?8:12, w=72/col;
      return {x:64+w/2+n%col*w+some(i,5)*2, y:156-Math.floor(n/col)*(id==='sugar'?8:DRY.includes(id)?8:4.6)-some(i,4)*2};
    }
    const loose=i=>({x:68+some(i,6)*64,y:(wet?84:120)+some(i,7)*(wet?66:34)});
    const S={
      get id() {return id;},
      // a glass as it stands: only water, or after stirring something into it
      set(what=null) {
        id=what; wet=!DRY.includes(id);
        const n=COUNT[id]||0;
        bits.innerHTML=range(n).map(i=>`<g class="bit">${bitOf(id,i)}</g>`).join('');
        list=[...bits.children];
        S.settle(0);
        flat(q('wet'),wet?1:0); flat(q('wet2'),0);
        mv(q('cup'),{}); mv(q('catch'),{o:0}); mv(q('tool'),{y:-120,o:0}); mv(q('sunny'),{x:230,y:20,o:0}); mv(q('pourer'),{x:100,y:-60,o:0}); mv(q('paddle'),{x:100,y:-20,o:0});
        q('stream').style.opacity=0; box.classList.remove('steamy');
        return S;
      },
      settle(ms=500) { list.forEach((b,i)=>mv(b,{...rest(i),o:CLEAR.includes(id)?0:1},ms,ms?i*9:0)); q('film').style.opacity=id==='oil'?1:0; },
      async drop() {
        const pourer=q('pourer');
        pourer.innerHTML=`<g transform="translate(-24 -24) scale(.48)">${pictures[id].replace(/^<svg/,'<svg width="100" height="100"')}</g>`;
        q('film').style.opacity=0;
        list.forEach(b=>mv(b,{x:100,y:20,o:0}));
        mv(pourer,{x:88,y:10}); mv(pourer,{x:84,y:16,r:128},420);
        await wait(380);
        list.forEach((b,i)=>{ mv(b,{x:92+some(i,1)*16,y:26}); b.getBoundingClientRect(); mv(b,rest(i),520+some(i,2)*240,i*16,'cubic-bezier(.5,0,.8,.6)'); });
        M.sounds.pop();
        await wait(760+list.length*16);
        if(id==='oil') q('film').style.opacity=1;
        mv(pourer,{x:84,y:-60,o:0},300);
        await wait(200);
      },
      async stir() {
        const paddle=q('paddle');
        mv(paddle,{x:100,y:20,o:0}); mv(paddle,{x:100,y:132},260);
        if(id==='oil') q('film').style.opacity=0;
        for(let k=0;k<6;k++) {
          await wait(k?210:240);
          mv(paddle,{x:k%2?120:80,y:132+k%3*4,r:k%2?8:-8},200);
          list.forEach((b,i)=>mv(b,{...loose(i+k*5),r:k*60,o:CLEAR.includes(id)?Math.max(0,1-k*.24):1},200));
          M.sounds.tick?.();
        }
        mv(paddle,{x:100,y:-20,o:0},300);
        S.settle(620);
        await wait(800);
      },
      // true when it takes the mixture apart
      async use(tool) {
        const el=q('tool');
        el.innerHTML={filter:funnel,sieve:mesh,magnet:at(0,0,1.25,horseshoe)}[tool]||'';
        if(tool==='sun') {
          mv(q('sunny'),{x:220,y:26,o:0}); q('sunny').getBoundingClientRect(); mv(q('sunny'),{x:164,y:28},600,0,'cubic-bezier(.3,1.4,.6,1)');
          await wait(620);
          if(!wet) { await wait(700); return false; }
          box.classList.add('steamy');
          flat(q('wet'),id==='oil'?.6:0,2100);
          if(id==='oil') { mv(q('film'),{y:34},2100); }
          await wait(1500);
          if(CLEAR.includes(id)) list.forEach((b,i)=>{ mv(b,{...rest(i),s:.2,o:0}); b.getBoundingClientRect(); mv(b,rest(i),420,i*24,'cubic-bezier(.3,1.7,.6,1)'); });
          await wait(900);
          box.classList.remove('steamy');
          if(!DRY.includes(id) && id!=='oil') sparkle(list.map((_,i)=>rest(i)));
          return true;
        }
        if(tool==='magnet') {
          mv(el,{x:100,y:-40}); el.getBoundingClientRect(); mv(el,{x:100,y:86},620);
          await wait(640);
          if(id!=='iron') { for(const turn of [-9,9,-6,0]) { mv(el,{x:100,y:86,r:turn},130); await wait(140); } mv(el,{x:100,y:-60,o:0},420); await wait(300); return false; }
          M.sounds.pop();
          const stuck=i=>({x:(i%2?17:-17)+some(i,8)*12-6,y:32+some(i,9)*18});
          list.forEach((b,i)=>{ if(isHeavy(id,i)) mv(b,{x:100+stuck(i).x,y:86+stuck(i).y,r:80},240,i*45,'cubic-bezier(.6,0,.9,.6)'); });
          await wait(900);
          mv(el,{x:100,y:14},700);
          list.forEach((b,i)=>{ if(isHeavy(id,i)) mv(b,{x:100+stuck(i).x,y:14+stuck(i).y,r:80},700); });
          await wait(760);
          sparkle([{x:76,y:40},{x:124,y:44},{x:100,y:58}]);
          return true;
        }
        // strained: the glass tips over the tool, on top of a second one; what is too big stays above
        const stays=i=>tool==='filter'?true:id==='rocks'&&isHeavy(id,i);
        mv(q('catch'),{y:0,o:0}); mv(q('catch'),{y:0,o:1},260); mv(el,{x:115,y:20,o:0}); el.getBoundingClientRect(); mv(el,{x:115,y:98},420);
        mv(q('cup'),{x:26,y:12,s:.62},420);
        list.forEach((b,i)=>{ const h=rest(i); mv(b,{x:26+h.x*.62,y:12+h.y*.62,s:.62,o:CLEAR.includes(id)?0:1},420); });
        await wait(460);
        const cup=q('cup'); cup.style.transition=M.calm?'none':'transform .5s ease-in-out'; cup.style.transform='translate(18px,10px) rotate(24deg) scale(.62)';
        cup.classList.add('tipped-over');
        if(wet) q('stream').style.opacity=1;
        flat(q('wet'),0,1200,150); flat(q('wet2'),wet?1:0,1200,250);
        if(id==='oil') { q('film').style.opacity=0; }
        list.forEach((b,i)=>{
          if(CLEAR.includes(id)) return;
          const on={x:115+(some(i,2)-.5)*(tool==='filter'?34:46),y:tool==='filter'?86+some(i,3)*8:92+some(i,3)*10-Math.abs(some(i,2)-.5)*8};
          mv(b,{x:84,y:62,s:.8},220,120+i*22);
          setTimeout(()=>mv(b,on,240,0,'ease-in'),M.calm?0:360+i*22);
          if(!stays(i)) setTimeout(()=>mv(b,{x:88+some(i,5)*54,y:157-some(i,6)*(DRY.includes(id)?14:6)},420,0,'ease-in'),M.calm?0:640+i*22);
        });
        M.sounds.flip();
        await wait(1500+list.length*22);
        q('stream').style.opacity=0;
        const good=(tool==='filter'&&id==='sand')||(tool==='sieve'&&id==='rocks');
        if(good) sparkle([{x:92,y:84},{x:138,y:82},{x:115,y:76}]);
        await wait(300);
        return good;
      },
    };
    function sparkle(points) {
      if(M.calm) return;
      points.filter((_,i)=>i%Math.ceil(points.length/7)===0).forEach((o,i)=>{
        const s=document.createElementNS('http://www.w3.org/2000/svg','g');
        s.innerHTML='<path d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9Z" fill="#fff6b0" stroke="#e0a21c" stroke-width="1"/>';
        s.style.transform=`translate(${o.x}px,${o.y-6}px)`; bits.append(s);
        s.firstChild.animate([{scale:0,opacity:1},{scale:1.5,opacity:1},{scale:0,opacity:0}],{duration:900,delay:i*110,fill:'both'}).onfinish=()=>s.remove();
      });
      [1319,1568,2093].forEach((f,i)=>window.PotionStage.tone(f,f,.3,'sine',.08,i*.09));
    }
    return S.set(null);
  }

  // ---------- the explorer: guess, drop it in, stir, look, and take it apart ----------
  const text={
    pick:L('Què hi tiram?','¿Qué echamos?','What shall we drop in?'),
    guess:L('Què passarà?','¿Qué pasará?','What will happen?'),
    stir:L('Remena amb el dit!','¡Remueve con el dedo!','Stir with your finger!'),
    right:L('Ho has endevinat!','¡Lo has adivinado!','You guessed it!'),
    other:L('Ui! Mira què ha passat!','¡Uy! ¡Mira qué ha pasado!','Oh! Look what happened!'),
    tool:L('Com ho separam?','¿Cómo lo separamos?','How can we take it apart?'),
    fail:L('Això no ho separa! Prova una altra cosa!','¡Eso no lo separa! ¡Prueba otra cosa!',"That doesn't take it apart! Try something else!"),
    again:L('Una altra mescla!','¡Otra mezcla!','Another mixture!'),
    brew:L('Feim la poció!','¡Hagamos la poción!',"Let's make the potion!"),
  };
  const mini=body=>svg('0 0 100 84',`<path d="M16 8V70Q16 78 24 78H76Q84 78 84 70V8" fill="#effcff"/><path d="M18 26H82V70Q82 76 76 76H24Q18 76 18 70Z" fill="#62ceee" stroke="none"/>${body}`);
  const lump=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#ffb347" stroke-width="3"/>`;
  const guesses={
    dissolves:[L('Es dissol','Se disuelve','It dissolves'),mini('<g fill="#ffb347" stroke="none"><circle cx="34" cy="44" r="4" opacity=".8"/><circle cx="52" cy="58" r="3" opacity=".6"/><circle cx="66" cy="42" r="3" opacity=".5"/><circle cx="46" cy="38" r="2" opacity=".5"/><circle cx="62" cy="62" r="2" opacity=".4"/></g>')],
    sinks:[L('Va al fons','Se hunde','It sinks'),mini(lump(34,68)+lump(50,68)+lump(66,68))],
    floats:[L('Sura','Flota','It floats'),mini(lump(34,26)+lump(50,26)+lump(66,26))],
  };
  const truth={salt:'dissolves',sugar:'dissolves',sand:'sinks',oil:'floats'};
  let glass, step, mix, tried, busy, talk, run=0;
  function say(line,...before) { talk=[...before,line]; $('observation').textContent=talk.map(l=>M.t(l)).join(' '); M.speak(M.spoken(talk.map(l=>M.t(l)).join(' ')),M.lang); }
  const card=(attr,pic,label,more='')=>`<button ${attr} ${more}><i>${pic}</i>${M.t(label)}</button>`;
  function tray() {
    const seen=M.store.get('mellis.potions.lab',[]);
    $('materials').className='is-'+step;
    $('materials').innerHTML=
      step==='pick'?mixtures.map(m=>card(`data-material="${m.id}"`,pictures[m.id],m.name||materials[m.id],seen.includes(m.id)?'class="seen"':'')).join(''):
      step==='guess'?Object.entries(guesses).map(([id,[label,pic]])=>card(`data-guess="${id}"`,pic,label)).join(''):
      step==='tool'?['sun','filter','sieve','magnet'].map(id=>card(`data-tool="${id}"`,pictures[id],materials[id],tried.includes(id)?'disabled':'')).join(''):
      step==='end'?`<button data-again>${M.t(text.again)}</button>`:'';
    $('glass').classList.toggle('stirring',step==='stir');
    $('glass').disabled=step!=='stir';
    $('glass').ariaLabel=M.t(text.stir);
    $('use-mixture').textContent=M.t(text.brew);
    $('observation').textContent=talk.map(l=>M.t(l)).join(' ');
  }
  function go(next,...line) { step=next; busy=false; if(line.length) say(...line); tray(); }
  function finished() {
    const seen=M.store.get('mellis.potions.lab',[]);
    if(!seen.includes(mix.id)) M.store.set('mellis.potions.lab',[...seen,mix.id]);
    M.sounds.match();
  }
  function explore(start,back) {
    const mine=++run, here=()=>mine===run;
    $('lab-book').hidden=false;
    glass=scene($('glass'));
    talk=[text.pick]; go('pick',text.pick);
    let bet;
    $('materials').onclick=async ev=>{
      const b=ev.target.closest('button');
      if(!b || busy) return;
      M.sounds.pop();
      if(b.dataset.material) {
        mix=mixtures.find(m=>m.id===b.dataset.material); tried=[];
        glass.set(null);
        if(mix.seen) { go('guess',text.guess); return; }
        busy=true; step='wait'; tray();           // sand with stones or iron in it: no water, straight to taking it apart
        glass.set(mix.id); await glass.drop();
        if(here()) go('tool',text.tool);
      } else if(b.dataset.guess) {
        bet=b.dataset.guess; busy=true; step='wait'; tray();
        glass.set(mix.id); await glass.drop();
        if(here()) go('stir',text.stir);
      } else if(b.dataset.tool) {
        const tool=b.dataset.tool; busy=true; step='wait'; tray(); M.hush();
        const ok=await glass.use(tool);
        if(!here()) return;
        if(ok) { finished(); go('end',tool==='sun'&&mix.id==='sand'?mix.sunny:mix.apart); return; }
        M.sounds.boing(); tried.push(tool); say(text.fail);
        await wait(500); if(!here()) return;
        glass.set(mix.id); step='tool'; busy=false; tray();
      } else { glass.set(null); go('pick',text.pick); }
    };
    $('glass').onclick=async()=>{
      if(step!=='stir' || busy) return;
      busy=true; step='wait'; tray();
      await glass.stir();
      if(!here()) return;
      say(mix.seen,bet===truth[mix.id]?text.right:text.other);
      if(!mix.tool) { finished(); step='end'; busy=false; tray(); return; }
      await wait(M.calm?0:2600);
      if(here()) go('tool',text.tool);
    };
    $('use-mixture').onclick=()=>{ run++; $('lab-book').hidden=true; start(); };
    $('lab-back').onclick=()=>{ run++; $('lab-book').hidden=true; M.hush(); back(); };
  }
  M.onLang(()=>{if(!$('lab-book').hidden)tray();});

  // ---------- inside the recipe: the question's glass, and the proof of its answer ----------
  let asked;
  function ask(q) { asked=scene($('question')); if(['sun','separate'].includes(q.kind)) asked.set(q.id); }
  async function prove(q) {
    if(['sun','separate'].includes(q.kind)) await asked.use(q.answer);
    else { asked.set(q.answer); await asked.drop(); await asked.stir(); }
  }

  // ---------- the measuring jug ----------
  const volume=['','¼ L','½ L','¾ L','1 L'];
  const amount=[
    null,L('Un quart de litre','Un cuarto de litro','A quarter litre'),
    L('Mig litre','Medio litro','Half a litre'),
    L('Tres quarts de litre','Tres cuartos de litro','Three quarters of a litre'),
    L('Un litre','Un litro','One litre'),
  ];
  const level=n=>`translateY(${96-24*n}px)`;
  let jugs=0;
  function jug(n,line=0) {
    const id='jug'+(++jugs);
    return svg('0 0 150 124',`<defs><clipPath id="${id}"><path d="M7 8H103V114H19V27Z"/></clipPath></defs><path d="M100 26Q160 32 100 90" fill="none" stroke-width="16"/><path d="M100 26Q160 32 100 90" fill="none" stroke="#c1eef6" stroke-width="8"/>
      <path d="M5 6H105V116H17V27Z" fill="#effcff" stroke="none"/>
      <g clip-path="url(#${id})" stroke="none"><g class="fill" style="transform:${level(n)}"><rect x="0" y="16" width="110" height="110" fill="#46baff"/><path d="M0 18Q18 12 36 18T72 18T108 18" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></g></g>
      <path d="M5 6H105V116H17V27Z" fill="none"/>
      <g stroke-width="3">${[16,40,64,88].map((y,i)=>`<path d="M19 ${y}h${i%2?12:22}"/>`).join('')}</g>
      <g font-size="18" font-weight="700" fill="#34274f" stroke="#effcff" stroke-width="4" paint-order="stroke"><text x="48" y="24">1 L</text><text x="48" y="72">½</text></g>
      ${line?`<path d="M19 ${112-24*line}H103" stroke="#f0365e" stroke-width="5" stroke-dasharray="9 8"/><path d="M103 ${112-24*line}l14-8v16z" fill="#f0365e" stroke="none"/>`:''}`);
  }
  function prompt(q){
    if(q.line) return q.line;
    if(q.kind==='scale') return L('Quanta aigua hi ha?', '¿Cuánta agua hay?', 'How much water is there?');
    if(q.kind==='topUp') return L("Quant hi falta per arribar a {v}?", "¿Cuánto falta para llegar a {v}?", "How much more to reach {v}?");
    return L('Omple la gerra!', '¡Llena la jarra!', 'Fill the jug!');
  }
  let shown='';
  function measure(q,n) {
    const now=q.key+M.lang;
    if(shown!==now || !$('dose').firstChild) {
      const source=q.kind==='scale'?q.answer:q.start;
      $('question').innerHTML=source?jug(source,q.target):M.t(amount[q.answer]);
      $('dose').innerHTML=jug(0);
      shown=now;
    }
    $('dose').querySelector('.fill').style.transform=level(n);
    $('measure').dataset.n=n;
    $('measure').disabled=$('less').disabled=n===0;
    $('more').disabled=n===4;
    $('jugs').classList.toggle('dry',n===0);
    const pour=M.t(L('Aboca-ho!', '¡Viértelo!', 'Pour it in!'));
    $('measure').innerHTML=`<i>${jug(3)}</i>${pour}`;
    $('measure').ariaLabel=`${pour} ${volume[n]}`;
  }
  window.PotionGlass={explore,ask,prove,measure,prompt,pictures,volume};
})();
