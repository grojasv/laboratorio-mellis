// The bench of inventions: a colour, one spell or two at once, a voice, and a name on the label. It shares the hot cauldron but never
// the hearts or the prizes. A finished bottle can be kept on her shelf and tried on any customer: the story is the one of the first
// spell, and the second one stays on the customer all through it.
(function () {
  const M=window.Mellis, {orders, by, actor, watch}=window.PotionOrders, S=window.PotionSets, C=window.PotionCast;
  const {flask}=window.PotionArt;
  const $=id=>document.getElementById(id);
  const L=(ca,es,en)=>({ca,es,en});
  const key='mellis.potions.bottles';
  const COLORS=['#ff5fa8','#ff8b3d','#ffd23f','#5fd068','#2ec4d6','#4d8dff','#9b6bff','#ff5d5d'];
  const bell=C.p('M50 8Q80 12 80 48Q80 66 90 76H10Q20 66 20 48Q20 12 50 8Z','#ffd23f')+C.dot(50,86,9,'#ffae22')+C.p('M34 30Q36 22 44 20','none','white',6);
  const keys=C.r(6,22,88,60,'white',6)+[1,2,3].map(i=>C.p(`M${6+i*22} 22V82`)).join('')+[0,1,2].map(i=>C.r(21+i*22,22,14,36,C.ink,3)).join('');
  const bird=C.p('M20 58Q18 24 50 22Q78 20 82 46L96 52L82 60Q76 88 48 86Q26 84 20 58L4 46Z','#6fc7ff')+C.dot(64,42,6)+C.p('M34 56Q48 44 58 60Q46 74 34 56Z','#3f9be6');
  const voices=[C.frame(bell),C.actor('frog'),C.frame(keys),C.frame(bird),S.draw('drum'),C.actor('duck')];
  const FREE=10;                                   // the spells of the bench from the first day; the others come with their customer
  const syllables=[['Xup','Pim','Tic','Bum','Glu','Quic'],['pa','ri','plo','tu','lli','ba'],['fú','pom','xís','tí','cloc','bim']];
  const texts=[
    L('Tria un color!', '¡Elige un color!', 'Pick a colour!'),
    L("Quina màgia hi posam?",'¿Qué magia ponemos?', 'Which spell goes in?'),
    L('Hi mesclam una altra màgia?', '¿Mezclamos otra magia?', 'Shall we mix in another spell?'),
    L('Com vols que soni?', '¿Cómo quieres que suene?', 'How should it sound?'),
  ];
  const naming=L('Posa nom a la poció!', '¡Pon nombre a la poción!', 'Name your potion!');
  const label=b=>b.name.map((n,i)=>syllables[i][n]).join('');
  const valid=b=>b && by(b.trick) && (b.trick2==null || by(b.trick2) && b.trick2!==b.trick) && /^#[a-f0-9]{6}$/i.test(b.color)
    && Number.isInteger(b.sound) && voices[b.sound] && Array.isArray(b.name) && b.name.length===3 && b.name.every(n=>Number.isInteger(n) && n>=0 && n<6);
  const saved=()=>{
    const all=M.store.get(key,[]);
    return Array.isArray(all)?all.filter(valid):[];
  };
  const same=(a,b)=>['trick','trick2','color','sound'].every(k=>(a[k]??null)===(b[k]??null)) && label(a)===label(b);
  const spells=b=>[b.trick,b.trick2].filter(Boolean).map(t=>S.draw(by(t).art)).join('');
  const jingle=n=>[523,659,784].forEach((f,i)=>setTimeout(()=>window.PotionStage.VOICES[n](f),i*150));
  window.PotionBench=function ({busy, found, friends, say, pot, splash, leave, shelf, note}) {
    let draft, step, page, guest=0, cast;
    const free=()=>!busy() && $('effect').hidden;
    const spellsNow=()=>orders.filter((o,i)=>(i<FREE || found().includes(o.trick)) && !(step===2 && o.trick===draft.trick));
    const ready=()=>draft.color && draft.trick && draft.sound!=null;
    function open() {
      cast=[...orders.map(o=>o.who),...friends().map(c=>c.e)];
      guest%=cast.length;
      draft={name:syllables.map(()=>Math.floor(Math.random()*6))};
      step=page=0;
      draw(true);
    }
    // the tray: eight little bottles on two planks; a second page has the other spells
    function draw(speak=false) {
      const items=step===0?COLORS.map(c=>({color:c,pic:''})):step===3?voices.map(v=>({pic:v})):spellsNow().map(o=>({id:o.trick,pic:S.draw(o.art),name:o.name}));
      const size=step===2?7:8, pages=Math.ceil(items.length/size), shown=items.slice(page*size,page*size+size);
      $('studio').hidden=$('stages').hidden=false;
      $('studio').innerHTML=`<button id="leave-toy" aria-label="↩️">↩️</button><button id="to-shelf">${M.t(L('Les meves pocions','Mis pociones','My potions'))} · ${saved().length}</button>`;
      const slots=[draft.color?flask(draft.color):'<em>1</em>',draft.trick?S.draw(by(draft.trick).art):'<em>2</em>',draft.trick2?S.draw(by(draft.trick2).art):'<em>+</em>',draft.sound!=null?voices[draft.sound]:'<em>3</em>'];
      $('stages').innerHTML=slots.map((pic,i)=>`<button data-index="${i}" aria-label="${M.t(texts[i])}" aria-pressed="${step===i}" ${i && !draft.color || i>1 && !draft.trick?'disabled':''}>${pic}</button>`).join('')+
        (pages>1?`<button id="turn-page" aria-label="${page+1}/${pages}">${page+1<pages?'▶':'◀'}</button>`:'')+(ready()?'<button id="label-it" aria-label="🏷️">▶</button>':'');
      $('answers').innerHTML=shown.map((item,i)=>`<button class="bottle" data-n="${page*size+i}" data-color="${item.color||draft.color}" ${item.id?`data-id="${item.id}"`:''} ${item.name?`aria-label="${M.t(item.name)}"`:''}>${flask(item.color||draft.color,i%3)}${item.pic?`<b>${item.pic}</b>`:''}</button>`).join('')+
        (step===2?`<button id="just-one">${M.t(L('Només una!','¡Solo una!','Just one!'))}</button>`:'');
      say(texts[step],speak);
    }
    $('stages').addEventListener('click',ev=>{
      const el=ev.target.closest('button');
      if(!free() || !el) return;
      M.sounds.pop();
      if(el.id==='label-it') return nameIt(true);
      if(el.id==='turn-page') { page=page?0:1; return draw(); }
      step=+el.dataset.index; page=0;
      draw(true);
    });
    $('studio').addEventListener('click',ev=>{
      const el=ev.target.closest('button');
      if(!free() || !el) return;
      M.sounds.pop();
      if(el.id==='leave-toy') exit(); else shelf();
    });
    $('answers').addEventListener('click',ev=>{
      if(!ev.target.closest('#just-one') || !free()) return;
      M.sounds.pop();
      delete draft.trick2; next();
    });
    function exit() {
      $('play').classList.remove('inventing');
      $('play').hidden=true;
      leave();
    }
    function next() { page=0; if(step===3 || step===2 && draft.sound!=null) nameIt(true); else { step++; draw(true); } }
    async function drop(btn,from) {
      const col=btn.dataset.color, index=+btn.dataset.n, pic=btn.querySelector('b')?.innerHTML;
      await pot.pour(btn,from,col,pic?`<span class="solid">${pic}</span>`:null);
      if(step===0) draft.color=col;
      if(step===1) { draft.trick=btn.dataset.id; if(draft.trick2===draft.trick) delete draft.trick2; }
      if(step===2) draft.trick2=btn.dataset.id;
      if(step===3) { draft.sound=index; jingle(index); }
      pot.fill((step+1)/4,col);
      splash(col,15);
      if(step<3) note([340,430,525][step],0,.3,'sine',.17,880);
      if(step===3) { draw(); await new Promise(done=>setTimeout(done,M.calm?50:620)); }
      next();
    }

    // ---------- the label: her bottle big on the table, her other bottles behind it, and somebody to try it ----------
    function nameIt(speak=false) {
      $('play').hidden=true;
      $('my-potions').hidden=false;
      const kept=saved(), on=kept.some(b=>same(b,draft));
      $('my-potions').innerHTML=`<div class="naming">
        <div class="plank">${[0,1,2,3,4].map(i=>kept[i]?`<span class="kept">${flask(kept[i].color,kept[i].sound%3)}<i>${S.draw(by(kept[i].trick).art)}</i></span>`:`<span class="kept empty">${flask('#ffffff00',i%3)}</span>`).join('')}</div>
        <div class="desk"><div class="big-bottle">${flask(draft.color,1)}<div class="spells">${spells(draft)}</div><output id="saved-note"></output></div>
          <div class="taster"><button id="who-back" aria-label="◀">◀</button><span id="taster">${actor(cast[guest])}</span><button id="who" aria-label="▶">▶</button></div></div>
        <div class="bits">${draft.name.map((n,i)=>`<button data-bit="${i}">${syllables[i][n]}<small>▼</small></button>`).join('')}</div>
        <div class="paths"><button id="back-to-lab" aria-label="↩️">↩️</button><button id="keep" ${on?'disabled':''}>${on?'✓ ':''}${M.t(L('Desa','Guardar','Save'))}</button><button id="try">${M.t(L('Prova','Probar','Try'))} ▶</button></div></div>`;
      write(speak);
      if(speak) M.speak(M.spoken(M.t(naming)),M.lang);
    }
    // the name is written on the label, letter by letter
    function write(slowly) {
      $('saved-note').innerHTML=[...label(draft)].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
      $('saved-note').classList.toggle('writing',slowly);
    }
    $('my-potions').addEventListener('click',ev=>{
      const el=ev.target.closest('button');
      if(!el || !$('effect').hidden) return;
      if(el.dataset.bit) {
        const i=+el.dataset.bit;
        draft.name[i]=(draft.name[i]+1)%syllables[i].length;
        M.sounds.pop();
        nameIt(); M.speak(label(draft),M.lang);
      } else if(el.id==='who' || el.id==='who-back') {
        guest=(guest+(el.id==='who'?1:cast.length-1))%cast.length;
        $('taster').innerHTML=actor(cast[guest]); M.sounds.flip();
      } else if(el.id==='back-to-lab') {
        M.sounds.pop(); $('my-potions').hidden=true; $('play').hidden=false; draw();
      } else if(el.id==='keep') {
        const ok=M.store.set(key,[{...draft,name:[...draft.name]},...saved()]);
        if(!ok) { $('saved-note').textContent=M.t(L('No hi ha espai!','¡No hay espacio!','No space left!')); return; }
        M.sounds.match();
        const from=document.querySelector('.big-bottle svg').getBoundingClientRect();
        nameIt();
        M.fly({x:from.x+from.width/2,y:from.y+from.height/2},document.querySelector('.plank .kept'),{html:`<span class="solid big">${flask(draft.color,draft.sound%3)}</span>`,ms:640,scale:.4,spin:360});
      } else if(el.id==='try') {
        M.hush(); M.sounds.pop();
        $('my-potions').hidden=true;
        watch($('effect'),{...by(draft.trick),...draft,trick2:draft.trick2,who:cast[guest]},{leave:()=>nameIt()});
      }
    });
    M.onLang(()=>{
      if(!$('my-potions').hidden) nameIt();
      else if(!$('play').hidden && !$('studio').hidden && !busy()) draw();
    });
    return {open,drop,saved,label,
      // one of her bottles, from the shelf
      taste(i) { const b=saved()[i]; if(!b) return; draft={...b,name:[...b.name]}; step=3; pot.fill(1,b.color); nameIt(); M.speak(label(draft),M.lang); }};
  };
  window.PotionBench.label=label; window.PotionBench.valid=valid;   // the twins' house keeps her bottles in its cabinet (world/house/brings.js)
})();
