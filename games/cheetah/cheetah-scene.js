// Fixed scenery is painted once per section or resize. The moving verge, animals and
// performance props are small transparent stamps, shared across all four landscapes.
(function () {
  const { sprite } = window.CHITA_TRACK;
  const M = window.Mellis;
  const places = {
    wood: { sky: ['#6bd4f9','#fffaaf'], dusk: ['#193773','#ea9999'], ground: ['#9cca58','#375f50'], road: ['#edc28a','#84635b'],
      side: ['pine','🌺','pine','🍄','🌿'], animals: ['🐐','🐇','🦔','🐌'], rocks: ['🪵','🪨'] },
    sea: { sky: ['#49bcff','#eafffd'], dusk: ['#243775','#d671a3'], ground: ['#36cace','#12638a'], road: ['#ffe2b7','#846572'],
      side: ['palm','🛟','palm','🐚','⛱️'], animals: ['🦀','🐢','🐬','🐙'], rocks: ['🪣','🏐'] },
    moon: { sky: ['#28266b','#b07ac8'], dusk: ['#0f123c','#654380'], ground: ['#985579','#422c61'], road: ['#b77881','#704c70'],
      side: ['spire','🌵','spire','💎','🪨'], animals: ['🦉','🦎','🦇','🦂'], rocks: ['🌵','🪨'] },
    plain: { sky: ['#ff9b69','#fff59b'], dusk: ['#562762','#ff9664'], ground: ['#d6c358','#827044'], road: ['#dc8851','#995944'],
      side: ['acacia','🌾','acacia','🌱','🌻'], animals: ['🦒','🐘','🦓','🦛'], rocks: ['🪨','🪵'] },
  };
  const makeCanvas = (w, h) => {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    return canvas.getContext('2d');
  };
  function path(c, d, fill, edge, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
  }
  function oval(c, x, y, w, h, color) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x,y,w,h,0,0,7); c.fill();
  }
  const stamps = new Map();
  function stamp(key) {
    if (stamps.has(key)) return stamps.get(key);
    const size = ['whale', 'arch', 'portal'].includes(key) ? 640 : 192;
    const c = makeCanvas(size, size);
    c.scale(size / 100, size / 100);
    c.lineJoin = 'round';
    if (key === 'pine') {
      // Wind-bent pines on the Tramuntana side of the island.
      path(c,'M39 98Q55 75 43 57L19 44 24 40 48 51 59 29 63 36 56 56 82 43 84 47 58 65Q62 82 52 98Z','#a96641','#633837');
      path(c,'M12 46Q-5 40 11 27Q10 10 34 14Q46 -3 65 11Q88 5 88 27Q106 35 89 47Q73 56 62 47Q44 59 32 48Q24 53 12 46Z','#206b58','#194e51');
      path(c,'M7 36Q10 22 22 24Q18 14 35 16Q46 1 62 14Q83 8 86 27Q66 27 61 36Q54 28 39 36Q23 31 7 36Z','#47a45f');
      path(c,'M28 22Q43 16 53 22M62 18Q71 16 77 21',null,'#b3d951',5);
    } else if (key === 'acacia') {
      path(c,'M47 98 43 60 17 38 42 48 37 31 51 49 81 31 56 60 55 98Z','#854339','#633837');
      oval(c,50,31,49,14,'#44693c'); oval(c,39,23,36,12,'#8cab38'); oval(c,70,25,24,10,'#9cc44c');
    } else if (key === 'palm') {
      path(c,'M25 97Q51 56 45 32L52 33Q66 62 37 98Z','#bd7950','#593648');
      path(c,'M50 32Q24 6 3 39Q27 30 39 36Q11 36 13 67Q35 40 49 40Q70 46 76 72Q90 50 62 36Q84 29 99 46Q93 10 54 28Q63 10 79 7Q48 0 50 32Z','#35a653','#185b58');
      oval(c,46,38,7,6,'#83433a'); oval(c,54,42,6,6,'#ac6443');
    } else if (key === 'spire') {
      path(c,'M14 97 25 72 35 65 34 14 42 6 65 9 70 60 83 77 91 97Z','#99466a','#53345c');
      path(c,'M34 14 43 5 65 9 70 60 83 77 51 66 56 49 52 15Z','#da7469');
      path(c,'M34 25 66 29M34 38 68 42M27 72 83 82',null,'#f99e72',4);
    } else if (/^[a-z]+$/.test(key)) {
      const img = new Image();
      img.onload = () => c.drawImage(img, 0, 0, 100, 100);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sprite(key));
    } else {
      c.font = '78px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(key,50,54);
    }
    stamps.set(key, c.canvas);
    return c.canvas;
  }
  // Start loading the vector props while she chooses a race.
  new Set([...window.CHITA_TRACK.pieces.map(p => p.scenery), 'gull','bat','wheel','fish','portal']).forEach(stamp);
  function paint(c, key, x, y, size, angle = 0, brighten = false) {
    let image = stamp(key);
    // Cache the night crowd once instead of filtering every finish frame.
    if (brighten) {
      const lit = key + '-lit';
      if (!stamps.has(lit)) {
        const ctx = makeCanvas(image.width, image.height);
        ctx.filter = 'brightness(1.45)';
        ctx.drawImage(image, 0, 0);
        stamps.set(lit, ctx.canvas);
      }
      image = stamps.get(lit);
    }
    if (angle) { c.save(); c.translate(x,y); c.rotate(angle); x = y = 0; }
    c.drawImage(image, x - size/2, y - size/2, size, size);
    if (angle) c.restore();
  }

  function backdrop(width, height, id, night) {
    const c = makeCanvas(width,height), place = places[id], i = +night;
    c.scale(width / 360, height / 420);
    const sky = c.createLinearGradient(0,0,0,140);
    const [top,bottom] = night ? place.dusk : place.sky;
    sky.addColorStop(0,top); sky.addColorStop(1,bottom);
    c.fillStyle = sky; c.fillRect(0,0,360,144);
    c.fillStyle = place.ground[i]; c.fillRect(0,140,360,280);
    // Keep the sun and the skyline below the three word signs.
    if (night || id === 'moon') {
      for (let n=1;n<55;n++) oval(c,n*127%359,n*73%123,1,1,'#fffada');
    }
    const x = id === 'plain' ? 100 : 265;
    const ratio = 360 * height / (420 * width);
    oval(c,x,89,35 * ratio,35,'#fff8cd33'); oval(c,x,89,26 * ratio,26,'#fff5b4');
    if (id === 'moon') {
      oval(c,x-10,81,5,5,'#edd3a4'); oval(c,x+3,99,7,7,'#edd3a4'); oval(c,x+13,81,3,3,'#edd3a4');
      path(c,'M0 56H41L46 90H87L92 130H119L122 109H155L163 140H213L227 116H248L255 131H279L289 83H333V59H360V148H0Z','#744477');
      path(c,'M0 67H24L31 98H66L73 139H99L117 165H0ZM360 78H329L327 114H305L295 141H266L248 163H360Z','#bf636f');
      path(c,'M0 112H68M0 122H70M332 91H360M303 129H360',null,'#f99a77',5);
    } else if (id === 'wood') {
      path(c,'M0 92 44 102 83 70 101 74 118 68 156 112 183 94 231 130 285 95 315 111 360 70V150H0Z','#6a99a7');
      path(c,'M44 102 83 70 101 74 118 68 86 106 88 90ZM158 113 183 94 172 120Z','#ffe4b9');
      path(c,'M0 102Q45 99 138 139Q202 112 236 126L360 95V154H0Z','#529572');
      for(let n=0;n<20;n++) paint(c,'pine',n*19,134,25+13*Math.sin(n));
      path(c,'M209 142V120H254V142ZM242 142V108H253V142Z','#fff0bf','#96654a',1);
      path(c,'M204 121 223 111 242 121ZM239 108 248 99 256 108Z','#d56a45','#844433',1);
      path(c,'M219 141V130H227V141M246 112H249V118H246Z','#473952');
      // Dry-stone terraces below the peaks.
      path(c,'M0 154 141 148M0 168 106 158M360 154 226 148M360 168 261 158',null,'#d7bd89',6);
    } else if (id === 'sea') {
      path(c,'M0 128 38 113 75 119 110 140H0ZM360 107 325 124 290 127 262 140H360Z','#568e9f');
      for (let n=0;n<54;n++) oval(c,n*67%360,146+n*19%164,3+n%16,1.3,'#d7fff885');
      paint(c,'ship',58,139,47); paint(c,'light',321,112,47);
    } else {
      path(c,'M0 130Q67 70 153 126T360 103V149H0Z','#ce7851');
      path(c,'M0 132Q103 111 182 144Q263 107 360 122V155H0Z','#a99c42');
      paint(c,'acacia',48,119,76); paint(c,'acacia',294,128,50);
    }
    if (night) { c.fillStyle = '#140f3636'; c.fillRect(0,0,360,420); }
    return c.canvas;
  }
  const tau = 2 * Math.PI;
  // A performance runs on its own short clock. No gate, question or obstacle is live.
  function perform(c, piece, fraction, gold, aspect, bend, hill, kick) {
    const t = M.calm ? .5 : fraction;
    const { feature, scenery } = piece;
    const h = Math.sin(Math.PI*t);
    const draw = (key,x,y,size,angle) => {
      c.save(); c.translate(x,y);
      if (key !== 'arch' && key !== 'portal' && key !== 'whale') c.scale(Math.min(1,aspect), Math.min(1,1/aspect));
      paint(c,key,0,0,size,angle);
      c.restore();
    };
    const enter = Math.min(1,t/.28), exit = Math.max(0,(t-.73)/.27);
    const far = (1-enter)**2, past = exit**2;
    // Vanishing point follows the road. Props grow out of it and sweep past
    // the camera at full colour, with a different exit for each side.
    const fly = (key,x,y,size,angle=0,side=1) => {
      const zoom = 1 - far + past*.6;
      draw(key,x+(180+bend*360-x)*far+side*past*530,y+(146-hill*420-y)*far,size*zoom,angle);
    };
    const bushes = (x,y) => {
      oval(c,x,y,72,17,'#375c49');
      oval(c,x-31,y-6,32,14,'#579346');
      oval(c,x+26,y-11,39,19,'#7baa3b');
      oval(c,x-4,y-15,23,14,'#9cc44c');
    };
    if (feature === 'fish') {
      for (let i=0;i<3;i++) {
        const u = (t-i*.11)/.78;
        if (u<=0 || u>=1) continue;
        draw('fish',426-u*492,251-(132+57*kick+i*19)*Math.sin(Math.PI*u),78+i*8,1.3-2.6*u);
      }
    } else if (feature === 'lift') {
      const deck = 378 - h * 172;
      draw('whale',208,deck+72+132*(far+past),410);
      path(c,`M45 ${deck-8}H315L360 ${deck+10}H0Z`,'#ffde92','#6a474b',4);
      path(c,`M0 ${deck+10}H360V${deck+18}H0Z`,'#b76747','#6a474b',3);
      for(let n=0;n<6;n++) draw('💦',125+n*22+(n-2.5)*kick*24,deck-32-82*kick-75*Math.sin((n/6+t)*Math.PI)+200*(far+past),28+14*kick);
    } else if (feature === 'lights' || feature === 'bat') {
      const lit = feature === 'lights';
      for (let i=2;i>=0;i--) {
        const u = (t-i*.23)/.54;
        if (u<=0 || u>=1) continue;
        const z = u*u;
        const x = 180 + bend * 360 * (1-z) ** 2, y = 116 + z*112 - hill*420*(1-z);
        draw(lit ? 'portal' : scenery, x, y, 108*u + z*1020);
      }
      for (let i=0;i<12;i++) {
        const a = t*tau + i*2.4, side = i%2 ? 1 : -1;
        if (!lit) fly('bat',180+Math.cos(a)*(69+i*11+kick*88),127+Math.sin(2*a)*76,28+i*6,.3*Math.cos(a*4),side);
        else {
          const z = (t + i/12) % 1;
          const x = 180 + bend*360*(1-z)**2 + side*(30 + 137*z + past*480 - kick*57) + 22*Math.sin(2*a);
          const y = 92 + z*175 + 65*Math.cos(a), r = (4 + 8*z + kick*5) * (.8 + .35*Math.sin(a*3)) * (1-far);
          oval(c,x,y,4*r,4*r,'#fcff7c25'); oval(c,x,y,2*r,2*r,'#fff68666');
          oval(c,x-r,y-r,r,.6*r,'#ecffff'); oval(c,x+r,y-r,r,.6*r,'#ecffff');
          oval(c,x,y,r*.75,r,'#fff774');
        }
      }
    } else if (feature === 'wheel') {
      fly('mill',103,165,204,0,-1); fly('wheel',103,130,205,t*tau*1.8+kick*1.2,-1);
      for(let n=0;n<6;n++) fly('🍃',133+((t*2+n*.4)%1)*254,143+(76+kick*67)*Math.sin(t*7+n),43,7*t+n);
    } else if (feature === 'gull') {
      fly('light',64,151,154,0,-1);
      for(let n=0;n<6;n++) {
        const a=t*tau*1.25-n*.54;
        fly('gull',189+(122+51*kick)*Math.cos(a),116+(86+40*kick)*Math.sin(a),80+26*Math.sin(a),.7*Math.cos(a));
      }
    } else if (feature === 'regatta') {
      for(let i=0;i<3;i++) {
        const x=461-t*875+i*149;
        draw('ship',x,104+i*29-48*kick,130+i*19,.14*Math.sin(t*16+i)+kick*.27);
        draw('💦',x-54,163+i*37,42+35*kick);
      }
    } else if (feature === 'comet') {
      for(let i=0;i<7;i++) {
        const u=(t-i*.078)/.53, x=450-700*u, y=10+(i*53)%137+u*121-68*kick;
        path(c,`M${x} ${y}l118 -31`,null,'#ffed8f88',7+i*2);
        draw('star',x,y,34+i*11+32*kick,t*5);
      }
    } else if (feature === 'orbit') {
      fly('planet',180,122,211,.26*Math.sin(t*tau)+kick*.68,-1);
      for(let i=0;i<3;i++) {
        const a=t*tau+i*tau/3;
        fly('star',180+(146-60*kick)*Math.cos(a),122+(69+51*kick)*Math.sin(a),49+20*Math.sin(a),a);
      }
    } else if (feature === 'flight') {
      for(let i=0;i<5;i++) fly('balloon',39+i*69,313-320*t+81*Math.cos(i*4)-85*kick,80+27*(i%3),.15*Math.sin(t*8+i),i<2?-1:1);
    } else if (feature === 'rainbow') {
      const x = 65-147*(far+past);
      for (const [i,color] of ['#ff6063','#ffaf3f','#fff387','#6fdf8c','#54daff','#aa7ffd'].entries()) {
        c.beginPath(); c.arc(x+137-past*220,179,128-i*10,Math.PI, Math.PI*(1+Math.min(1,t*2))); c.strokeStyle=color; c.lineWidth=11; c.stroke();
      }
      bushes(x,174+44*Math.min(1,1/aspect));
      draw('elephant',x,174,128);
      for(let n=0;n<8;n++) {
        const u = (t*3+n/8)%1;
        const spray = Math.min(1, t*2);
        draw('💦',x+42+spray*u*(215-kick*130)+25*Math.sin(n)-past*220,192-121*Math.sin(u*Math.PI)+u*104,34+12*kick);
      }
    } else if (feature === 'flutter') {
      const x = 286+183*(far+past), y = 298-146*h;
      draw('giraffe',x,y,181,-.21);
      bushes(x+31,y+84*Math.min(1,1/aspect));
      for(let i=0;i<9;i++) fly('🦋',180+(123+91*kick)*Math.cos(5*t+i*.7),141+(97+66*kick)*Math.sin(t*9+i*2),35+i*4,.6*Math.sin(t*20+i),i%2?1:-1);
    }
    if (gold) for (let i=0;i<5;i++) fly(piece.gold,34+i*73,56+25*Math.sin(t*tau+i),41);
  }
  window.CHITA_SCENE = { places, backdrop, paint, perform };
})();
