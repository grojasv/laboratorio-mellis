// The same glassware on the workbench, in a customer's paws and on the invention shelf.
(function () {
  const M = window.Mellis;
  const ink = '#373150';
  const svg = (box, body) => `<svg aria-hidden="true" viewBox="${box}" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#ffe389" stroke-width="2" d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12Z"/>`;
  function flask(color, shape = 0) {
    const body = ['M35 32C34 44 6 46 6 78Q6 111 50 111T94 78C94 46 66 44 65 32',
      'M35 32V42Q10 43 10 60V93Q10 111 28 111H72Q90 111 90 93V60Q90 43 65 42V32',
      'M35 32L7 88Q-2 111 24 111H76Q102 111 93 88L65 32'][shape];
    const juice = ['M15 66Q8 102 50 103T85 66','M17 65V92Q17 104 30 104H70Q83 104 83 92V65','M29 60L14 91Q9 104 24 104H76Q91 104 86 91L71 60'][shape];
    return svg('0 0 100 116', `<path d="${body}Z" fill="#ddf8ff"/><path class="juice" fill="${color}" stroke="none" d="${juice}Q71 56 50 62T${[15,17,29][shape]} ${[66,65,60][shape]}Z"/>
      <path d="M31 6Q50 1 69 6L65 27H35Z" fill="#db8751" class="cork"/><path d="M38 11H48" stroke="#ffd394" class="cork"/>
      <rect x="28" y="21" width="44" height="13" rx="6" fill="#90dbed"/>
      <path d="M35 27H45M${[20,21,31][shape]} 61l7-7" stroke="white" stroke-width="6"/>
      <circle cx="65" cy="51" r="4" fill="white" stroke="none"/>`);
  }

  function cauldron() {
    const bowl = 'M36 82C-10 200 71 214 140 214S290 200 244 82Z';
    return svg('0 0 280 256', `
      <defs><clipPath id="belly"><path d="${bowl}"/></clipPath>
        <linearGradient id="copper" x2="0" y2="1"><stop stop-color="#ffe2a1"/><stop offset=".5" stop-color="#ffa955"/><stop offset="1" stop-color="#bc5a40"/></linearGradient>
        <linearGradient id="iron" x2=".15" y2="1"><stop stop-color="#64659c"/><stop offset="1" stop-color="#302340"/></linearGradient>
      </defs>
      <ellipse cx="140" cy="236" rx="119" ry="15" fill="#211935" opacity=".45" stroke="none"/>
      <g fill="#975039"><rect x="60" y="222" width="160" height="19" rx="9" transform="rotate(-5 140 232)"/>
      <rect x="65" y="220" width="150" height="21" rx="10" transform="rotate(6 140 232)"/></g>
      <g id="fire">${Array.from({ length: 5 }, (_, i) => `<g transform="translate(${80+i*30} 238)"><g class="flame" style="animation-delay:-${i*.23}s">
        <path d="M0 0C-35-2-12-33-16-43L-6-33Q3-45 0-67Q25-51 17-28L26-34Q26 2 0 0" fill="#ff733a" stroke="#bc423e" stroke-width="2"/>
        <path d="M0-3Q-16-9 2-38Q20-7 0-3" fill="#fff489" stroke="none"/></g></g>`).join('')}</g>
      <path d="M65 193L48 230M215 193L232 230" stroke-width="17"/><path d="M65 193L48 230M215 193L232 230" stroke="#736390" stroke-width="7"/>
      <g fill="none" stroke-width="17"><path id="handles" d="M45 85C-8 66-2 146 40 127M235 85C288 66 282 146 240 127"/><use href="#handles" stroke="url(#copper)" stroke-width="9"/></g>
      <path d="${bowl}" fill="url(#iron)" stroke-width="6"/>
      <g clip-path="url(#belly)">
        <g id="liquid"><path d="M0 0Q35-14 70 0T140 0T210 0T280 0V175H0Z" fill="var(--brew)" stroke="none"/>
          <path d="M0 0Q35-14 70 0T140 0T210 0T280 0" stroke="#fff" opacity=".55" fill="none"/></g>
        <path d="M42 110Q29 170 63 184M78 192L82 193" stroke="white" stroke-width="9" opacity=".36" fill="none"/>
        <path d="M257 124Q244 216 85 202" fill="none" stroke="#271544" opacity=".35" stroke-width="22"/>
      </g>
      <path d="M26 70V86C26 121 254 121 254 86V70" fill="url(#copper)"/>
      <ellipse cx="140" cy="70" rx="114" ry="27" fill="#ffd987"/>
      <ellipse cx="140" cy="70" rx="101" ry="20" fill="var(--brew)"/>
      <g transform="translate(140 70) scale(1 .17)"><g id="whirl" fill="none" stroke="#fff" opacity=".72" stroke-width="9">
        <path d="M-94 0C-78-119 88-92 82 0C76 89-58 78-59 8S43-35 42 3S-24 34-21 0"/></g></g>
      <g id="pot-bubbles" fill="var(--brew)" stroke="#fff" stroke-width="2">${Array.from({length:9},(_,i)=>`<circle cx="${59+i*20}" cy="${65+i%3*5}" r="${4+i%4*2}" style="animation-delay:-${i*.31}s"/>`).join('')}</g>
      <g id="spoon"><path d="M137 70L189 10Q207 2 202 20L146 73" fill="#de8847"/><path d="M194 15L162 48" stroke="#ffde97" stroke-width="3"/>${star(198,13,.85)}</g>
      <g id="pot-face"><g fill="${ink}"><ellipse cx="94" cy="145" rx="10" ry="13"/><ellipse cx="186" cy="145" rx="10" ry="13"/></g>
        <g fill="white" stroke="none"><circle cx="97" cy="141" r="4"/><circle cx="189" cy="141" r="4"/></g>
        <path d="M124 152Q140 160 156 152Q140 189 124 152" fill="#ff8597"/>
        <path d="M78 162h9M193 162h9" stroke="#ff989f" stroke-width="9"/>${star(140,126,.86)}</g>`);
  }

  // the bellows for the fire, and the bowl of stardust
  const bellows = svg('0 0 120 100', `<path d="M22 60L70 14Q104 8 108 44Q112 80 80 88Z" fill="#e8574f"/><path d="M34 60L78 26M36 64L92 48M32 66L84 78" stroke="#9c2f3a" stroke-width="5"/>
    <path d="M22 60L70 14L78 22L30 66Z" fill="#c98250"/><path d="M22 60L80 88L78 97L20 70Z" fill="#c98250"/><path d="M26 56L4 66L8 76L28 70Z" fill="#ffd23f"/><path d="M72 12L88 2M80 92L98 98" stroke-width="11"/><path d="M72 12L88 2M80 92L98 98" stroke="#c98250" stroke-width="5"/>`);
  const stardust = svg('0 0 120 100', `<path d="M14 48Q60 -4 106 48Z" fill="#ffe27a"/>${star(44,34,1.1)}${star(70,28,1.4)}${star(60,46,.9)}<path d="M8 46H112Q108 92 60 94Q12 92 8 46Z" fill="#7a5be0"/><path d="M20 58Q24 78 44 84" fill="none" stroke="#b9a2ff" stroke-width="7"/>${star(66,70,1.2)}`);

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  function mount({ pot, rack, note, onPick, active, onStir, onBlow, onPinch }) {
    pot.insertAdjacentHTML('afterbegin', cauldron());
    const get = id => pot.querySelector('#' + id);
    let angle = 0, drag, lastSound = 0;
    function turn(delta) {
      angle += delta;
      get('whirl').style.transform = `rotate(${angle}rad)`;
      get('spoon').style.transform = `translate(${Math.sin(angle)*64}px, ${Math.cos(angle)*9}px) rotate(${Math.sin(angle)*34-28}deg)`;
      if (performance.now() - lastSound > 110) {
        note(180 + 54*Math.sin(angle), 0, .13, 'sine', .11, 420);
        lastSound = performance.now();
      }
    }
    function stir() {
      if (!active()) return;
      turn(Math.PI * .72);
      if (!M.calm) get('whirl').animate([{rotate:'0deg'},{rotate:'360deg'}], {duration:850,easing:'ease-out'});
      onStir();
    }
    function blow() {
      if (!active()) return;
      note(105,0,.4,'triangle',.13,340);
      if (!M.calm) {
        get('fire').animate([{scale:'1'},{scale:'1.22 1.8',offset:.27},{scale:'1'}],900);
        pot.animate([{filter:'brightness(1)'},{filter:'brightness(1.28)'},{filter:'brightness(1)'}],720);
      }
      onBlow();
    }
    get('fan').innerHTML = bellows; get('pinch').innerHTML = stardust;
    get('fan').onclick = blow;
    get('pinch').onclick = async () => {
      if (!active()) return;
      note(990,0,.2,'sine',.12,1980);
      if (!M.calm) await M.fly(get('pinch'), pot, { html: `<span class="solid">${svg('-14 -14 28 28', star(0,0,1))}</span>`, ms: 420, spin: 260 });
      onPinch();
    };
    let stirred=false;
    get('mix').onclick = () => { if (!stirred) stir(); stirred=false; };
    let spoon;
    get('mix').onpointerdown = e => {
      if (!active() || !e.isPrimary) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      stirred = false;
      spoon = { x:e.clientX, y:e.clientY, distance:0 };
    };
    get('mix').onpointermove = e => {
      if (!spoon || !active() || !e.isPrimary) return;
      const dx=e.clientX-spoon.x, dy=e.clientY-spoon.y;
      const r=pot.getBoundingClientRect();
      const direction = Math.sign((e.clientX-r.left-r.width/2)*dy-(e.clientY-r.top-r.height*.36)*dx) || 1;
      const length = Math.hypot(dx,dy);
      spoon.distance += length;
      spoon.x=e.clientX; spoon.y=e.clientY;
      turn(direction*length/46);
    };
    get('mix').onpointercancel = () => { spoon=null; };
    get('mix').onpointerup = e => {
      if (active() && spoon && e.isPrimary && spoon.distance>24) {
        stirred = true;
        onStir();
      }
      spoon=null;
    };
    function over(e) {
      const r = pot.getBoundingClientRect();
      return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top-15 && e.clientY<=r.bottom;
    }
    function cancel() {
      drag?.copy?.remove();
      drag?.el.classList.remove('lifted');
      pot.classList.remove('waiting');
      drag=null;
    }
    rack.onpointerdown = e => {
      const el=e.target.closest('.bottle');
      if (!el || !active() || !e.isPrimary || e.button) return;
      el.setPointerCapture(e.pointerId);
      drag={el,id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    rack.onpointermove = e => {
      if (drag?.id!==e.pointerId) return;
      if (!active()) return cancel();
      if (!drag.copy) {
        if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8) return;
        const copy=drag.copy=drag.el.cloneNode(true);
        copy.classList.add('carried');
        copy.removeAttribute('id');
        document.body.append(copy);
        drag.el.classList.add('lifted');
        note(390,0,.16,'sine',.13,560);
      }
      const ready=over(e);
      drag.copy.style.transform=`translate(${e.clientX}px,${e.clientY-24}px) translate(-50%,-50%) rotate(${ready?-32:-7}deg)`;
      pot.classList.toggle('waiting',ready);
    };
    rack.onpointercancel = cancel;
    rack.onpointerup = e => {
      if (drag?.id!==e.pointerId) return;
      const {copy,el}=drag;
      const point=copy && {x:e.clientX,y:e.clientY-24};
      cancel();
      if (active() && (!copy || over(e))) onPick(el,point);
    };
    rack.onclick = e => {
      const el=e.target.closest('.bottle');
      if (el && !e.detail && active()) onPick(el);
    };
    async function pour(el, from, color, solid) {
      cancel();
      const r=pot.getBoundingClientRect();
      const at={x:r.left+r.width*.5,y:r.top+r.height*.27};
      const start={x:at.x-53,y:at.y-74};
      const art=el.querySelector('svg')?.outerHTML || el.innerHTML;
      el.classList.add('gone');
      note(410,0,.12,'sine',.1,820);
      if (!M.calm) {
        await M.fly(from || el,start,{html:`<span class="decant">${art}</span>`,ms:from?180:330,lift:14,spin:130});
        const tip=document.createElement('span');
        tip.className='decant tipped';
        tip.style.left=start.x+'px'; tip.style.top=start.y+'px';
        tip.innerHTML=art;
        document.body.append(tip);
        const mouth={x:start.x+26,y:start.y+22};
        for(let i=0;i<5;i++){
          M.fly(mouth,{x:at.x+Math.sin(i)*17,y:at.y},{html:solid || `<i class="drip" style="background:${color}"></i>`,ms:235,lift:0,scale:.7});
          note(400-i*35,i*.016,.14,'sine',.1,730);
          await wait(55);
        }
        tip.remove();
        await wait(135);
      }
      turn(2.6);
    }
    function fill(fraction,color) {
      pot.style.setProperty('--brew',color);
      pot.style.setProperty('--simmer',(2.1-fraction)+'s');
      get('liquid').style.transform=`translateY(${165-fraction*81}px)`;
    }
    return {fill, pour, cancel, stir, blow};
  }
  window.PotionArt = {flask, cauldron, mount, star, svg};
})();
