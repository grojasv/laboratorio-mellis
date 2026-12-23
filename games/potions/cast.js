// The sixteen customers of the lab. Every drawing lives in a square of 100 × 100 and works at every size, so the island can use them too.
// Each face has three looks in it (peep, gasp and grin): the stage shows one at a time.
(function () {
  const ink='#35274e', cream='#fff4c9', gold='#ffcb39', pink='#ff779c';
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const p=(d,c='none',s=ink,w=3)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const e=(x,y,r,c,ry=r,s=ink,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const r=(x,y,w,h,c,rx=3,s=ink,b=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${s}" stroke-width="${b}"/>`;
  const g=(v,x=0,y=0,k=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${v}</g>`;
  const at=(v,x,y,w,a=0)=>g(g(v,-50,-50),x,y,w/100,a);
  const pair=v=>v+`<g transform="translate(100 0) scale(-1 1)">${v}</g>`;
  const dot=(x,y,r,c,ry=r)=>e(x,y,r,c,ry,'none');
  const group=(cls,v)=>`<g class="${cls}">${v}</g>`;
  const frame=v=>`<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${v}</svg>`;
  const eye=dot(-11,0,4,ink,5.5)+dot(-12,-2,1.3,'white');
  function face(x,y,k=1) {
    return g(dot(-17,6,5,pink,2.7)+dot(17,6,5,pink,2.7)+
      group('peep',eye+g(eye,22)+p('M-4 7Q0 3 4 7','none',ink,2.4))+
      group('gasp',dot(-11,0,6,'white',7)+dot(11,0,6,'white',7)+dot(-10,1,3,ink)+dot(10,1,3,ink)+e(0,8,3,ink,4))+
      group('grin',p('M-16 0q5-9 10 0M6 0q5-9 10 0')+p('M-7 5H7Q0 20-7 5Z','#f84e77',ink,2)),x,y,k);
  }
  const paw=(c)=>pair(e(32,88,11,c,6));
  const ear=(c)=>pair(e(23,26,17,c)+dot(23,26,10,'#ffb3af'));
  const spark=p('M50 4Q54 44 93 50Q54 54 50 96Q44 54 7 50Q44 44 50 4Z','#fff4a8','#fffce4');
  const star=p('M50 4L64 32L95 37L73 59L78 91L50 76L22 91L27 59L5 37L36 32Z',gold)+p('M26 44l14-3 9-17','none',cream,5);
  const heart=p('M50 90C-34 34 29-19 50 26C71-19 134 34 50 90Z','#fa527e')+p('M20 40Q21 27 33 28','none','#ffb9cf',6);
  const flower=each(6,i=>g(e(0,-24,14,'#ff739e',20),50,50,1,60*i))+e(50,50,18,gold)+dot(44,45,5,cream);
  const bow=pair(p('M50 43Q-3 1 11 49Q0 99 50 57Z','#ef536c'))+e(50,50,11,gold);
  const wing=p('M93 72C72 29 6-10 8 19Q8 30 33 40C-3 30 10 61 39 61C14 79 60 100 93 72Z','#fffbed')+p('M62 64L32 46M69 72L43 68','none','#b8e4ff',5);
  const people={
    snail:p('M4 86Q25 86 55 65C66 59 51 24 76 24Q101 23 95 59L90 81Q88 95 67 95H16Z','#a7eb80')+
      p('M64 30L60 12M86 29L91 12')+e(60,11,5,gold)+e(91,11,5,gold)+
      e(34,58,31,'#ff9166')+p('M48 86C2 91-1 35 33 36C64 37 61 74 37 72C17 70 26 49 37 53Q44 55 39 61','#ffd15d')+
      p('M13 46l7-7','none',cream,4)+face(79,45,.69),
    ghost:p('M10 80C26 57 4 11 51 9C97 9 73 58 94 76Q97 89 81 82Q74 97 60 85Q50 102 37 87Q24 96 20 83Q5 90 10 80Z','#bde8ff')+
      p('M19 62C20 24 24 15 52 15Q79 16 77 57Q45 73 19 62','#f7fcff','none')+
      pair(p('M20 55C0 49 3 70 25 72','#fff'))+face(49,42,1.21)+at(bow,50,72,26),
    wolf:p('M71 80Q102 85 94 50Q82 68 67 61Z','#8899cb')+paw('#596492')+
      p('M31 86L27 53L12 45L17 39L14 5L39 21Q50 16 62 21L85 4L83 38L92 46L75 56L71 85Z','#93acdf')+
      pair(p('M20 15L31 24L21 31Z','#ff99aa','none'))+
      p('M20 45Q39 38 50 52Q64 37 81 45Q69 69 50 80Q31 67 20 45','#fff2db','none')+face(50,40,1.17)+at(bow,50,72,26),
    mouse:p('M55 81Q101 99 94 67Q91 55 84 68','none',ink,7)+p('M55 81Q101 99 94 67Q91 55 84 68','none','#ffb2b5',3)+
      ear('#c5a5ef')+paw('#ffb2b5')+e(50,61,29,'#c5a5ef',30)+dot(50,69,20,'#fff5db')+e(50,44,31,'#ceb4f8',25)+
      face(50,40,1.02)+pair(p('M31 50L13 47M30 54L14 58','none',ink,1.6))+dot(50,44,3,'#f35282'),
    elephant:group('flippers',pair(p('M42 40C10-28-15 58 20 69Q33 74 42 57Z','#8bb1f0')+dot(20,41,11,'#fac1dd',18)))+
      r(27,52,46,41,'#8bb1f0',10)+p('M50 81V94')+e(50,44,29,'#a2c9ff',31)+face(50,40,1.08)+
      p('M44 53C44 93 79 83 77 63L67 61Q65 74 57 53','#a2c9ff')+p('M47 61l7-2M50 67l6-3','none','#5273a1',2)+at(flower,57,15,21),
    chameleon:p('M67 52C119 59 89 103 66 86Q52 72 69 67Q80 66 76 76L68 74','#73dbc0',ink,4)+
      p('M12 46L9 16L25 21L31 6L46 16L61 5L68 19Q96 33 75 54L65 83H23Z','#89de64')+
      paw('#61c054')+e(45,46,39,'#9ceb75',26)+pair(dot(27,42,12,cream,13))+face(50,43,1.54)+p('M28 66L39 72L50 66L61 72','none','#128d86',4),
    fish:each(12,i=>g(p('M-7-28L0-44L7-28Z','#ffa146'),48,52,1,i*30))+p('M70 53Q99 13 92 52Q100 88 71 64Z','#ff8361')+
      e(45,52,37,'#ffbc47',36)+dot(45,66,29,'#fff3ba',19)+face(45,44,1.27)+pair(p('M21 57Q0 52 8 72Q23 70 26 61','#ff8361'))+
      each(3,i=>dot(32+i*12,27-i%2*4,3,'#e86b45')),
    dragon:pair(p('M32 63L6 41L8 75L24 69L32 80Z','#ff9973'))+paw('#249e91')+
      pair(p('M25 35L23 5L42 25Z',gold))+p('M46 23L52 7L61 22L74 17L72 36Z','#ff795f')+
      r(26,41,48,48,'#45c7a6',18)+dot(50,71,16,'#ffe899',17)+r(18,19,64,43,'#5edbc2',20)+
      face(50,38,1.21)+pair(p('M26 51l6 8 5-6Z','white',ink,2))+p('M40 68H60M41 76H59','none','#f8a453',3),
    cactus:p('M32 75Q5 74 6 46Q6 35 17 38Q21 40 21 51Q21 58 30 58V31C30 3 70 3 70 31V50Q79 50 79 38Q79 25 90 30Q96 32 94 44Q94 66 69 68L68 92H32Z','#51c97f')+
      p('M38 27V80M62 27V79M50 24V82','none','#36a567',3)+face(50,40,.87)+at(flower,37,15,28)+
      p('M10 41L4 36M17 64L10 67M86 50L97 48M34 61L29 54M64 73L70 68M66 31L74 27','none',ink,2)+paw('#48a577'),
    penguin:p('M31 81L15 95H43L50 83L59 95H85L68 78Z','#ffa938')+
      pair(p('M32 32Q8 44 6 70Q17 74 30 57','#40436e'))+e(50,49,32,'#323861',41)+
      p('M50 33C24 10 11 86 50 84C92 86 76 10 50 33Z','#fff7db','none')+face(50,42,.95)+p('M43 47L50 44L57 47L50 54Z','#ffb336',ink,1.6)+
      p('M28 58Q50 66 72 58L75 67L62 70L70 83L58 85L50 70L25 66Z','#ff5864'),
    frog:pair(e(26,76,21,'#58bd52',12))+e(50,61,29,'#85df5b',28)+dot(50,68,20,cream,18)+
      p('M15 35C9 10 34 2 44 20H56C66 2 91 10 85 35C105 69-5 69 15 35Z','#86e462')+
      pair(dot(28,30,11,cream,12))+face(50,31,1.82)+paw('#a4ed63'),
    yeti:pair(p('M20 27Q4 19 18 5Q17 18 35 13Z','#91c9ef'))+paw('#87d2e7')+
      p('M10 79L16 65L7 68Q5 44 17 37L15 26L26 27Q23 12 50 5L47 14L67 9L66 18L83 20L79 32L91 31L85 45L97 68L85 65L89 80L73 78L68 91L57 86L48 94L37 86L28 90L25 80Z','#ebfaff')+
      e(50,45,27,'#91dffa',20)+face(50,42,1.13)+pair(p('M30 54l5 8 4-6Z','white',ink,1.7))+p('M24 70l10 6 8-5 6 8 9-6 10 3','none','#b4dcf6',4),
    octopus:each(5,i=>g(p('M0 0Q-16 33 3 28Q10 25 4 17L13 20Q16 38-2 38Q-23 37-13 0','#ff879e'),25+14*i,55,1,24-i*12))+
      e(50,42,35,'#ff779c',33)+dot(32,23,7,'#ffbaba',4)+face(50,43,1.2)+at(star,73,18,24),
    mole:p('M8 80Q12 16 48 16Q89 16 91 80Q67 96 8 80Z','#745776')+dot(50,61,29,'#f9c8ac',24)+
      pair(e(24,79,17,'#ffb99b',11)+p('M16 79l-2 8M23 78l-1 11M30 79v10','none','#8d544b',2))+
      pair(e(32,40,16,'#b4def3',16,ink,4)+p('M21 38l7-7','none','white',3))+face(50,40,1.5)+e(50,47,7,pink,4),
    bunny:pair(e(34,26,10,'#fff1f7',23)+dot(34,26,5,'#ffacae',17))+paw('#fff1f7')+
      e(50,71,24,'#ffe7ed',22)+e(50,53,32,'#fff6f1',24)+face(50,50,1.15)+at(bow,50,78,25),
    duck:p('M22 51Q-1 39 11 68Q20 94 53 89Q88 90 87 58Z',gold)+
      e(54,39,30,'#ffdf57',28)+face(54,35,1.1)+p('M41 42Q54 37 68 43Q58 55 41 47Z','#ff882b',ink,2)+
      p('M50 65Q30 62 26 73Q38 86 56 74','#ffb934')+p('M35 17Q48 3 73 12L77 22L49 18L25 22Z','#ff6b5c'),
  };
  function model(who) {
    // Garden visitors retain their familiar collection portrait.
    return people[who] || `<text x="50" y="81" font-size="82" text-anchor="middle">${who}</text>`;
  }
  const actor=who=>frame(model(who));
  // Where things go on each body: the mouth, and the top of the head (centre x, y) for a hat, a crown or a cloud.
  const spots={snail:[79,50,79,27],ghost:[49,51,50,11],wolf:[50,49,50,20],mouse:[50,48,50,20],elephant:[50,49,50,15],chameleon:[50,54,47,20],
    fish:[45,54,46,17],dragon:[50,47,50,21],cactus:[50,47,50,10],penguin:[50,48,50,10],frog:[50,44,50,21],yeti:[50,51,48,9],
    octopus:[50,52,50,10],mole:[50,51,48,18],bunny:[50,58,50,27],duck:[54,45,54,13]};
  const spot=who=>spots[who] || [50,60,50,14];
  window.PotionCast={ink,cream,gold,pink,each,p,e,r,g,at,dot,pair,frame,group,model,actor,people,spot,spark,star,heart,flower,bow,wing};
})();
