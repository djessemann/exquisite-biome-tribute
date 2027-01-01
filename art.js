/* art.js — every illustration in the app, as SVG strings.
   Plain JS, not compiled: edit this file directly. It loads before app.js and
   defines one global, ART. The app drops the strings into <svg> elements; the
   journal export rasterizes the same strings onto its canvas.

   House style: flat cut-paper shapes. No outlines, gradients or shadows, and
   round ends on every stroke. All of it is original to this app.

   Some parts carry a class (sway, drift, star, sky, amoeba, bob, pop). Those are
   hooks for the motion CSS in index.html and mean nothing anywhere else.

   Red (#BC2F27) belongs to hearts and diamonds alone. Never use it here. */
const ART = (() => {
  const K = {
    blue:'#40548A', yellow:'#E9BE6A', pink:'#DDABB4', rose:'#C78896', leaf:'#64906F',
    green:'#3C6350', moss:'#355847', deep:'#2C4A3C', forest:'#33523F', sky:'#AFCAD8',
    navy:'#232B47', sand:'#DDA25C', pale:'#F1DA97', plum:'#6C5683', lime:'#A9C07A',
    indigo:'#453B66', lilac:'#8B80B0', white:'#FFFFFF', red:'#BC2F27',
  };

  /* ---------- drawing helpers ---------- */
  const r1 = n => Math.round(n * 10) / 10;
  const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const S = (d, c, w = 8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, f) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}"/>`;
  const E = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
  const G = (t, b) => `<g transform="${t}">${b}</g>`;
  const M = (cls, b) => `<g class="${cls}">${b}</g>`; // a part that can move
  const both = b => b + G('scale(-1 1)', b);          // mirror across x = 0
  const many = (a, fn) => a.map(fn).join('');

  const AMOEBA = 'M165.4 76.1C169.5 80.9 170.5 89.4 169.3 95.5C168.1 101.7 162.1 108.1 158.3 113.1C154.4 118.1 150 121.8 146.4 125.7C142.7 129.7 140.1 133.8 136.4 136.9C132.6 140 128.2 142.4 123.8 144.4C119.5 146.4 115 146.8 110.3 148.8C105.5 150.7 101.2 153.9 95.6 156.1C90 158.2 82.4 162.2 76.5 161.6C70.7 161 63.4 157.4 60.2 152.4C57 147.4 57.3 137.8 57.3 131.5C57.3 125.2 60.8 119.3 60.3 114.5C59.8 109.7 57.2 107.5 54.4 102.9C51.6 98.4 45.5 93.1 43.6 87.3C41.7 81.6 41.3 74 43.1 68.4C44.9 62.8 49.9 57.8 54.4 53.7C58.9 49.7 64.4 46.2 69.9 44C75.5 41.9 81.9 39.9 87.5 40.7C93.2 41.5 99.6 45.3 104 48.9C108.5 52.6 110.8 59.5 114.3 62.6C117.7 65.7 119.5 67 124.5 67.7C129.6 68.5 137.8 65.7 144.6 67.1C151.4 68.5 161.2 71.4 165.4 76.1Z';
  function amoeba(body, a, b, c){
    return M('amoeba', P(AMOEBA, body) + M('organelles', C(112,87,18,a) + C(112,87,7,b) + C(79,110,13,c) + C(104,126,7,a)
      + C(129,111,5,c) + C(87,78,6,c) + C(66,88,3.5,a)));
  }
  /* Seaweed-like plant: a stem with pairs of fat curved arms. */
  function frond(L, n, w, c, bend = .25, spread = 1){
    const pt = t => [bend * L * Math.sin(t * 2.2) * t, -L * t];
    let d = 'M0 0';
    for(let i = 1; i < 15; i++){ const p = pt(i / 14); d += `L${r1(p[0])} ${r1(p[1])}`; }
    let s = `<path d="${d}" stroke-width="${r1(w * 1.05)}"/>`;
    for(let i = 0; i < n; i++){
      const t = (i + .7) / (n + .3);
      for(const sd of [-1, 1]){
        const p = pt(Math.min(1, t + (sd > 0 ? .04 : 0)));
        const l = L * .36 * spread * Math.sin(Math.PI * (.22 + .68 * t));
        s += `<path d="M${r1(p[0])} ${r1(p[1])}q${r1(sd*l*.62)} ${r1(l*.1)} ${r1(sd*l)} ${r1(-l*.62)}" stroke-width="${r1(w * (1 - .25 * t))}"/>`;
      }
    }
    return `<g class="sway" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
  }
  function flower(r, n, c, cc){
    let s = '';
    for(let i = 0; i < n; i++)
      s += `<ellipse cx="0" cy="${r1(-r*.6)}" rx="${r1(r*.36)}" ry="${r1(r*.45)}" transform="rotate(${r1(360/n*i)})" fill="${c}"/>`;
    return s + C(0, 0, r * .27, cc);
  }
  function wave(w, y, a, n, sw, c, ph = 0){
    const st = w / n; let d = `M${r1(-st + ph)} ${y}`;
    for(let i = 0; i < n + 2; i++) d += `q${r1(st/4)} ${-a} ${r1(st/2)} 0t${r1(st/2)} 0`;
    return G('', M('drift', S(d, c, sw)));
  }
  const MOON = 'M16 -46A50 50 0 1 0 46 22A40 40 0 1 1 16 -46Z';
  const moon = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P(MOON, c));
  const rays = (n, r0, r1_, c, w) => { let s = ''; for(let i = 0; i < n; i++) s += `<path d="M0 ${-r0}V${-r1_}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${r1(360/n*i)})"/>`; return s; };
  const leafShape = 'M0 0C-70 -60 -74 -170 0 -250C74 -170 70 -60 0 0Z';
  const leaf = (c, v) => P(leafShape, c) + S('M0 0V-214M0 -60L-36 -96M0 -60L36 -96M0 -110L-40 -146M0 -110L40 -146M0 -160L-26 -188M0 -160L26 -188', v, 8);
  const pine = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P('M0 -74L20 -28H-20ZM0 -50L25 0H-25Z', c));
  const cattail = (x, y, h, c, c2, lean = 0) => G(`translate(${x} ${y}) rotate(${lean})`, M('sway', S(`M0 0V${-h}`, c, 7) + S(`M0 ${-h + 4}V${-h - 40}`, c2, 20)));
  const tree = (x, y, s, c, t) => G(`translate(${x} ${y}) scale(${s})`, S('M0 0V-70M0 -36L18 -58', t, 13) + C(0,-108,46,c) + C(-32,-84,30,c) + C(32,-82,30,c));
  const grass = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P('M-34 0C-40 -30 -52 -48 -62 -58C-40 -54 -26 -40 -18 -22C-20 -52 -22 -74 -10 -98C2 -70 2 -44 2 -24C10 -46 24 -62 46 -70C32 -50 30 -24 30 0Z', c));
  function cactus(x, y, s, c, fl, fc){
    return G(`translate(${x} ${y}) scale(${s})`,
      S('M0 0V-150M0 -50H-34Q-44 -50 -44 -62V-96M0 -74H30Q42 -74 42 -86V-118', c, 30)
      + (fl ? G('translate(0 -168) scale(.5)', flower(40, 5, fl, fc)) : ''));
  }

  /* The glider: a small mammal seen from below, membrane spread. */
  const GH = 'M0 -104C10 -104 15 -92 19 -82C27 -74 27 -62 19 -52C30 -47 50 -52 72 -66L96 -84C104 -90 112 -80 105 -73C113 -74 115 -63 106 -61C112 -57 107 -49 99 -52C76 -28 66 14 78 54C86 60 92 66 88 72C94 78 86 86 80 80C76 88 66 84 68 76C56 62 30 56 12 72C10 84 9 90 0 92Z';
  function glider(body, eye, sac, spot, rib, tail = true){
    const half = `<path d="${GH}" fill="${body}" stroke="${body}" stroke-width="1.5"/>` + C(21,-86,11,body);
    const t = tail ? S('M0 70C0 110 -34 118 -26 150C-20 172 10 168 14 190', body, 13) + E(17,200,14,24,body,-12) : '';
    return t + both(half) + both(C(10,-84,4.5,eye) + E(13,-52,8,11,sac)
      + S('M84 -66Q46 -42 30 -8M66 50Q46 30 30 18', rib, 7)) + C(0,-10,15,spot) + C(0,22,11,spot) + C(0,47,8,spot);
  }

  /* ---------- biome palettes ----------
     bg / ink / title for each region by day. Deep night turns every region
     the same indigo, so the time-of-day card changes the whole screen. */
  const DAY = {
    A:[K.sand,K.navy,K.navy],   '2':['#C9D3D9',K.navy,K.blue],  '3':[K.pale,K.navy,K.moss],
    '4':[K.lime,K.navy,K.navy], '5':[K.forest,K.white,K.pink],  '6':['#9FBECB',K.navy,K.navy],
    '7':['#C3BAD8',K.navy,K.indigo], '8':[K.sky,K.navy,K.navy], '9':[K.pink,K.navy,K.navy],
    '10':['#9CC7BC',K.navy,K.navy],  J:[K.yellow,K.navy,K.blue], Q:[K.green,K.white,K.yellow],
    K:[K.plum,K.white,K.pale],
  };
  function biomeTheme(rank, timeSuit){
    if(timeSuit === 'spades') return { bg:K.indigo, ink:K.white, title:K.yellow, night:true };
    const [bg, ink, title] = DAY[rank] || DAY.Q;
    return { bg, ink, title, night:false };
  }

  /* ---------- biome scenes ----------
     390 wide, ground line at 420, sky above. The sun or moon sits at (sx, sy);
     `low` is the height of the horizon it rises from or sets behind. */
  function skyObject(time, sx, sy, low, dayColor){
    if(time === 'spades') return M('sky', moon(sx, sy, 1.08, K.pale)) + many([[40,60],[196,44],[352,96],[150,120],[300,36]], ([x,y]) => Math.abs(x-sx) < 64 ? '' : M('star', C(x,y,4,K.pale)));
    if(time === 'diamonds') return M('sky', C(sx, sy, 52, dayColor));
    if(time === 'hearts') return M('sky', C(sx, low - 6, 50, dayColor) + G(`translate(${sx} ${low - 6})`, many([-60,-30,0,30,60], a => `<path d="M0 -66V-82" stroke="${dayColor}" stroke-width="10" stroke-linecap="round" transform="rotate(${a})"/>`)));
    return M('sky', C(sx, low - 34, 74, dayColor));
  }
  const SCENES = {
    A: (t,n) => skyObject(t,282,112,262,K.pale) + P('M0 300Q90 210 200 280T390 250V420H0Z', K.rose)
      + cactus(96,350,1.15,n?K.leaf:K.green,K.white,K.pale) + cactus(316,330,.7,n?K.leaf:K.green,K.white,K.pale)
      + P('M0 372Q120 300 230 350T390 330V420H0Z', K.plum),
    '2': (t,n) => skyObject(t,100,120,268,t==='spades'?K.pale:K.yellow) + P('M0 286Q110 214 214 268T390 236V420H0Z', K.white)
      + S('M262 344V222M262 290L228 252M262 266L298 224M262 318L304 286M228 252L214 250M298 224L300 206', n?K.sky:K.navy, 9)
      + P('M0 350Q140 292 250 342T390 322V420H0Z', n?K.lilac:K.sky) + C(74,352,26,K.blue) + C(112,362,18,K.navy) + grass(184,368,.42,K.leaf) + grass(340,358,.46,K.leaf),
    '3': (t,n) => skyObject(t,290,118,266,t==='spades'?K.pale:K.sand) + P('M0 290Q120 244 230 276T390 262V420H0Z', K.lime)
      + G('translate(108 296)', S('M0 30V-52M0 -18L-26 -50M0 -28L28 -58', K.navy, 11) + E(0,-72,78,24,K.green) + E(-34,-58,40,18,K.green))
      + P('M0 350Q110 316 220 344T390 332V420H0Z', K.leaf) + grass(60,420,1,K.green) + grass(196,424,.82,K.moss) + grass(318,420,1.14,K.green),
    '4': (t,n) => skyObject(t,t==='diamonds'||n?300:204,t==='diamonds'||n?84:108,258,t==='spades'?K.pale:K.pale) + P('M0 306Q120 262 220 292T390 276V420H0Z', K.leaf)
      + tree(232,322,.62,K.moss,K.navy) + tree(78,368,1.46,K.green,K.navy) + tree(322,366,1.3,K.sand,K.navy)
      + P('M0 366Q130 334 236 360T390 350V420H0Z', K.deep) + G('translate(214 392)', S('M0 14V-4',K.white,12) + P('M-22 0A22 20 0 0 1 22 0Z',K.pink)),
    '5': (t,n) => (t==='spades' ? skyObject(t,204,84,300,K.pale) : M('sky', t==='diamonds' ? C(204,70,40,K.yellow) : C(204,t==='hearts'?196:150,t==='hearts'?46:62,t==='hearts'?K.pale:K.sand)))
      + G('translate(70 440) rotate(-16)', frond(270,5,34,K.leaf,.2)) + G('translate(330 440) rotate(14)', frond(290,5,34,n?K.lilac:K.blue,-.2))
      + G('translate(196 430) rotate(4)', leaf(K.lime,K.yellow)) + G('translate(300 380)', flower(56,6,K.pink,K.yellow)) + G('translate(72 396)', flower(44,5,K.pink,K.yellow)),
    '6': (t,n) => skyObject(t,92,110,262,t==='spades'?K.pale:K.pale) + P('M0 300Q120 246 220 284T390 258V420H0Z', K.white)
      + many([[150,306,1.5],[226,300,1.9],[306,302,1.6],[364,300,2.1]], ([x,y,s]) => pine(x,y,s,n?K.leaf:K.leaf))
      + many([[40,372,2.9],[116,366,2.1],[256,374,2.7],[338,372,3.2]], ([x,y,s]) => pine(x,y,s,K.deep))
      + P('M0 364Q130 334 250 362T390 348V420H0Z', n?K.sky:K.white) + S('M150 392H196M262 398H290', n?K.white:K.sky, 9),
    '7': (t,n) => skyObject(t,t==='diamonds'||n?84:192,t==='diamonds'||n?88:108,t==='hearts'?204:232,t==='spades'?K.pale:K.yellow) + P('M-30 420L120 150L190 250L270 90L430 420Z', n?K.lilac:K.plum)
      + P('M270 90L318 190L292 176L272 206L250 178L222 186Z', K.white) + P('M120 150L157 203L134 200L118 222L98 202L88 207Z', K.white)
      + P('M-10 420Q60 320 150 372T400 350V420Z', K.leaf) + many([[60,414],[330,414],[104,436],[286,432]], ([x,y]) => pine(x,y,1,K.deep)),
    '8': (t,n) => skyObject(t,t==='hearts'?118:86,100,t==='hearts'?196:250,K.pale) + P('M120 330L172 120L226 66L262 150L318 108L390 210V330Z', K.white) + P('M226 66L262 150L238 330H190L206 170Z', K.pink)
      + P('M-10 330L20 226L64 190L112 250L150 330Z', K.white) + P('M64 190L112 250L150 330H92L78 260Z', K.pink)
      + P('M0 322H390V420H0Z', K.blue) + wave(390,352,14,3,11,K.white) + wave(390,386,14,3,11,K.white,-50),
    '9': (t,n) => skyObject(t,284,112,250,t==='spades'?K.pale:K.pale) + P('M0 262Q90 226 180 250T390 236V420H0Z', K.leaf)
      + P('M0 300H390V420H0Z', K.blue) + tree(92,330,1.1,K.green,K.navy) + tree(322,322,.8,K.green,K.navy)
      + many([[0,318,150],[214,312,176],[120,352,140],[-20,388,120],[280,376,130]], ([x,y,w]) => S(`M${x+10} ${y}H${x+w}`, n?K.lilac:K.sky, 11)) + grass(214,408,.7,K.lime) + grass(40,372,.5,K.lime),
    '10': (t,n) => skyObject(t,98,106,246,t==='spades'?K.pale:K.pale) + P('M0 254H390V420H0Z', K.blue) + P('M210 262Q262 196 330 224T420 262Z', K.green) + P('M-20 262Q20 222 78 238T150 262Z', K.leaf)
      + P('M0 420V330Q20 292 76 300C150 312 150 356 220 360S330 318 390 330V420Z', K.sand) + wave(300,290,9,3,8,K.sky,40)
      + G('translate(308 356)', S('M0 30C-4 -30 6 -70 30 -104', K.navy, 13) + G('translate(30 -104)', many([-112,-66,-18,30,76], a => `<path d="M0 0Q20 -26 64 -10Q36 -2 0 0Z" fill="${K.leaf}" stroke="${K.leaf}" stroke-width="8" stroke-linejoin="round" transform="rotate(${a})"/>`)))
      + G('translate(96 372)', P('M-26 12A26 26 0 0 1 26 12Z', K.pink) + S('M0 8V-8M-13 8L-7 -5M13 8L7 -5', K.white, 4)),
    J: (t,n) => skyObject(t,104,112,236,t==='spades'?K.pale:K.white) + P('M0 244H390V420H0Z', K.blue) + wave(390,274,10,4,9,K.sky) + P('M390 110L318 132L296 196L256 262H390Z', n?K.lilac:K.plum) + P('M390 110L318 132L340 168L390 158Z', K.white)
      + P('M0 306Q50 282 98 306T196 306T294 306T392 306V420H0Z', K.white) + P('M0 334Q50 312 98 334T196 334T294 334T392 334V420H0Z', K.sand)
      + G('translate(96 384) rotate(-14)', P('M0 22C-34 16 -40 -18 -22 -28Q0 -42 22 -28C40 -18 34 16 0 22Z', K.pink) + S('M0 14V-22M-8 14L-20 -14M8 14L20 -14', K.white, 5)) + G('translate(290 388)', G('scale(.62)', many([0,72,144,216,288], a => `<path d="M0 0V-32" stroke="${K.plum}" stroke-width="22" stroke-linecap="round" transform="rotate(${a})"/>`))),
    Q: (t,n) => skyObject(t,296,112,246,t==='spades'?K.pale:K.yellow) + P('M0 262Q100 204 196 246T390 226V420H0Z', K.leaf)
      + P('M246 258C168 278 262 300 196 326C124 354 92 380 66 420H352C330 384 296 354 304 324C312 296 262 282 246 258Z', K.sky)
      + S('M190 336Q214 322 238 336T286 336M150 372Q178 356 206 372T262 372T310 372M120 404Q150 388 180 404T240 404T300 404', K.blue, 9)
      + cattail(40,412,104,K.deep,K.navy,-5) + cattail(76,416,70,K.deep,K.navy,4) + G('translate(350 372)', S('M0 40V0',K.deep,7) + flower(40,6,K.pink,K.yellow)) + G('translate(122 300) scale(.6)', S('M0 40V0',K.deep,9) + flower(34,5,K.white,K.yellow)),
    K: (t,n) => skyObject(t,94,112,256,t==='spades'?K.pale:K.pink) + P('M0 268Q110 236 210 260T390 250V420H0Z', K.deep) + P('M0 296H390V420H0Z', K.blue)
      + many([[24,322,120],[200,316,150],[90,356,130],[262,366,110]], ([x,y,w]) => S(`M${x} ${y}H${x+w}`, K.lilac, 9))
      + cattail(282,424,210,K.leaf,K.sand,-3) + cattail(322,424,164,K.leaf,K.sand,4) + cattail(356,424,228,K.leaf,K.sand,7) + cattail(52,424,136,K.leaf,K.sand,-5) + cattail(88,424,92,K.leaf,K.sand,4)
      + E(196,390,50,14,K.leaf) + E(140,408,30,9,K.leaf) + G('translate(196 380) scale(.9)', P('M0 4C-30 2 -36 -16 -38 -26C-26 -24 -20 -18 -16 -12C-14 -28 -6 -38 0 -44C6 -38 14 -28 16 -12C20 -18 26 -24 38 -26C36 -16 30 2 0 4Z', K.pink)),
  };
  const scene = (rank, time) => (SCENES[rank] || SCENES.Q)(time, time === 'spades');

  /* ---------- small icons ----------
     Each is drawn in a 100 x 100 box centered on 0,0. */
  const drops = (pts, c, s = 1) => many(pts, ([x,y]) => G(`translate(${x} ${y}) scale(${s})`, P('M0 0C7 10 9 14 9 18A9 9 0 0 1 -9 18C-9 14 -7 10 0 0Z', c)));
  const cloud = c => P('M-30 6A20 20 0 0 1 -28 -33A27 27 0 0 1 22 -35A21 21 0 0 1 28 6Z', c);

  /* environment, on yellow */
  const ENV = {
    A: cactus(0,46,.52,K.green), '2': P('M-46 34Q-18 2 10 22T46 14V40H-46Z',K.white) + S('M2 24V-36M2 -6L-18 -26M2 -18L20 -38',K.navy,7),
    '3': G('translate(4 40)', grass(0,0,.82,K.green)), '4': G('translate(0 44)', tree(0,0,.62,K.green,K.navy)),
    '5': G('translate(0 46) rotate(8) scale(.37)', leaf(K.green,K.lime)), '6': pine(-18,42,1.1,K.leaf) + pine(18,42,1.25,K.green),
    '7': P('M-48 38L0 -42L48 38Z',K.blue) + P('M0 -42L18 -12L7 -17L0 -5L-8 -17L-18 -12Z',K.white),
    '8': P('M-34 10L-16 -32L4 -44L18 -12L36 10Z',K.white) + P('M4 -44L18 -12L36 10H8Z',K.sky) + P('M-46 10H46V40H-46Z',K.blue) + S('M-30 25H-8M10 29H30',K.white,6),
    '9': P('M-46 -4H46V40H-46Z',K.blue) + S('M-32 12H0M14 10H34M-18 28H24',K.white,6) + G('translate(-8 4)', tree(0,0,.4,K.green,K.navy)),
    '10': C(0,0,45,K.blue) + S('M26 -18A32 30 0 1 0 26 20',K.green,15) + S('M22 -12A24 22 0 1 0 22 14',K.sand,5) + S('M-6 -2H10M2 9H20',K.white,5),
    J: C(18,-18,17,K.white) + P('M-46 -14H46V40H-46Z',K.blue) + P('M-46 14Q-30 2 -15 14T16 14T46 14V40H-46Z',K.white) + P('M-46 28Q-30 16 -15 28T16 28T46 28V44H-46Z',K.sand),
    Q: many([[-26,K.blue],[0,K.navy],[26,K.blue]], ([y,c]) => S(`M-44 ${y}q11 -18 22 0t22 0t22 0t22 0`, c, 13)),
    K: G('translate(0 42) scale(.68)', cattail(-34,0,54,K.green,K.navy,-5) + cattail(2,0,84,K.green,K.navy) + cattail(36,0,40,K.green,K.navy,6)) + S('M-42 42H42',K.blue,10),
  };
  /* season, on pink */
  const SEASON = {
    hearts: C(-8,-14,21,K.yellow) + G('translate(-8 -14)', rays(9,28,36,K.yellow,7)) + drops([[18,0],[-12,18],[36,16]],K.blue,1.2),
    diamonds: C(0,6,24,K.yellow) + G('translate(0 6)', many([-80,-48,-16,16,48,80], a => `<path d="M0 -34V-44" stroke="${K.yellow}" stroke-width="8" stroke-linecap="round" transform="rotate(${a})"/>`)) + P('M-44 10H44V20H-44Z',K.pink) + S('M-40 24H40M-22 38H22',K.navy,8),
    clubs: G('translate(-2 42) rotate(28) scale(.3)', leaf(K.sand,K.navy)) + S('M-44 -14H-22M-46 4H-28',K.white,7),
    spades: cloud(K.white) + drops([[-24,12],[2,20],[27,12]],K.blue),
  };
  /* environmental detail, on sky blue */
  const DETAIL = {
    A: P('M-44 -38H-16V44H-44ZM16 -38H44V44H16Z',K.green) + P('M-16 -38H16V26H-16Z',K.white) + S('M-6 -26V12M8 -20V18',K.blue,6) + C(-14,34,11,K.white) + C(4,38,12,K.white) + C(18,33,10,K.white),
    '2': P('M-46 42V4A46 46 0 0 1 46 4V42Z',K.plum) + P('M-24 42V14A24 24 0 0 1 24 14V42Z',K.navy) + P('M-12 -9L-7 10L-1 -9ZM6 -9L10 2L15 -5Z',K.plum),
    '3': P('M-46 -36H-22L-12 0L-6 42H-46ZM46 -36H24L16 -4L8 42H46Z',K.sand) + P('M-46 -18H-17L-13 -4H-46ZM46 -18H19.500L16 -4H46Z',K.rose) + S('M1 42V16',K.blue,9),
    '4': G('translate(0 -8)', flower(44,6,K.white,K.yellow)) + S('M0 30V48',K.white,9),
    '5': P('M-32 20A32 24 0 0 1 32 20Z',K.sand) + S('M0 6C-4 -12 0 -22 8 -30',K.navy,7) + G('translate(8 -30) scale(.44)', many([-170,-118,-62,-10,40], a => `<path d="M0 0Q20 -26 64 -10Q36 -2 0 0Z" fill="${K.green}" stroke="${K.green}" stroke-width="8" transform="rotate(${a})"/>`)) + S('M-42 30q10 -12 21 0t21 0t21 0t21 0',K.blue,10),
    '6': E(0,14,46,26,K.green) + E(0,14,34,16,K.blue) + S('M-14 12H6M0 20H16',K.white,5) + drops([[0,-44]],K.blue,1.3),
    '7': S('M-42 -14H14A14 14 0 1 0 2 -32M-42 6H30A14 14 0 1 1 18 24M-30 26H0',K.white,10),
    '8': P('M-14 -32A14 14 0 0 1 14 -32V10A24 24 0 1 1 -14 10Z',K.white) + C(0,26,15,K.navy) + S('M0 22V-22',K.navy,9) + S('M26 -28H38M26 -12H34M26 4H38',K.navy,6),
    '9': P('M-40 42L0 -44L40 42Z',K.plum) + P('M0 -44L15 -12L5 -16L-2 -7L-15 -12Z',K.white) + P('M-46 30A14 14 0 0 1 -26 10A18 18 0 0 1 6 8A15 15 0 0 1 20 30Z',K.white),
    '10': P('M-48 -30L0 26L48 -30V44H-48Z',K.leaf) + P('M-48 4L-14 44H-48ZM48 4L14 44H48Z',K.green) + C(0,-22,13,K.yellow) + S('M-10 40H10',K.navy,9),
    J: P('M-46 42L-16 -18H16L46 42Z',K.plum) + P('M-16 -18H16L23 -4L10 -8L0 6L-10 -8L-23 -4Z',K.navy) + C(4,-32,7,K.white) + C(-7,-43,5,K.white),
    Q: cloud(K.navy) + P('M4 2L-16 28H-2L-8 48L18 18H4L12 2Z',K.yellow),
    K: P('M-34 44C-30 -6 -14 -40 0 -40S30 -6 34 44Z',K.leaf) + P('M-48 4Q-36 -8 -24 4T0 4T24 4T48 4V46H-48Z',K.blue) + S('M-22 26H-4M8 34H24',K.white,6),
  };
  /* time of day, on navy */
  const TIME = {
    hearts: P('M-26 14A26 26 0 0 1 26 14Z',K.yellow) + many([-64,-32,0,32,64], a => G(`translate(0 14) rotate(${a})`, S('M0 -37V-46',K.yellow,8))) + S('M-42 28H42',K.pink,9),
    diamonds: rays(9,31,44,K.yellow,10) + C(0,0,23,K.pink),
    clubs: P('M-32 8A32 32 0 0 1 32 8Z',K.sand) + S('M-42 22H42M-26 38H26',K.pink,9),
    spades: G('translate(4 2) scale(.82)', P(MOON,K.pale)) + C(30,-28,5,K.white) + C(40,-4,3.5,K.white),
  };
  const TILE_BG = [K.yellow, K.pink, K.sky, K.navy];
  function biomeTiles(cards){
    return [ENV[cards[0].rank], SEASON[cards[0].suit], DETAIL[cards[1].rank], TIME[cards[1].suit]]
      .map((art, i) => ({ bg:TILE_BG[i], art }));
  }

  /* ---------- creature prompts ----------
     p = { a: main shape, b: accent, c: light, d: dark, g: the background }.
     Passing the palette in lets one drawing work on every background. */
  const eye = (x, y, r, p) => C(x,y,r,p.c) + C(x,y,r*.5,p.d);
  const ROLE_ART = {
    desc: {
      A: p => G('rotate(-16)', E(-15,-24,13,23,p.c,-26) + E(13,-26,13,23,p.c,22) + E(0,8,36,23,p.a) + P('M-12 -13.500Q-16 8 -12 29.500L2 31V-15ZM14 -13Q18 8 14 28L26 22Q32 8 26 -6Z',p.b) + C(-27,4,4,p.c)) + S('M-38 -8L-46 -20',p.a,5),
      '2': p => S('M0 46V-20',p.a,7) + E(0,-36,9,14,p.a) + both(E(15,-20,8,14,p.a,32) + E(16,0,8,14,p.a,32) + E(16,20,8,14,p.a,32)) ,
      '3': p => G('translate(-4 46) rotate(16) scale(.37)', leaf(p.a,p.c)) + C(40,-14,13,p.g) + C(38,6,12,p.g) + C(28,-30,10,p.g),
      '4': p => G('translate(2 36) scale(.86)', grass(0,0,1,p.a)) + S('M-40 38H40',p.d,9),
      '5': p => both(S('M18 -12L38 -24M20 6H44M18 22L36 36',p.a,6) + S('M7 -32L16 -46',p.a,5)) + C(0,-24,14,p.d) + P('M0 -18C30 -18 32 42 0 44C-32 42 -30 -18 0 -18Z',p.a) + S('M0 -14V40',p.c,4) + both(C(12,4,5,p.b) + C(11,22,4,p.b)),
      '6': p => S('M-8 46V-46',p.d,17) + S('M-8 -12L30 -34M-8 24L-36 6',p.d,10) + C(34,-38,10,p.c) + C(-40,2,9,p.c) + P('M0 26C22 26 30 12 26 -2C24 -14 10 -14 2 -8V-2C-2 6 -4 20 0 26Z',p.a) + C(12,-12,11,p.a) + C(15,-14,3,p.c) + S('M12 24C26 34 38 26 34 14',p.a,7),
      '7': p => P('M-48 44V12Q-22 -34 0 -20T48 12V44Z',p.a) + P('M-20 44C-22 10 -12 -2 2 -2S26 12 22 44Z',p.d) + C(-4,18,4,p.c) + C(10,18,4,p.c) + S('M-38 -10L-32 -20M30 -12L36 -20',p.a,6),
      '8': p => G('translate(0 4) scale(.46)', glider(p.a,p.c,p.b,p.b,p.c,false)),
      '9': p => S('M0 32V-2',p.c,22) + P('M-44 2C-42 -52 42 -52 44 2Q0 16 -44 2Z',p.a) + C(-18,-18,7,p.c) + C(8,-26,8,p.c) + C(24,-8,5,p.c) + S('M-38 44H38',p.d,8),
      '10': p => G('rotate(-38)', S('M-26 0H26',p.c,15) + C(-34,-9,12,p.c) + C(-34,9,12,p.c) + C(34,-9,12,p.c) + C(34,9,12,p.c)) + S('M-36 -30L-28 -22M34 24L42 32',p.a,7),
      J: p => P('M-30 -18C-14 -36 14 -34 26 -16L44 -32V4L26 -10C12 8 -16 6 -30 -18Z',p.a) + C(-12,-18,4,p.c) + C(-22,28,14,p.b === p.g ? p.c : p.b) + S('M-22 14L-16 6',p.d,5) + G('translate(20 46) rotate(30) scale(.16)', leaf(p.d,p.d)),
      Q: p => P('M-48 44C-50 0 -36 -26 -18 -14C-12 -44 16 -44 20 -16C38 -26 50 4 48 44Z',p.d) + both(E(16,10,10,8,p.c) + E(16,10,3,8,p.d)),
      K: p => P('M-44 -34H44C44 -14 32 -8 0 -8S-44 -14 -44 -34Z',p.a) + P('M-44 38H44C44 22 32 16 0 16S-44 22 -44 38Z',p.a) + P('M-36 -12L-28 14L-18 -9ZM36 -12L28 14L18 -9ZM-10 -9L-5 5L0 -9L5 5L10 -9Z',p.c) + P('M-22 18L-15 0L-8 17ZM22 18L15 0L8 17Z',p.c),
    },
    red: {
      A: p => P('M-46 44C-48 10 -22 4 -8 22C-2 30 -4 40 -6 44Z',p.a) + S('M-12 32C34 40 42 2 16 -4C-10 -10 -6 -40 22 -36',p.a,12) + E(32,-35,14,10,p.b),
      '2': p => P('M-40 -40C-40 -14 -26 2 0 2S40 -14 40 -40Z',p.a) + P('M-36 -22C-42 10 -36 30 -20 44C-22 20 -18 8 -12 -8ZM-11 -6C-14 18 -8 36 4 46C4 24 8 10 11 -6ZM14 -8C16 12 20 26 34 38C36 18 38 4 36 -22Z',p.c),
      '3': p => C(-16,-6,30,p.a) + P('M-2 -28C26 -30 46 -12 46 18C34 4 18 2 2 6Z',p.b) + P('M4 8C16 6 28 8 34 14C24 20 12 22 2 18Z',p.d) + C(-14,-12,8,p.c) + C(-13,-12,4,p.d),
      '4': p => many([-82,-55,-28,0,28,55,82], a => `<path d="M-9 -24L0 -50L9 -24Z" fill="${p.b}" transform="translate(0 20) scale(1.25) rotate(${a})"/>`) + P('M-40 30A40 40 0 0 1 40 30Z',p.a) + C(28,18,4,p.c) + S('M-20 34V42M18 34V42',p.a,10),
      '5': p => P('M-34 -42H34C40 -20 30 2 22 10H-22C-30 2 -40 -20 -34 -42Z',p.a) + both(P('M10 8C14 34 30 40 42 22C32 24 28 14 27 4Z',p.c)) + P('M-9 9L-4.500 22L0 9L4.500 22L9 9Z',p.c) + both(eye(15,-22,7,p)),
      '6': p => S('M-30 -6L-44 -26M-32 6H-48M-26 16L-40 36M-10 20L-14 44M10 20L14 44M26 16L40 36M32 6H48M30 -6L44 -26',p.a,8) + E(0,0,32,24,p.a) + both(eye(10,-4,7,p)),
      '7': p => P('M-34 -44C4 -50 34 -26 22 4C14 20 -4 16 -8 4C-26 -2 -42 -20 -34 -44Z',p.a) + S('M10 2L-14 22L-4 40H34',p.a,13) + S('M-44 20H-34M-44 32H-30',p.b,6) + C(10,-14,8,p.b),
      '8': p => P('M-44 30C-40 -14 -14 -42 42 -44C34 -32 36 -18 44 -8C30 -10 22 -2 22 12C10 4 0 10 -4 24C-16 18 -32 20 -44 30Z',p.a) + S('M-34 14L30 -34M-22 2L20 0M-28 8L-4 14',p.b,5),
      '9': p => P('M-48 0C-26 -36 26 -36 48 0C26 36 -26 36 -48 0Z',p.c) + C(0,0,24,p.a) + C(0,0,12,p.d) + C(9,-9,6,p.c) + S('M-30 -30L-36 -40M0 -36V-48M30 -30L36 -40',p.d,6),
      '10': p => P('M-44 2H44C42 34 22 44 0 44S-42 34 -44 2Z',p.a) + C(0,-12,17,p.b) + S('M0 -28C0 -38 6 -42 14 -44',p.d,6) + S('M-26 20H26',p.c,6),
      J: p => P('M44 -2C26 -36 -8 -34 -26 -12L-46 -28V26L-26 10C-8 32 26 30 44 -2Z',p.a) + S('M0 -18Q-9 -2 0 14M12 -18Q3 -2 12 14',p.b,6) + C(27,-8,5,p.c),
      Q: p => S('M-18 6C-20 -40 24 -48 30 -24',p.a,7) + C(30,-16,13,p.b) + G('translate(30 -16)', rays(8,19,25,p.b,5)) + P('M-46 14C-42 -6 12 -8 24 20C18 50 -38 52 -46 14Z',p.a) + P('M24 20L-6 24L20 34Z',p.c) + C(-6,10,5,p.c),
      K: p => G('translate(-2 46) rotate(12) scale(.38)', leaf(p.a,p.b)) + eye(-4,-14,9,p) + eye(18,-10,9,p),
    },
    black: {
      A: p => P('M-44 42C-46 -14 0 -34 20 2C28 18 26 34 22 42Z',p.a) + C(30,6,15,p.c) + S('M-30 42V46M10 42V46',p.a,10) + C(-10,14,6,p.b),
      '2': p => E(0,18,24,19,p.a) + both(E(11,-20,9,13,p.a) + E(32,-4,8,12,p.a,18)) + E(0,20,11,8,p.b),
      '3': p => P('M-44 -30C-22 -46 2 -36 12 -14L44 2C50 12 44 24 32 24H-8C-36 24 -50 -4 -44 -30Z',p.a) + E(41,9,9,8,p.d) + C(-10,-10,8,p.c) + C(-9,-10,4,p.d) + S('M12 14H26',p.b,5),
      '4': p => C(38,12,11,p.a) + C(41,9,3,p.c) + S('M-28 30V38M18 30V38',p.a,14) + P('M-44 26C-42 -44 30 -44 32 26Z',p.b) + P('M-6 -16L8 -7V9L-6 18L-20 9V-7Z',p.a) + S('M-6 -16V-24M8 9L18 15M-20 9L-30 15',p.a,5),
      '5': p => both(S('M10 4C16 -10 34 -12 36 -42M22 -12C18 -22 16 -28 18 -38M33 -20C40 -22 45 -26 46 -32',p.b,8)) + P('M-20 0C-20 -12 20 -12 20 0C20 24 12 44 0 44S-20 24 -20 0Z',p.a) + both(E(28,4,11,6,p.a,-14) + C(9,8,3.500,p.c)) + E(0,34,8,6,p.d),
      '6': p => C(0,0,44,p.a) + P('M0 -44A44 44 0 0 1 0 44Z',p.c) + S('M10 -24H30M10 -4H38M10 16H34',p.d,8) + C(-18,-20,8,p.b) + C(-28,4,6,p.b) + C(-13,16,9,p.b),
      '7': p => S('M-40 44C-44 -10 -24 -42 10 -40C42 -38 42 4 14 4C-4 4 -4 -18 10 -18',p.a,15) + many([[-26,24],[-26,4],[-18,-12]], ([x,y]) => C(x,y,5,p.b)) + C(12,-18,6,p.b),
      '8': p => G('rotate(32)', S('M0 48V10',p.d,6) + P('M0 26C-26 14 -26 -22 0 -48C26 -22 26 14 0 26Z',p.a) + S('M0 22V-28M0 8L-12 -4M0 8L12 -4M0 -10L-10 -20M0 -10L10 -20',p.b,5)),
      '9': p => C(0,0,28,p.a) + both(C(20,-26,11,p.a) + S('M18 6L46 0M18 12L46 16M16 18L40 32',p.d,4.500) + C(10,-6,4,p.c)) + E(0,8,7,5,p.b),
      '10': p => P('M-46 -6C-46 -34 -12 -42 6 -24L-14 2L10 26C-10 42 -46 32 -46 -6Z',p.a) + C(-20,-20,5,p.c) + S('M14 -10Q22 2 14 14M26 -20Q40 2 26 24',p.b,8),
      J: p => both(P('M6 4C2 -34 10 -50 22 -48C36 -44 32 -10 18 8Z',p.a) + P('M14 -2C12 -26 16 -38 21 -38C27 -36 25 -12 18 0Z',p.b)) + C(0,20,25,p.a) + both(C(9,15,4,p.c)) + E(0,27,5,4,p.d),
      Q: p => P('M0 -46C20 -18 32 -4 32 14A32 32 0 0 1 -32 14C-32 -4 -20 -18 0 -46Z',p.a) + C(-9,15,11,p.b) + C(12,3,6,p.b) + C(11,25,5,p.b),
      K: p => both(P('M4 0C8 -34 34 -46 46 -32C50 -14 34 2 6 4Z',p.a) + P('M6 4C26 2 38 14 34 28C26 42 8 32 4 10Z',p.b) + C(30,-22,8,p.c) + C(22,20,5,p.c)) + S('M0 -18V30',p.d,8) + S('M0 -18L-9 -34M0 -18L9 -34',p.d,4),
    },
    habits: {
      A: p => G('translate(0 44) scale(.3)', frond(290,4,34,p.a,.05,1.1)) + S('M-40 44V30M-26 44V34M26 44V34M40 44V30',p.b,9),
      '2': p => S('M-32 -44H32M-32 44H32',p.b,10) + P('M-26 -40H26C26 -14 6 -8 6 0S26 14 26 40H-26C-26 14 -6 8 -6 0S-26 -14 -26 -40Z',p.c) + P('M-15 -20H15C12 -12 4 -8 0 -2C-4 -8 -12 -12 -15 -20ZM-20 40C-18 26 -8 22 0 18C8 22 18 26 20 40Z',p.a),
      '3': p => many([[0,-26,1.1],[-28,2,.9],[28,2,.9],[-2,30,.8]], ([x,y,s]) => G(`translate(${x} ${y}) scale(${s})`, P('M0 6C-6 -6 -16 -10 -28 -8C-18 -2 -10 4 0 16C10 4 18 -2 28 -8C16 -10 6 -6 0 6Z', s > 1 ? p.b : p.a))),
      '4': p => C(0,0,46,p.a) + C(0,0,34,p.g) + P('M-26 14Q-12 -4 2 6T26 12V22H-26Z',p.b) + G('translate(0 8)', tree(0,0,.3,p.c,p.b)),
      '5': p => E(-14,-10,13,18,p.b,-12) + E(14,-10,13,18,p.b,12) + P('M-46 -2C-40 50 40 50 46 -2C26 10 -26 10 -46 -2Z',p.a) + S('M-46 12L-28 30M46 12L28 30M-10 40L-26 46M10 40L28 45',p.a,7),
      '6': p => P('M-22 -42C4 -42 14 -6 14 10A32 32 0 0 1 -50 10C-50 -6 -42 -42 -22 -42Z',p.a) + C(-26,4,8,p.b) + C(-10,18,5,p.b) + C(-16,-16,5,p.b) + E(26,22,11,14,p.c) + E(40,36,8,10,p.c),
      '7': p => P('M0 -22C-14 -34 -32 -34 -46 -28V36C-32 30 -14 30 0 42C14 30 32 30 46 36V-28C32 -34 14 -34 0 -22Z',p.c) + S('M0 -18V36',p.g,5) + G('translate(-23 2) scale(.3)', P(MOON,p.a)) + G('translate(23 2)', rays(8,13,16,p.a,5) + C(0,0,8,p.a)),
      '8': p => S('M-30 42L16 -24',p.b,12) + G('translate(16 -22) rotate(35)', P('M-30 -14C-10 -24 16 -22 32 -4C18 14 -8 16 -30 10Z',p.c)) + S('M0 -12L20 2M8 -24L28 -10',p.a,6),
      '9': p => many([-75,-50,-25,0,25,50,75], a => G(`translate(0 30) rotate(${a})`, S('M0 -20V-52',p.a,7) + E(0,-62,8,12,p.a) + C(0,-62,4,p.b))) + P('M-15 46C-18 10 -10 -14 0 -14S18 10 15 46Z',p.c) + P('M-4 -4H4L0 5Z',p.b) + both(C(4.500,-8,2,p.d)),
      '10': p => C(-30,-24,9,p.c) + C(-38,-10,6,p.c) + S('M-26 32Q-16 16 -6 30T14 30',p.b,12) + G('translate(22 -14) scale(.6)', both(P('M4 0C8 -34 34 -46 46 -32C50 -14 34 2 6 4ZM6 4C26 2 38 14 34 28C26 42 8 32 4 10Z',p.a)) + S('M0 -18V30',p.c,8)),
      J: p => P('M-46 42C-50 0 -38 -36 -20 -36S10 0 6 42Z',p.a) + C(-27,-14,4,p.d) + C(-13,-14,4,p.d) + S('M-30 8H-10M-32 22H-8',p.b,7) + P('M14 42C12 20 18 0 30 0S48 20 46 42Z',p.b) + C(26,16,3.500,p.d) + C(35,16,3.500,p.d),
      Q: p => C(-4,14,32,p.a) + P('M-36 14A32 32 0 0 0 28 14C22 30 2 32 -6 20Z',p.b) + C(-16,10,11,p.a) + P('M-26 4L-22 -8L-13 0Z',p.a) + S('M-22 12H-14',p.d,4) + S('M20 -28H34L20 -12H34M6 -46H15L6 -36H15',p.c,5),
      K: p => S('M-44 36H34C46 36 46 20 38 10L38 -2',p.b,14) + S('M34 -4L30 -18M42 -4L46 -18',p.b,4.500) + C(-10,4,31,p.a) + S('M-10 4C-10 -6 6 -6 6 6S-12 22 -22 10S-18 -18 0 -16',p.c,6),
    },
  };
  const PALETTES = {
    desc:   { a:K.blue, b:K.pink,   c:K.white, d:K.navy, g:K.yellow },
    feature:{ a:K.blue, b:K.yellow, c:K.white, d:K.navy, g:K.pink },
    habits: { a:K.pink, b:K.yellow, c:K.white, d:K.navy, g:K.green },
    hero:   { a:K.white, b:K.yellow, c:K.sky,  d:K.navy, g:K.blue },
  };
  function promptArt(roleKey, rank, red, palette){
    const set = roleKey === 'desc' ? ROLE_ART.desc : roleKey === 'habits' ? ROLE_ART.habits : red ? ROLE_ART.red : ROLE_ART.black;
    return set[rank](PALETTES[palette || roleKey]);
  }

  /* The three lenses of a scene: camera, notebook, the creature's own eye. */
  const FRAME_ART = [
    P('M-46 -14H18V34H-46Z',K.navy) + P('M22 4L46 -12V32L22 16Z',K.navy) + C(-30,-28,14,K.blue) + C(2,-28,14,K.blue) + C(-14,10,12,K.yellow),
    P('M-32 -44H32V44H-32Z',K.yellow) + P('M-32 -44H-18V44H-32Z',K.navy) + S('M-4 -22H20M-4 -4H20M-4 14H10',K.navy,7),
    P('M-48 0C-26 -36 26 -36 48 0C26 36 -26 36 -48 0Z',K.white) + C(0,0,24,K.leaf) + E(0,0,7,20,K.navy),
  ];

  /* ---------- big compositions ---------- */
  const title = G('translate(318 690) rotate(14)', frond(400,6,30,K.leaf,-.2)) + G('translate(60 720) rotate(-10)', frond(360,5,32,K.rose,.2,1.05))
    + G('translate(205 455) scale(1.95) rotate(-8) translate(-106 -101)', amoeba(K.white,K.blue,K.yellow,K.sky));
  const plants = (c1, c2) => G('translate(44 420) rotate(-6)', frond(300,5,30,c1,.2)) + G('translate(350 420) rotate(10)', frond(280,5,30,c2 || c1,-.2));
  /* Journal hero, 390 x 330: the species' first card, large, among plants.
     Only a gliding mammal (8 of hearts) gets the full glider. */
  function hero(card, red){
    const art = card.rank === '8' && card.suit === 'hearts'
      ? G('translate(205 138) rotate(62) scale(1.02)', glider(K.white,K.navy,K.rose,K.yellow,K.sky))
      : G('translate(200 158) scale(2.25) rotate(-4)', promptArt('desc', card.rank, red, 'hero'));
    return G('translate(60 390) rotate(-6)', frond(330,5,30,K.leaf,.2)) + G('translate(345 380) rotate(10)', frond(300,5,30,K.rose,-.2)) + M('bob', art);
  }
  const cardBack = P('M-61 -87H61V87H-61Z',K.yellow) + G('translate(0 84)', frond(150,5,14,K.sand,.02,1.1)) + C(0,-4,30,K.navy) + G('translate(0 -4) scale(.36) translate(-106 -101)', amoeba(K.white,K.navy,K.yellow,K.sky));

  const SUIT = {
    hearts:'M0 42C-60 2 -44 -40 -20 -40C-8 -40 0 -30 0 -22C0 -30 8 -40 20 -40C44 -40 60 2 0 42Z',
    diamonds:'M0 -46C10 -26 20 -14 36 0C20 14 10 26 0 46C-10 26 -20 14 -36 0C-20 -14 -10 -26 0 -46Z',
    clubs:'M0 -44A20 20 0 0 1 16 -12A20 20 0 1 1 7 18C8 30 12 36 18 42H-18C-12 36 -8 30 -7 18A20 20 0 1 1 -16 -12A20 20 0 0 1 0 -44Z',
    spades:'M0 -46C12 -26 42 -10 42 12C42 30 18 34 7 20C8 32 12 38 18 44H-18C-12 38 -8 32 -7 20C-18 34 -42 30 -42 12C-42 -10 -12 -26 0 -46Z',
  };

  return { K, SUIT, title, plants, hero, scene, biomeTheme, biomeTiles, promptArt, FRAME_ART,
    cardBack, frond, amoeba, place:G, part:M, ROLE_ART, ENV, SEASON, DETAIL, TIME };
})();
if(typeof module !== 'undefined') module.exports = ART;
