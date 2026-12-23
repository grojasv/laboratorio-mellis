// The places of the sixteen stories and the things that take part in them, all drawn. A place goes on well beyond the square where the
// actors play (x and y from 0 to 100), so a long phone sees more sky and a sideways phone sees both wings of the set.
(function () {
  const {p,e,g,r,at,dot,pair,each,group,frame,star,heart,flower,spark,wing,bow,ink,cream,gold,pink}=window.PotionCast;
  const blue='#74dafe', white='#fffbee', red='#ee525e', mint='#51d29e';
  const cloud=p('M18 72C-3 72-1 44 20 44C20 11 66 8 68 37C104 29 104 73 83 72Z',white,'#c7e0f6',3);
  const leaf=p('M12 88Q-4 19 91 7Q94 91 12 88Z',mint)+p('M8 95L65 36');
  const note=p('M28 66V21L87 7V71Q83 94 61 85Q50 68 76 63V31L39 40V78Q33 98 12 88Q-3 69 28 66Z','#ff597e');
  const bubble=e(50,50,45,'#adfaff63',45,'#efffff',5)+p('M19 48Q24 23 43 23','none','white',7)+p('M63 84L79 73','none','#ffbcec',6);
  const fish=p('M27 50Q65 8 96 50Q69 91 27 59L5 78Q17 50 5 29Z','#ff886e')+p('M52 32L52 76M68 29V76','none',cream,8)+dot(81,47,5,ink);
  const drop=p('M50 4C51 19 83 45 83 62A33 33 0 1 1 17 62C17 43 45 21 50 4Z',blue)+p('M29 56L36 42','none','white',7);
  const carrot=p('M43 32Q28-2 48 11Q60-6 59 16Q92-4 58 38Z',mint)+p('M23 32Q51 17 77 32L49 96Z','#ff8939')+p('M33 43l18 1M45 63h15','none','#ba4d30',4);
  const cap=p('M18 57Q15 9 50 9Q85 9 82 57Z',red)+r(10,48,80,22,white,8)+e(50,7,10,white)+at(star,50,32,23);
  const hat=r(20,18,60,61,'#41376b',8)+r(20,51,60,16,'#ea4774')+r(6,66,88,14,'#75468c',6)+at(star,50,58,22);
  const crown=p('M17 79L6 23L32 44L50 12L68 44L94 23L83 79Z',gold)+r(16,71,68,16,'#ffae22')+at(heart,50,57,24);
  const cheese=p('M7 47L76 15Q94 31 94 49V82H7Z','#ffae28')+p('M7 47H94Q85 22 76 15Z','#ffe569')+
    [[27,62,7],[66,67,10],[66,35,5],[88,57,4]].map(([x,y,d])=>dot(x,y,d,'#d47721')).join('');
  const key=p('M45 38H90V66H76V54H65V63H55V54H45Z',gold)+e(28,46,22,gold)+e(28,46,9,cream);
  const moth=pair(p('M50 48Q7-6 5 38Q7 60 24 56Q2 89 47 76Z','#f3acff')+dot(25,41,9,cream))+e(50,54,10,'#7864a2',23)+p('M50 35L37 16M50 35L63 16');
  const glasses=p('M6 38Q46 27 50 40Q56 28 94 38L86 62Q65 76 50 47Q35 76 13 62Z','#242145')+pair(p('M21 54L31 42','none',blue,5));
  const egg=e(50,50,35,white,43)+dot(33,34,7,'#f1cb98')+dot(65,47,6,'#f1cb98');
  const mic=r(45,28,10,63,'#adb8e6')+e(50,88,28,'#665689',7)+e(50,29,20,'#707399',24)+p('M39 19H61M36 29H64M39 39H61','none',cream,4);
  const cone=p('M20 17H80L50 95Z','#e9994a')+p('M33 42l27-19M44 62l21-17M40 23l25 16M36 45l18 13','none',cream,4);
  const rainbow=each(6,i=>p(`M${6+i*6} 73a${44-i*6} ${44-i*6} 0 0 1 ${88-12*i} 0`,'none',['#ff5d74','#ff963c',gold,mint,blue,'#9669df'][i],7));
  const pearl=e(50,50,38,'#ffdaed')+dot(40,38,16,white);
  const shell=p('M50 90C-17 73 1 31 21 33Q20 9 41 19Q54-1 65 21Q89 12 82 36Q120 44 50 90Z','#ff91a9')+p('M22 39L46 78L41 28M65 30L51 78L80 43','none',cream,4);
  const cup=e(75,48,20,cream,15)+e(75,48,10,'#c57072',7)+e(45,81,41,blue,7)+p('M7 31H81Q80 80 46 80Q10 80 7 31Z',white)+e(44,31,37,'#a04f38',7)+at(heart,44,57,27);
  const house=r(11,38,78,56,'#ffa463')+p('M3 42L50 4L97 42Z',red)+r(38,60,23,34,'#734872',9)+pair(r(16,52,15,20,cream))+at(heart,50,28,18);
  const mirror=e(50,48,39,'#ffd174',46)+e(50,48,32,'#a1f2ff',39)+p('M28 48L54 20M40 63L69 32','none','white',6);
  const lily=e(50,61,46,'#52be70',17)+p('M52 60L83 68')+at(flower,46,42,44);
  const moon=e(50,50,44,'#ffe899')+dot(27,46,9,'#edc460')+dot(63,24,7,'#edc460')+dot(65,78,10,'#edc460');
  const flake=each(6,i=>g(p('M0 0V-40M-9-33L0-21L9-33','none','white',5),50,50,1,60*i));
  const snowball=e(50,50,44,'#cfeaff')+dot(41,40,30,white);
  const disc=e(50,50,46,'#342450')+each(3,i=>e(50,50,26+7*i,'none',26+7*i,'#7771a4',2))+e(50,50,19,pink)+e(50,50,5,cream)+p('M37 18L43 28M45 15L49 26','none','white',3);
  const umbrella=p('M50 28V82Q48 98 37 85')+p('M5 56Q50-25 95 56Q72 44 67 57Q50 45 33 57Q24 45 5 56Z',red)+p('M33 57Q47-18 67 57Q50 45 33 57Z',cream);
  const flag=p('M21 94V10','none',ink,6)+r(21,9,69,46,white,1)+each(6,i=>r(21+17*(i%2*2+(i>>1)%2),9+15*(i>>1),17,15,ink,0,'none'));
  const cupRace=p('M33 22H8Q9 54 37 51M67 22H92Q91 54 63 51','none',gold,9)+p('M20 13H80Q80 58 54 63V76H69V87H31V76H46V63Q20 58 20 13Z',gold)+at(star,50,35,29);
  const tree=r(41,52,17,45,'#976041')+p('M50 1L18 41H27L9 68Q50 88 91 68L73 41H82Z','#286c64')+p('M50 1L18 41L36 35L45 42L62 34L82 41Z',white);
  const wand=p('M14 93L72 34','none',ink,12)+p('M14 93L72 34','none',pink,6)+at(star,70,30,55);
  const ring=e(50,48,39,'none',39,'#e18836',11)+e(50,48,39,'none',39,gold,6);
  const drum=e(50,72,42,'#9b4865',14)+r(8,28,84,45,'#fa585f')+p('M9 33L23 68L37 33L51 68L65 33L79 68L91 33','none',cream,5)+e(50,28,42,cream,14);
  const sun=each(12,i=>g(p('M-8 -36L0 -49L8 -36Z','#ffb52e'),50,50,1,i*30))+e(50,50,35,'#ffd94f')+dot(39,38,9,'#fff0a6')+
    group('cosy',p('M37 48q4-6 8 0M55 48q4-6 8 0')+p('M40 59Q50 71 60 59','none')+dot(32,57,5,pink,3)+dot(68,57,5,pink,3))+
    group('cold',e(41,47,4,ink,5)+e(59,47,4,ink,5)+p('M38 62l5-4 5 4 5-4 5 4 4-4','none')+p('M16 72Q50 92 84 71L87 82Q50 104 13 83Z','#5f8cf0')+p('M64 82L70 99L82 95L76 77Z','#5f8cf0')+p('M30 80l3 10M46 84v10M60 83l-1 9','none','#cfe0ff',4));
  const pile=p('M-20 100Q-14 52 14 48Q26 22 50 24Q78 20 88 48Q114 54 120 100Z','#f6fbff','#a9cdee')+p('M8 66Q22 50 34 54M62 42Q78 42 82 54','none','#cfe4f7',5);
  const tower=(a,b,c)=>r(12,40,76,54,a)+r(6,28,22,66,a)+r(72,28,22,66,a)+r(38,18,24,40,a)+pair(p('M2 29L17 4L32 29Z',b))+p('M33 19L50-6L67 19Z',b)+p('M40 94V74Q50 60 60 74V94Z',c)+
    pair(r(13,42,8,12,c,4))+r(46,30,8,12,c,4)+p('M34 50h32M34 61h32','none',c,2);
  const sandcastle=tower('#ffd58a','#f3a952','#b9743d'), icecastle=tower('#d3f1ff','#79c8ff','#4f86cf'), goldcastle=tower('#ffe27a','#ffb52e','#c5722a');
  const parasol=p('M50 20V98','none',ink,7)+p('M50 20V96','none',cream,3)+p('M4 50Q10 8 50 8Q90 8 96 50Q84 42 73 50Q62 41 50 50Q38 41 27 50Q16 42 4 50Z',red)+p('M27 50Q31 14 50 8Q69 14 73 50Q62 41 50 50Q38 41 27 50Z',cream);
  const palm=p('M46 98Q58 60 46 34','none',ink,11)+p('M46 98Q58 60 46 34','none','#b9794a',6)+each(5,i=>g(p('M0 0Q26-22 46 4Q24-6 0 0Z',i%2?'#2f9e6c':mint),47,34,1,[-15,28,-62,165,212][i]))+dot(42,38,5,'#7a4a2f')+dot(51,40,5,'#7a4a2f');
  const icecream=g(cone,18,40,.64)+each(3,i=>e([34,66,50][i],[40,40,20][i],20,['#ff9bc0','#fff2c4','#8be0c3'][i]))+dot(44,12,6,white)+e(50,1,7,red);
  const cake=e(50,88,46,'#bfe3ff',8)+r(12,58,76,30,'#ffb3cc',8)+p('M12 66Q22 80 31 67Q41 80 50 67Q60 80 69 67Q79 80 88 66V60Q88 56 80 56H20Q12 56 12 60Z',white)+r(26,34,48,24,'#b98cf0',8)+
    p('M26 40Q34 52 42 41Q50 52 58 41Q66 52 74 40V38Q74 32 68 32H32Q26 32 26 38Z',white)+r(46,14,8,20,'#8be0ff',2)+at(heart,50,76,12);
  const flame=p('M50 96C6 84 18 46 40 30Q40 50 50 50Q58 30 48 4C92 28 98 88 50 96Z','#ff7a3a')+p('M50 92C28 82 38 60 52 48Q70 78 50 92Z','#ffe26b','none');
  const party=p('M20 92L50 6L80 92Q50 102 20 92Z','#46b8ff')+p('M36 48L70 62M28 72L78 88','none',cream,7)+at(star,50,8,26);
  const mound=p('M2 96Q12 40 50 36Q88 40 98 96Z','#9b6a4a')+p('M26 70l8-6M58 58l9 4M66 80l8-2','none','#6f4632',4);
  const hole=e(50,70,46,'#5b4a92',16)+e(50,73,37,'#2b2057',11);
  const rocket=pair(p('M34 62L10 92L36 86Z',red))+p('M50 2Q82 30 70 86H30Q18 30 50 2Z',white)+p('M50 2Q65 14 70 30H30Q35 14 50 2Z',red)+e(50,50,13,blue)+dot(45,45,4,white)+r(36,84,28,8,'#7c8bb5');
  const saturn=e(50,50,28,'#ffa9d4')+p('M30 40Q50 50 72 38M28 56Q50 66 74 54','none','#e678b5',4)+p('M22 56Q-10 74 22 74Q70 70 92 40Q104 22 76 38','none',gold,7);
  const ball=p('M50 0V16','none',ink,3)+e(50,54,38,'#c5d4f5')+each(4,i=>p(`M${14+i*2} ${36+i*12}H${86-i*2}`,'none','#7a8cc4',2))+each(3,i=>e(50,54,8+i*13,'none',38,'#7a8cc4',2))+dot(36,38,6,'white')+dot(62,62,4,'#ffd1f0')+dot(48,74,4,'#fff3a6');
  const goldball=ball.replace('#c5d4f5','#ffd24a').replaceAll('#7a8cc4','#c98a1a');
  const medal=p('M30 2L46 46M70 2L54 46','none',red,12)+e(50,66,30,gold)+at(star,50,66,36);
  const lamp=at(spark,50,50,100)+e(50,50,28,'#fff3a0');
  const glow='<div class="glow"></div>', beam=c=>`<div class="beam" style="--c:${c}"></div>`, rays='<div class="rays"></div>', light='<div class="lightbox"></div>';
  const eyes=pair(e(28,50,17,cream,20))+pair(dot(31,52,8,ink,10));
  const splat=c=>p('M21 28L13 14Q28-1 44 16Q80-6 74 28Q113 21 83 51Q109 78 71 76Q58 108 38 79Q-9 96 18 58Q-8 39 21 28Z',c,'none')+dot(12,86,6,c)+dot(94,30,5,c)+dot(88,92,8,c)+dot(36,30,6,'#ffffff88');
  const beard=p('M4 44Q-4 26 14 24Q18 4 38 10Q52-4 66 10Q86 6 88 26Q104 32 94 48Q92 62 76 58Q68 74 52 64Q36 76 26 58Q8 62 4 44Z',white,'#c7e0f6',3);
  const whirl=each(5,i=>p(`M${50-44+i*7} ${18+i*16}Q50 ${34+i*16} ${50+44-i*7} ${18+i*16}Q50 ${4+i*16} ${50-44+i*7} ${18+i*16}`,'none','#d5f6ff',5));
  const dizzy=each(5,i=>at(star,50+40*Math.cos(i*1.257),50+12*Math.sin(i*1.257),18));
  const plait=p('M50 2Q30 14 50 26Q70 38 50 50Q30 62 50 74Q66 84 50 96','none',ink,22)+p('M50 2Q30 14 50 26Q70 38 50 50Q30 62 50 74Q66 84 50 96','none','#ff879e',15)+p('M42 14l14 6M58 38l-14 6M42 62l14 6','none',ink,3)+at(bow,50,90,40);
  const crab=pair(p('M22 40Q0 34 6 14L16 20L24 10Q34 26 26 42Z','#ff6a4d')+p('M22 72L8 82M24 80L14 94','none',ink,5))+e(50,64,34,'#ff7a5c',24)+pair(p('M38 42V30','none',ink,4)+e(38,28,7,'white')+dot(39,28,3.4,ink))+p('M40 66Q50 78 60 66','none')+dot(28,66,5,pink,3)+dot(72,66,5,pink,3);
  const bee=pair(e(34,30,18,'#e6f8ff',13))+e(50,58,32,gold,24)+p('M42 36Q36 58 42 80M58 36Q64 58 58 80','none',ink,7)+dot(30,54,3.6,ink)+p('M24 62q4 4 8 1')+p('M82 58l12 2');
  const lens=e(50,50,46,'#bdeaff66',46,'white',7);
  const board=p('M10 78Q50 60 90 78Q96 90 82 90H18Q4 90 10 78Z','#ffd15c')+p('M22 80Q50 70 78 80','none',red,5);
  const wheel=e(50,50,47,'#ffcf4a')+p('M50 50L84 18A47 47 0 0 1 97 50Z','#ffe98f')+[[30,30,8],[28,64,10],[60,74,8],[52,28,5]].map(([x,y,d])=>dot(x,y,d,'#d98f1f')).join('');
  const mushroom=p('M36 50Q30 92 34 94H66Q70 92 64 50Z',cream)+p('M4 54Q6 8 50 8Q94 8 96 54Q50 66 4 54Z',red)+dot(32,34,9,cream)+dot(62,26,7,cream)+dot(74,44,6,cream)+dot(50,48,5,cream);
  const top_=p('M50 98L22 54H78Z','#ff9d3c')+p('M8 44Q50 72 92 44Q80 22 50 22Q20 22 8 44Z','#4ac6e8')+p('M10 45Q50 66 90 45','none',cream,5)+r(44,4,12,20,gold,5);
  const door=r(18,8,64,88,'#a8653c',30)+r(28,20,44,74,'#c98250',22)+dot(62,58,5,gold)+at(heart,50,38,20);
  const spring=p('M20 96H80M26 84H74L26 70H74L26 56H74L26 42H74','none',ink,8)+p('M26 84H74L26 70H74L26 56H74L26 42H74','none','#9fb0e0',3)+e(50,28,30,'#ff8aa9',14);
  const veil=p('M14 92Q8 6 50 6Q92 6 86 92L72 80L60 94L50 80L40 94L28 80Z','#ffffff33')+p('M14 92Q8 6 50 6Q92 6 86 92L72 80L60 94L50 80L40 94L28 80Z','none',ink,3).replace('stroke-width','stroke-dasharray="7 9" stroke-width')+dot(38,44,5,ink,7)+dot(62,44,5,ink,7)+p('M42 58Q50 66 58 58');
  const balloons=p('M50 98L22 60M50 98L78 60M50 98V44','none',ink,2.4)+e(20,40,18,'#ffd24a',22)+e(80,40,18,'#5cc8ff',22)+e(50,24,19,red,23)+dot(13,32,4,cream,6)+dot(73,32,4,cream,6)+dot(43,15,4,cream,6);
  const twin=pair(e(28,34,19,cream)+dot(24,32,3,ink)+dot(33,32,3,ink)+p('M24 41q4 4 8 0')+p('M10 94Q8 54 28 54Q48 54 46 94Z','#a884ff'));
  const props={
    sun, pile, sandcastle, icecastle, goldcastle, parasol, icecream, cake, flame, party, mound, hole, rocket, saturn, goldball,
    medal, lamp, eyes, beard, whirl, dizzy, plait, crab, bee, lens, board, wheel, mushroom, top:top_, door, spring, veil, twin,
    balloons, star, heart, flower, wing, spark, bow, flag, cupRace, cloud, leaf, note, bubble, fish, drop, carrot, cap, hat, crown,
    cheese, key, moth, glasses, egg, mic, rainbow, pearl, shell, cup, house, mirror, moon, flake, snowball, disc, umbrella, wand,
    ring, drum,
  };
  const sky=(a,b)=>`<defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+r(-150,-100,400,300,'url(#wash)',0,'none');
  const scatter=(n,v,w,t,h)=>each(n,i=>at(v,-55+i*37%210,t+i*29%h,w*(.5+i%5/6),i%4*6));
  const floor=(y,c)=>r(-140,y,380,160,c,0,ink,.9);
  const hills=(y,c)=>p(`M-140 ${y}q30-34 60 0t60 0t60 0t60 0t60 0t60 0V220H-140Z`,c,'none');
  const rail=(y,c)=>r(-130,y,360,3,c,.5,ink,.7);
  const stripes=(y,c)=>each(11,i=>r(-140,y+i*9,360,9,c,0,'#614059',.6));
  const trees=each(14,i=>at(tree,-65+i*17,44+i%3*3,45+i%2*12));
  const curtains=c=>pair(each(5,i=>p(`M${-64+i*16}-70v200q17-42 17-92V-70Z`,c,'#702340',1)))+
    each(13,i=>e(-75+i*20,-8,16,c,17,'#932e47',1));
  const bunting=p('M-80-16Q48 38 180-16','none',ink,1)+each(26,i=>g(p('M-4 0H4L0 9Z',[gold,red,blue,mint][i%4],ink,.6),-75+i*10,11-(i-12.5)**2*.16,1,(12-i)*2));
  const night=sky('#150d3a','#6c59bd')+scatter(64,spark,3,-42,104);
  const sea=(a,b)=>sky(a,b)+each(9,i=>p(`M${i*31-80}-60l-38 138 19-4 33-134`,'#ffffff14','none'))+
    scatter(36,bubble,4,-35,105)+hills(68,'#217e9c')+hills(84,'#1da2a5')+floor(83,'#ffcf8b')+
    each(13,i=>at(shell,-60+i*21,88+i*9%30,10+i%6,21*i))+
    pair(each(4,i=>at(leaf,-12+i*4,75,47,-70+i*11)));
  const wood=stripes(79,'#c78056')+rail(79,'#ffbc74');
  const roofs=each(14,i=>at(house,-80+i*20,60+i*3%13,26+i%4*4));
  const sets={
    dash:sky('#35b8fa','#fff9bd')+scatter(10,cloud,29,-45,72)+hills(61,'#91cf6b')+hills(69,'#56b579')+floor(71,'#e97c60')+rail(72,cream)+rail(89,cream)+floor(95,'#98d647')+scatter(28,flower,9,99,59)+bunting+g(bunting,260,0),
    light:night+roofs+stripes(76,'#574375')+rail(76,'#ab83d1'),
    day:sky('#ffb36b','#ffe9a8')+scatter(9,cloud,24,-50,60)+roofs+stripes(76,'#b9735f')+rail(76,'#ffd6a0'),
    sing:sky('#230c46','#cf588f')+each(3,i=>p(`M${5+i*45}-38L${i*31} 82H${44+i*31}Z`,'#fffabb33','none'))+wood+curtains('#d83757')+scatter(12,note,7,-24,42)+each(14,i=>e(i*16-54,114+i%3*5,12,'#46204c',15,ink,1)),
    grow:sky('#ffd8a1','#f57a75')+each(16,i=>r(-70+i*16,-60,7,142,'#fff2c44f',0,'none'))+
      each(2,i=>rail(-2+i*34,'#98543b')+each(8,j=>j>1&&j<6?'':at([egg,cup,cheese][(j+i)%3],-43+j*26,-11+i*34,22)))+wood+floor(98,'#a84f4a'),
    float:sky('#6379fa','#fff0ad')+dot(70,-7,22,cream)+scatter(14,cloud,35,-52,116)+hills(99,'#be8acc')+hills(112,'#7882d8')+floor(125,'#4388be')+at(cloud,38,83,79),
    rainbow:sky('#116063','#98e69e')+scatter(25,leaf,36,-52,95)+pair(p('M-18-60Q26 4-2 85','none','#3d6555',11))+floor(80,'#3b9767')+p('M-60 92L136 73','none','#613842',13)+p('M-60 90L136 71','none','#b67449',7)+scatter(26,leaf,28,100,54),
    bubbles:sea('#42e2e8','#0063a8')+at(shell,72,82,39)+scatter(15,pearl,4,91,36),
    tiny:sky('#9d77c6','#ffc08e')+scatter(17,star,6,-45,99)+at(house,75,44,59)+wood+floor(103,'#814980')+each(11,i=>at(heart,-38+i*18,111,12)),
    bloom:sky('#ff8965','#ffefaf')+dot(71,5,24,'#ffe08a')+hills(55,'#da725a')+hills(73,'#ffad4f')+floor(80,'#ffdb85')+pair(p('M3 78V31M2 57Q-11 60-10 44M3 67Q14 71 13 52','none','#479e7e',7))+scatter(21,flower,9,91,62),
    twins:night+at(moon,18,-7,23)+trees+floor(66,'#aadfff')+each(12,i=>e(32+i*31%70,70+i*10,47,'none',3,'#e7fdff',1.1)),
    bounce:sky('#4fb6de','#ffd994')+hills(55,'#66bf77')+floor(62,'#298aa4')+scatter(20,lily,15,76,81)+pair(each(4,i=>p(`M${i*5-8} 104q0-60 -12-65`,'none','#608738',2)))+at(lily,45,87,56),
    beach:sky('#43c3f5','#ffeeb5')+scatter(8,cloud,26,-55,60)+floor(56,'#2aa7d8')+each(9,i=>p(`M${-130+i*42} ${62+i%3*4}q8-5 16 0t16 0`,'none','#bff1ff',1.4))+hills(80,'#ffe09a')+floor(84,'#ffd583')+at(palm,8,55,62)+scatter(16,shell,5,92,60),
    meadow:night+at(moon,72,4,24)+hills(66,'#2f6d72')+hills(78,'#3f8f70')+floor(84,'#4ea66f')+scatter(18,flower,6,92,60),
    snow:sky('#64a0ce','#defdfb')+scatter(70,flake,5,-45,140)+trees+at(house,79,49,42)+hills(77,'#bddfff')+hills(94,'#fafcfc')+floor(122,'#d4f1ff'),
    spin:sea('#4c4099','#213764')+g(p('M-15 44Q36 105 99 68L111 34Z','#80536a',ink,1)+p('M40 54V-32M23 14H73','none','#9b644e',4)+p('M44-29L82 10H44Z',cream,ink,1)+each(4,i=>e(21+i*20,56,4,'#342749',4,gold,1)),4,4,1,-11)+scatter(22,star,8,90,64),
    moon:night+at(ring,16,1,29,25)+dot(16,1,10,'#de86cf')+floor(80,'#9587cb')+hills(94,'#c9b9ff')+each(15,i=>e(i*31%180-40,94+i*11%64,9,'#847ab7',3,'#e3dbff',1)),
    hide:sky('#2f2359','#854198')+each(12,i=>p(`M50-33L${i*22-98} 88h13Z`,'#ffffff16','none'))+wood+curtains('#743faf')+bunting+at(wand,75,24,35)+at(star,15,24,11),
    rain:sky('#566696','#9ae1d6')+scatter(13,cloud,49,-36,64)+roofs+floor(70,'#339cc0')+each(10,i=>p(`M-60 ${73+i*8}q6 5 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0`,'none','#80e3ea',1)),
  };
  // A place as a drawing of its own. Two can be on the stage at once, so each one gets its own gradient.
  let washes=0;
  const paint_=(name,box='-150 -100 400 300')=>{
    const id='wash'+(++washes);
    return `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${sets[name].replace('id="wash"',`id="${id}"`).replace('url(#wash)',`url(#${id})`)}</svg>`;
  };
  window.PotionSets={props,sets,splat,glow,beam,rays,light,draw:name=>frame(props[name]),place:paint_};
})();
