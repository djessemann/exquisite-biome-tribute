/* app.src.jsx — editable JSX source for the app.
   This is the file to edit. Recompile to app.js (loaded by index.html) with:
     npx @babel/cli@7 --presets @babel/preset-react app.src.jsx > app.js
   React 18 classic runtime; React/ReactDOM are global (vendored UMD builds). */
const { useState, useEffect, useRef } = React;

/* ============================================================
   CONTENT — the prompt tables, transcribed from the rulebook.
   Text is verbatim except where a table-of-players instruction
   had to become a solo one (noted at each site).
   ============================================================ */
const SUITS = {
  hearts:   { red:true },
  diamonds: { red:true },
  clubs:    { red:false },
  spades:   { red:false },
};
const SUIT_ORDER = ['hearts','diamonds','clubs','spades'];
const RANK_ORDER = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

/* --- biome card 1: the region at a macroscopic level --- */
const B1_RANK = {
  A:'Desert',
  '2':'Tundra or wasteland',
  '3':'Scrub or grassland',
  '4':'Temperate forest',
  '5':'Tropical forest, jungle',
  '6':'Snow forest, taiga',
  '7':'Mountain',
  '8':'Glacier or fjord',
  '9':'Floodplain',
  '10':'Lagoon or cove',
  J:'Shoreline or coast',
  Q:'Stream or river',
  K:'Wetland or marsh',
};
const B1_SUIT = {
  hearts:'The season is warm and wet',
  diamonds:'The season is warm and dry',
  clubs:'The season is cool and dry',
  spades:'The season is cool and wet',
};

/* --- biome card 2: additional context and detail --- */
const B2_RANK = {
  A:'Waterfall',
  '2':'Cavern or tunnel',
  '3':'Canyon or valley',
  '4':'Flowering plants',
  '5':'Island',
  '6':'Lake or spring',
  '7':'Strong winds',
  '8':'Extreme temperature',
  '9':'High altitude',
  '10':'Low altitude',
  J:'Dormant volcano',
  Q:'Volatile weather patterns',
  K:'Partially or fully submerged',
};
const B2_SUIT = {
  hearts:'Early morning',
  diamonds:'Midday',
  clubs:'Afternoon or twilight',
  spades:'Deep night',
};

/* --- creature card 1: a general description --- */
const C1_RANK = {
  A:'Pollinator or plant spreader',
  '2':'Grain or seed-eater',
  '3':'Leaf, shrub, or fruit eater',
  '4':'Grass, moss, or algae eater',
  '5':'Insect forager',
  '6':'Climber or tree-dweller',
  '7':'Burrower or builder',
  '8':'Flyer or glider',
  '9':'Decomposer or recycler',
  '10':'Scavenger or thief',
  J:'Generalist omnivore',
  Q:'Ambush predator',
  K:'Apex predator',
};
const C1_SUIT = {
  hearts:'Mammal (e.g. rodents, big cats, ungulates, marsupials, mustelids, canids, cetaceans)',
  diamonds:'Bird or fish (e.g. raptors, songbirds, flightless birds, corvids, sharks, eels, rays)',
  clubs:'Reptile or amphibian (e.g. crocodilians, sauropods, lizards, frogs, salamanders)',
  spades:'Invertebrate (e.g. insects, squid, arachnids, molluscs, crustaceans, cnidarians)',
};

/* --- creature card 2: a distinctive feature.
       Selected by card COLOR, not suit — the one place color is mechanical. --- */
const C2_RED = {
  A:'Long tail. Stiff? Flexible? Prehensile?',
  '2':'Broad claws or talons. What are they used for?',
  '3':'Beak or bill. What tool or object does it resemble?',
  '4':'Spines or spikes. How long? Where are they placed?',
  '5':'Curious jaws, teeth, or tusks. How many? What shape?',
  '6':'More or fewer appendages. How many?',
  '7':'Powerful hind limbs. For jumping? Running? Kicking?',
  '8':'Leathery wings or hide. How thick?',
  '9':'Captivating eyes. What size? What color?',
  '10':'Specialized diet. What does it eat? What makes it specialized?',
  J:'Strange gills or lungs. What does it breathe? How?',
  Q:'Bioluminescence. Where on its body?',
  K:'Camouflage or mimicry. What does it disguise itself as?',
};
const C2_BLACK = {
  A:'Short tail. Or no tail at all?',
  '2':'Small, flat feet. Hooves? Paws? Fins?',
  '3':'Distinctive muzzle or snout. What shape is its head?',
  '4':'Hard carapace. Dull and flat, or shiny and reflective?',
  '5':'Horns or antlers. Or both?',
  '6':'Iconic patterns. Spots? Stripes? What colors? What shapes?',
  '7':'Prehensile digits. Fingers? Tentacles? What do they grasp?',
  '8':'Broad feathers or scales. Does it molt or shed? How often?',
  '9':'Whiskers or antennae. Spread out or clustered? Short or long?',
  '10':'Noisy. What does it sound like?',
  J:'Iconic ears. What shape? What purpose?',
  Q:'Poison or venom sacs. Where are they located?',
  K:'Vivid coloration. To warn, or entice?',
};

/* --- creature card 3: habits and personality --- */
const C3_RANK = {
  A:'Invasive species. This creature is not native to this region. What allows it to thrive here? What does it threaten?',
  '2':"Endangered. This creature's species is at risk of extinction. What forces endanger its livelihood?",
  '3':'Migratory. This creature travels through and beyond this region. What is its final destination? What does it do there?',
  '4':'Endemic. This species is found exclusively in this particular region. What prevents it from traveling beyond?',
  '5':'Dwellings or nests. This creature makes its home of strange material. How does it use its environment?',
  '6':'Offspring. This creature has a distinct method of reproduction or child-rearing. Why is it noteworthy?',
  '7':'Folkloric. There is a well-known myth or fable about this animal. How is it characterized?',
  '8':'Tool user. This creature can operate crude or makeshift tools. What are they made of? What are they used for?',
  '9':'Courtship displays. This creature has a distinctive mating ritual. What does it encompass?',
  '10':'Life cycle. This creature undergoes metamorphosis. How many stages? How do they differ? What stage is it in now?',
  J:"Sexual dimorphism. This species' two or more sexes exhibit different characteristics. Size? Color? Something else?",
  Q:'Hibernating. This creature is dormant during certain times of year. How soon before it retires again?',
  K:'Sedentary lifestyle. This creature does not move often. What is enough to stir its attention?',
};
const C3_SUIT = {
  hearts:'A solitary species. What happens when two meet?',
  diamonds:'This species lives in very small groups. Mated pairs, a family unit, or some other arrangement?',
  clubs:'This species lives in groups of a dozen or more. What is the social hierarchy? How is status measured and judged?',
  spades:'Dozens, hundreds, or thousands of this species live together. What is the collective noun for these creatures?',
};

/* --- scene prompts (rank only; suit is ignored) --- */
const SCENE_RANK = {
  A:'Daily routines',
  '2':'Child rearing',
  '3':'Rest, leisure, or play',
  '4':'A hearty meal',
  '5':'What lies beneath',
  '6':'On the prowl',
  '7':'Who watches whom',
  '8':"Biding one's time",
  '9':'Risk and reward',
  '10':'A tough life lesson',
  J:'Pursuit or defense',
  Q:'Mates or rivals',
  K:'A birth or death',
};

/* The three lenses offered in "Nature in Motion". */
const FRAMES = [
  'A nature documentary, complete with musical underscoring and narration.',
  "Field biologists, documenting research notes in a written or audio journal.",
  'The creature’s own point of view, without any human onlookers present.',
];

/* The three roles a creature card can play, by position in the row. */
const ROLES = [
  { key:'desc',    title:'A general description' },
  { key:'feature', title:'A distinctive feature' },
  { key:'habits',  title:'Habits and personality' },
];

const ABOUT_TEXT =
`EXQUISITE BIOME
A game of speculative biology
By Caro Asercion (seaexcursion.itch.io)
With art by Si Sweetman (sifsweetman.com)

A digital tribute by Jesse Mann.
This app carries no art from the original.

THE BIRD'S EYE VIEW

Exquisite Biome is a game about the natural world, the creatures that inhabit it, and the ways they live alongside each other.

During play, you will generate an ecosystem and use prompts and questions to create and discover the creatures that live there. In the physical game you play it with a standard 52-card deck and a journal; here the app deals the cards and keeps the journal.

HOW A GAME GOES

Two biome cards frame the environment. Three creature cards are then laid in a row: the first describes the creature, the second gives it a distinctive feature, the third sets its habits and personality. After answering the prompts, you play out a brief scene and name the species.

Then the left-most card moves to the far right, and the same three cards — in their new order — describe a second creature. Repeat once more for a third. Finally, frame one scene of all three creatures coexisting.

THE FIRST BIOME CARD: THE REGION AT A MACROSCOPIC LEVEL

Rank — environmental focus
A. Desert
2. Tundra or wasteland
3. Scrub or grassland
4. Temperate forest
5. Tropical forest, jungle
6. Snow forest, taiga
7. Mountain
8. Glacier or fjord
9. Floodplain
10. Lagoon or cove
J. Shoreline or coast
Q. Stream or river
K. Wetland or marsh

Suit — the current season
Hearts - The season is warm and wet
Diamonds - The season is warm and dry
Clubs - The season is cool and dry
Spades - The season is cool and wet

THE SECOND BIOME CARD: ADDITIONAL CONTEXT AND DETAIL

Rank — a detail about the environment
A. Waterfall
2. Cavern or tunnel
3. Canyon or valley
4. Flowering plants
5. Island
6. Lake or spring
7. Strong winds
8. Extreme temperature
9. High altitude
10. Low altitude
J. Dormant volcano
Q. Volatile weather patterns
K. Partially or fully submerged

Suit — the time of day
Hearts - Early morning
Diamonds - Midday
Clubs - Afternoon or twilight
Spades - Deep night

Some of these prompts may overlap, contradict each other, or raise further questions. What does the dry season look like in this wetland? What is a "high-altitude shoreline"? If you don't have an answer, make something up.

THE FIRST CREATURE CARD: A GENERAL DESCRIPTION

Rank — an ecological niche
A. Pollinator or plant spreader
2. Grain or seed-eater
3. Leaf, shrub, or fruit eater
4. Grass, moss, or algae eater
5. Insect forager
6. Climber or tree-dweller
7. Burrower or builder
8. Flyer or glider
9. Decomposer or recycler
10. Scavenger or thief
J. Generalist omnivore
Q. Ambush predator
K. Apex predator

Suit — taxonomy
Hearts - Mammal (e.g. rodents, big cats, ungulates, marsupials, mustelids, canids, cetaceans)
Diamonds - Bird or fish (e.g. raptors, songbirds, flightless birds, corvids, sharks, eels, rays)
Clubs - Reptile or amphibian (e.g. crocodilians, sauropods, lizards, frogs, salamanders)
Spades - Invertebrate (e.g. insects, squid, arachnids, molluscs, crustaceans, cnidarians)

THE SECOND CREATURE CARD: A DISTINCTIVE FEATURE

Red suit — diamonds or hearts
A. Long tail. Stiff? Flexible? Prehensile?
2. Broad claws or talons. What are they used for?
3. Beak or bill. What tool or object does it resemble?
4. Spines or spikes. How long? Where are they placed?
5. Curious jaws, teeth, or tusks. How many? What shape?
6. More or fewer appendages. How many?
7. Powerful hind limbs. For jumping? Running? Kicking?
8. Leathery wings or hide. How thick?
9. Captivating eyes. What size? What color?
10. Specialized diet. What does it eat? What makes it specialized?
J. Strange gills or lungs. What does it breathe? How?
Q. Bioluminescence. Where on its body?
K. Camouflage or mimicry. What does it disguise itself as?

Black suit — spades or clubs
A. Short tail. Or no tail at all?
2. Small, flat feet. Hooves? Paws? Fins?
3. Distinctive muzzle or snout. What shape is its head?
4. Hard carapace. Dull and flat, or shiny and reflective?
5. Horns or antlers. Or both?
6. Iconic patterns. Spots? Stripes? What colors? What shapes?
7. Prehensile digits. Fingers? Tentacles? What do they grasp?
8. Broad feathers or scales. Does it molt or shed? How often?
9. Whiskers or antennae. Spread out or clustered? Short or long?
10. Noisy. What does it sound like?
J. Iconic ears. What shape? What purpose?
Q. Poison or venom sacs. Where are they located?
K. Vivid coloration. To warn, or entice?

THE THIRD CREATURE CARD: HABITS AND PERSONALITY

Rank — environmental behavior
A. Invasive species. This creature is not native to this region. What allows it to thrive here? What does it threaten?
2. Endangered. This creature's species is at risk of extinction. What forces endanger its livelihood?
3. Migratory. This creature travels through and beyond this region. What is its final destination? What does it do there?
4. Endemic. This species is found exclusively in this particular region. What prevents it from traveling beyond?
5. Dwellings or nests. This creature makes its home of strange material. How does it use its environment?
6. Offspring. This creature has a distinct method of reproduction or child-rearing. Why is it noteworthy?
7. Folkloric. There is a well-known myth or fable about this animal. How is it characterized?
8. Tool user. This creature can operate crude or makeshift tools. What are they made of? What are they used for?
9. Courtship displays. This creature has a distinctive mating ritual. What does it encompass?
10. Life cycle. This creature undergoes metamorphosis. How many stages? How do they differ? What stage is it in now?
J. Sexual dimorphism. This species' two or more sexes exhibit different characteristics. Size? Color? Something else?
Q. Hibernating. This creature is dormant during certain times of year. How soon before it retires again?
K. Sedentary lifestyle. This creature does not move often. What is enough to stir its attention?

Suit — social groupings
Hearts - A solitary species. What happens when two meet?
Diamonds - This species lives in very small groups. Mated pairs, a family unit, or some other arrangement?
Clubs - This species lives in groups of a dozen or more. What is the social hierarchy? How is status measured and judged?
Spades - Dozens, hundreds, or thousands of this species live together. What is the collective noun for these creatures?

SCENE PROMPTS

A. Daily routines
2. Child rearing
3. Rest, leisure, or play
4. A hearty meal
5. What lies beneath
6. On the prowl
7. Who watches whom
8. Biding one's time
9. Risk and reward
10. A tough life lesson
J. Pursuit or defense
Q. Mates or rivals
K. A birth or death

ATTRIBUTION

Exquisite Biome v1.0 published September 2022. It takes inspiration from Voyage by Brendan McLeod (sulcata.itch.io) and Alone Among the Stars by Takuma Okada (noroadhome.itch.io).`;

const NAME_LIMIT = 32;
const STORE_KEY = 'eb.archive';
const SESSION_KEY = 'eb.session';
const ARCHIVE_FORMAT = 'eb-archive';
const ARCHIVE_VERSION = 1;

/* ============================================================
   DECK / PROMPT HELPERS
   ============================================================ */
function buildDeck(){
  const deck = [];
  for(const suit of SUIT_ORDER) for(const rank of RANK_ORDER) deck.push({ rank, suit });
  return deck;
}
function shuffle(a){
  const d = a.slice();
  for(let i = d.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
/* Draw n cards off the end of `deck`, returning [drawn, remainingDeck].
   One deck lasts a whole expedition; if it ever runs dry mid-draw (long games
   with several rounds), a fresh shuffled deck takes over. */
function drawCards(deck, n){
  let d = (deck || []).slice();
  const out = [];
  for(let i = 0; i < n; i++){
    if(d.length === 0) d = shuffle(buildDeck());
    out.push(d.pop());
    markFresh(cardId(out[i]));       // so it gets dealt, not just shown
  }
  return [out, d];
}
function isRed(card){ return SUITS[card.suit].red; }

function biomePrompts(cards){
  if(!cards || cards.length < 2) return [];
  return [
    { label:'Environmental focus',            text: B1_RANK[cards[0].rank] },
    { label:'The current season',             text: B1_SUIT[cards[0].suit] },
    { label:'A detail about the environment', text: B2_RANK[cards[1].rank] },
    { label:'The time of day',                text: B2_SUIT[cards[1].suit] },
  ];
}
/* The prompts a card carries when it sits in a given role. */
function creaturePrompts(roleKey, card){
  if(!card) return [];
  if(roleKey === 'desc') return [
    { label:'An ecological niche', text: C1_RANK[card.rank] },
    { label:'Taxonomy',            text: C1_SUIT[card.suit] },
  ];
  if(roleKey === 'feature') return [
    // Labelled by color, since color — not suit — picks the table.
    { label: isRed(card) ? 'Red suit — diamonds or hearts' : 'Black suit — spades or clubs',
      text: isRed(card) ? C2_RED[card.rank] : C2_BLACK[card.rank] },
  ];
  return [
    { label:'Environmental behavior', text: C3_RANK[card.rank] },
    { label:'Social groupings',       text: C3_SUIT[card.suit] },
  ];
}
/* Creature i reads the row rotated i places: the left-most card keeps moving
   to the far right, so each card plays each role exactly once. */
function rotate(base, i){
  return [base[i % 3], base[(i + 1) % 3], base[(i + 2) % 3]];
}

/* ============================================================
   STORAGE
   ============================================================ */
function loadArchive(){
  try{ return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch(e){ return []; }
}
/* Returns false when the write fails — with four full-resolution drawings a
   journal is no longer small, so a quota error has to be visible rather than
   silently dropping the expedition the player just finished. */
function saveArchive(arr){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(arr)); return true; }
  catch(e){ return false; }
}
/* An expedition runs long — three species, four scenes. Unlike a short
   planet-hop, losing it to a backgrounded tab would hurt, so the in-progress
   session is mirrored to localStorage and offered back on the title screen. */
function loadSavedSession(){
  try{ return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
  catch(e){ return null; }
}
function persistSession(s){
  try{
    if(s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  }catch(e){}
}
function fmtDate(ms){
  const d = new Date(ms);
  return `${d.getMonth()+1}/${d.getDate()}/${d.getFullYear()}`;
}
function downloadBlob(blob, name){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ============================================================
   SESSION SHAPE
   ============================================================ */
function newCreature(base, i){
  return {
    name: '',
    cards: rotate(base, i),
    entries: { desc:'', feature:'', habits:'' },
    done:    { desc:false, feature:false, habits:false },
    // usePrompt: a drawn scene prompt can be taken or left, like the frames
    scene:   { frame:'', promptCard:null, usePrompt:false, body:'' },
    sketch:  null,               // optional drawing of this creature
  };
}
function newRound(biome, base){
  return {
    biome,                       // { cards, body, name }
    base,                        // the three creature cards, in dealt order
    creatures: [newCreature(base, 0)],
    creatureIndex: 0,
    finalScene: { frame:'', promptCard:null, usePrompt:false, body:'', sketch:null },
  };
}

/* ============================================================
   EXPORT — a shareable PNG of one expedition's field journal, in the
   same color bands as the journal screen.

   Layout runs twice: once without painting to size the canvas, once for
   real. Each band does the same in miniature, since its background has to
   be filled before its contents are drawn.
   ============================================================ */
const EXP = { W:1000, PAD:60, MAX_AREA:16000000 };   // iOS refuses canvases past ~16.7M pixels
const DISPLAY = "'Chicle', 'Trebuchet MS', sans-serif";
const BODY = "'Gabarito', 'Trebuchet MS', sans-serif";

function expWrap(ctx, text, maxW){
  const lines = [];
  for(const para of String(text || '').split('\n')){
    let line = '';
    for(let w of para.split(' ')){
      // a single word wider than the column has to break somewhere
      while(ctx.measureText(w).width > maxW && w.length > 1){
        let n = w.length - 1;
        while(n > 1 && ctx.measureText(w.slice(0, n)).width > maxW) n--;
        if(line){ lines.push(line); line = ''; }
        lines.push(w.slice(0, n)); w = w.slice(n);
      }
      const t = line ? line + ' ' + w : w;
      if(line && ctx.measureText(t).width > maxW){ lines.push(line); line = w; }
      else line = t;
    }
    lines.push(line);
  }
  return lines;
}

/* The illustrations an export needs, keyed so paintExport can look them up. */
function exportArt(rec){
  const list = [];
  const add = (key, html, vb, w, h) => list.push({ key, html, vb, w, h });
  rec.rounds.forEach((r, ri) => {
    const b = r.biome.cards;
    add('scene' + ri, ART.scene(b[0].rank, b[1].suit), '0 0 390 420', 1000, 1077);
    ART.biomeTiles(b).forEach((t, i) => add(`tile${ri}-${i}`, t.art, '-50 -50 100 100', 200, 200));
    r.creatures.forEach((c, ci) => {
      if(c.name) add(`hero${ri}-${ci}`, ART.hero(c.cards[0], isRed(c.cards[0])), '0 0 390 330', 1000, 846);
    });
  });
  return list;
}

/* `imgs` maps a sketch data URL or an exportArt key to its decoded Image
   (preloaded by renderExport, since layout can't await mid-paint). */
function paintExport(ctx, rec, imgs, measureOnly){
  const { W, PAD } = EXP, K = ART.K;
  let y = 0, draw = !measureOnly, ink = K.white;

  const band = (bg, color, body) => {
    const y0 = y, was = draw, prev = ink;
    ink = color;
    if(was){
      draw = false; body();
      ctx.fillStyle = bg; ctx.fillRect(0, y0, W, y - y0 + 1);   // +1 hides hairline seams
      y = y0; draw = true;
    }
    body();
    ink = prev;
  };
  const text = (str, font, lead, gap, opt = {}) => {
    if(!str) return;
    const x = opt.x || PAD;
    ctx.font = font;
    const lines = expWrap(ctx, str, W - PAD - x);
    if(draw){
      ctx.fillStyle = opt.color || ink;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      lines.forEach((ln, k) => ctx.fillText(ln, x, y + lead * .78 + k * lead));
    }
    y += lines.length * lead + (gap || 0);
  };
  // the biggest size, up to max, at which a name's longest word still fits
  const name = (str, max, color) => {
    ctx.font = `100px ${DISPLAY}`;
    const widest = Math.max(1, ...String(str).split(' ').map(w => ctx.measureText(w).width));
    const size = Math.floor(Math.min(max, (W - 2 * PAD) * 100 / widest));
    text(str, `${size}px ${DISPLAY}`, size * .9, 12, { color });
  };
  const card = (c, x, top, w, tilt) => {
    if(!draw) return;
    const h = w * 1.42, color = isRed(c) ? K.red : K.navy;
    ctx.save();
    ctx.translate(x + w/2, top + h/2); ctx.rotate(tilt * Math.PI / 180); ctx.translate(-w/2, -h/2);
    ctx.fillStyle = K.white; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `${w * .54}px ${DISPLAY}`;
    ctx.fillText(c.rank, w * .09, w * .54);
    ctx.translate(w * .65, h * .74); ctx.scale(w * .0056, w * .0056);
    ctx.fill(new Path2D(ART.SUIT[c.suit]));
    ctx.restore();
  };
  const art = (key, x, top, w, h) => {
    const img = imgs.get(key);
    if(draw && img) ctx.drawImage(img, x, top, w, h);
  };
  const sketch = (src) => {
    const img = src ? imgs.get(src) : null;
    if(!img) return;
    // older journals hold portrait drawings, so bound the height and center
    let w = W, h = Math.round(W * img.height / img.width);
    if(h > 700){ w = Math.round(700 * img.width / img.height); h = 700; }
    band(K.white, K.navy, () => { if(draw) ctx.drawImage(img, (W - w) / 2, y, w, h); y += h; });
  };
  const body = `500 32px ${BODY}`, bold = `700 29px ${BODY}`;

  const species = rec.rounds.reduce((n, r) => n + r.creatures.filter(c => c.name).length, 0);
  rec.rounds.forEach((r, ri) => {
    const cards = r.biome.cards, th = ART.biomeTheme(cards[0].rank, cards[1].suit);
    band(th.bg, th.ink, () => {
      y += 64;
      name(ri === 0 ? rec.name : (r.biome.name || rec.name), 230, th.title);
      text(`Exquisite Biome · ${fmtDate(rec.createdAt)} · ${species} species`, `600 31px ${BODY}`, 42, 0);
      // daytime skies are empty at the top, so the text can sit over them; night has stars
      const tuck = th.night ? 0 : 190;
      art('scene' + ri, 0, y - tuck, 1000, 1077);
      y += 1077 - tuck;
    });
    band(K.navy, K.white, () => {
      y += 48;
      const tiles = ART.biomeTiles(cards), prompts = biomePrompts(cards);
      for(let row = 0; row < 2; row++){
        let h = 120;
        for(let col = 0; col < 2; col++){
          const i = row * 2 + col, x = PAD + col * 450;
          // the time-of-day tile is navy, which would vanish on this band
          if(draw){ ctx.fillStyle = i === 3 ? K.blue : tiles[i].bg; ctx.fillRect(x, y, 120, 120); }
          art(`tile${ri}-${i}`, x + 10, y + 10, 100, 100);
          ctx.font = `600 31px ${BODY}`;
          const lines = expWrap(ctx, prompts[i].text, 290);
          const top = y + Math.max(0, (120 - lines.length * 38) / 2);
          if(draw){
            ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
            lines.forEach((ln, k) => ctx.fillText(ln, x + 142, top + 29 + k * 38));
          }
          h = Math.max(h, lines.length * 38);
        }
        y += h + 24;
      }
      y += 16;
      text(r.biome.body, body, 46, 0);
      y += 48;
    });

    const named = r.creatures.filter(c => c.name).length;
    r.creatures.forEach((cr, ci) => {
      if(!cr.name) return;
      band(K.blue, K.white, () => { art(`hero${ri}-${ci}`, 0, y, 1000, 846); y += 760; });
      band(K.navy, K.white, () => {
        y += 52;
        name(cr.name, 210, K.yellow);
        text(`Species ${ci + 1} of ${named} from ${r.biome.name || rec.name}`, `600 31px ${BODY}`, 42, 44);
      });
      ROLES.forEach((role, i) => band(ROLE_BAND[role.key].bg, ROLE_BAND[role.key].ink, () => {
        y += 50;
        const top = y, x = 250;
        card(cr.cards[i], PAD, top, 142, [-4, 3, -3][i]);
        text(role.title, bold, 38, 4, { x });
        creaturePrompts(role.key, cr.cards[i]).forEach((p, k) => k === 0
          ? splitPrompt(role.key, p.text).forEach((t, j) => j === 0
              ? text(t, `58px ${DISPLAY}`, 56, 12, { x }) : text(t, bold, 38, 10, { x }))
          : text(p.text, bold, 38, 10, { x }));
        y += 6;
        text(cr.entries[role.key], body, 46, 0, { x });
        y = Math.max(y, top + 202) + 50;
      }));
      if(cr.scene.body || cr.scene.frame) sceneBand(cr.scene, 'Nature in Motion', K.sky, K.navy, K.navy);
      sketch(cr.sketch);
    });

    if(r.finalScene.body || r.finalScene.frame){
      sceneBand(r.finalScene, 'Creature Comforts', K.indigo, K.white, K.yellow);
      sketch(r.finalScene.sketch);
    }
  });
  function sceneBand(sc, title, bg, color, titleColor){
    band(bg, color, () => {
      y += 52;
      text(title, `84px ${DISPLAY}`, 80, 10, { color:titleColor });
      text(sc.frame, bold, 38, 8);
      if(sc.promptCard) text(`Scene prompt: ${SCENE_RANK[sc.promptCard.rank]}`, bold, 38, 8);
      y += 8;
      text(sc.body, body, 46, 0);
      y += 52;
    });
  }
  // Journals saved before drawings moved into the flow carry one loose sketch.
  if(rec.sketch) sketch(rec.sketch);
  return y;
}

/* Every sketch a record carries, in one list, so they can be decoded up front. */
function recordSketches(rec){
  const out = [];
  (rec.rounds || []).forEach(r => {
    r.creatures.forEach(c => { if(c.sketch) out.push(c.sketch); });
    if(r.finalScene && r.finalScene.sketch) out.push(r.finalScene.sketch);
  });
  if(rec.sketch) out.push(rec.sketch);
  return out;
}

async function renderExport(rec){
  const imgs = new Map();
  const load = (key, src) => new Promise(res => {
    const img = new Image();
    img.onload = () => { imgs.set(key, img); res(); };
    img.onerror = () => res();
    img.src = src;
  });
  // canvas text silently falls back unless the fonts are already loaded
  const fonts = document.fonts
    ? [`58px ${DISPLAY}`, `500 32px ${BODY}`, `700 29px ${BODY}`].map(f => document.fonts.load(f).catch(() => {}))
    : [];
  await Promise.all([
    ...fonts,
    ...recordSketches(rec).map(src => load(src, src)),
    ...exportArt(rec).map(a => load(a.key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="${a.vb}">${a.html}</svg>`))),
  ]);
  const measure = document.createElement('canvas');
  measure.width = measure.height = 1;
  const H = Math.ceil(paintExport(measure.getContext('2d'), rec, imgs, true));
  const scale = Math.min(1, Math.sqrt(EXP.MAX_AREA / (EXP.W * H)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(EXP.W * scale); canvas.height = Math.floor(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  paintExport(ctx, rec, imgs, false);
  return canvas;
}

/* ============================================================
   MOTION

   Three wrappers hold all of it, so game logic never waits on an animation:
   state changes at once and the motion is laid over the top.

   Stage      slides one screen over another, and carries a named card (see
              Card's `move`) from its old place to its new one
   Leave      lets an overlay or toast animate out after React removes it
   markFresh  tells whatever mounts next that it was just drawn or just saved

   Simple things (presses, pops, looping art) are CSS in index.html.
   Everything here stands down when the device asks for reduced motion.
   ============================================================ */
const calm = () => !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 'cubic-bezier(.2,.8,.2,1)';
const SLIDE_MS = 300, FLY_MS = 400;

const cardId = c => c.rank + c.suit;
const freshAt = new Map();
const markFresh = id => freshAt.set(id, Date.now());
// reading the mark uses it up, so a thing is only ever introduced once
function takeFresh(id){
  const at = freshAt.get(id) || 0;
  freshAt.delete(id);
  return Date.now() - at < 500;
}

const DEPTH = ['title', 'archive', 'record', 'biomeDraw', 'biomeReveal', 'biomeEntry', 'biomeName',
  'creatureRow', 'creatureEntry', 'creatureName', 'sceneFrame', 'sceneEntry', 'creatureSketch', 'rotate', 'finalIntro', 'finalSketch'];
/* 1 when play moves on, -1 when it goes back. Mostly the order above; the
   exceptions are the loop to the next creature and the final scene, which
   reuses the scene screens after finalIntro. */
function direction(from, to, sceneTarget){
  if(from === 'rotate' && to === 'creatureRow') return 1;
  if(from === 'finalSketch' && to === 'archive') return 1;
  if(sceneTarget === 'final'){
    if(from === 'finalIntro' && to === 'sceneFrame') return 1;
    if(from === 'sceneFrame' && to === 'finalIntro') return -1;
  }
  return DEPTH.indexOf(to) > DEPTH.indexOf(from) ? 1 : -1;
}

/* A still copy of an element about to be replaced, holding whatever pose its
   animations had reached. */
function freeze(node){
  const copy = node.cloneNode(true);
  const from = [node, ...node.querySelectorAll('*')], to = [copy, ...copy.querySelectorAll('*')];
  const moving = new Set(node.getAnimations ? node.getAnimations({ subtree:true }).map(a => a.effect && a.effect.target) : []);
  from.forEach((el, i) => {
    if(moving.has(el)){
      const cs = getComputedStyle(el);
      ['transform', 'translate', 'rotate', 'scale', 'opacity'].forEach(p => { to[i].style[p] = cs[p]; });
    }
    if(el.tagName === 'CANVAS' && el.width){ to[i].width = el.width; to[i].height = el.height; to[i].getContext('2d').drawImage(el, 0, 0); }
    if(el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type !== 'file')) to[i].value = el.value;
    if(el.scrollTop) to[i].dataset.top = el.scrollTop;
  });
  copy.classList.add('frozen');
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  return copy;
}
const restoreScroll = el => [el, ...el.querySelectorAll('[data-top]')].forEach(n => { if(n.dataset.top) n.scrollTop = +n.dataset.top; });

/* Where each named card sits. Centers, because cards are tilted and a tilted
   box's corners move. */
function cardSpots(node){
  const spots = new Map();
  node.querySelectorAll('[data-move]').forEach(el => {
    if(spots.has(el.dataset.move)) return;
    const r = el.getBoundingClientRect();
    spots.set(el.dataset.move, { el, x: r.left + r.width/2, y: r.top + r.height/2, w: el.offsetWidth,
      tilt: parseFloat(el.style.getPropertyValue('--tilt')) || 0 });
  });
  return spots;
}

class Stage extends React.Component {
  constructor(p){ super(p); this.ref = React.createRef(); this.cleanup = () => {}; }
  getSnapshotBeforeUpdate(prev){
    if(prev.id === this.props.id) return null;
    this.cleanup();
    const root = document.getElementById('root'), node = this.ref.current.firstElementChild;
    if(calm() || !node || !node.animate) return { root };
    const spots = cardSpots(node), copy = freeze(node);
    return { root, spots, copy, top: root.scrollTop, box: this.ref.current.getBoundingClientRect() };
  }
  componentDidUpdate(prev, _, snap){
    if(!snap) return;
    snap.root.scrollTop = 0;              // every screen starts at its top
    if(!snap.copy) return;
    const fwd = this.props.dir(prev.id, this.props.id) > 0;
    const stage = this.ref.current, screen = stage.firstElementChild;

    const under = document.createElement('div');
    under.className = 'leaving' + (fwd ? '' : ' over');
    under.style.left = snap.box.left + 'px'; under.style.width = snap.box.width + 'px';
    under.appendChild(snap.copy);
    snap.root.before(under);
    under.scrollTop = snap.top; restoreScroll(snap.copy);

    const flights = this.fly(snap.spots, cardSpots(screen), snap.copy);
    const t = { duration: SLIDE_MS, easing: OUT };
    const slides = [
      screen.animate([{ transform: `translateX(${fwd ? 100 : -25}%)` }, { transform:'translateX(0)' }], t),
      snap.copy.animate([{ transform:'translateX(0)' }, { transform: `translateX(${fwd ? -25 : 100}%)` }], { ...t, fill:'forwards' }),
    ];
    // a double tap shouldn't also press whatever just slid into place
    stage.style.pointerEvents = 'none';
    const unlock = setTimeout(() => { stage.style.pointerEvents = ''; }, 180);
    const gone = setTimeout(() => under.remove(), SLIDE_MS);
    this.cleanup = () => {
      clearTimeout(unlock); clearTimeout(gone);
      stage.style.pointerEvents = '';
      slides.forEach(a => a.cancel()); under.remove(); flights();
      this.cleanup = () => {};
    };
  }
  /* Cards present on both screens fly in a layer of their own, so the slide
     underneath doesn't drag them about. */
  fly(from, to, copy){
    const layer = document.createElement('div');
    layer.className = 'flying'; layer.setAttribute('aria-hidden', 'true');
    const real = [];
    to.forEach((b, key) => {
      const a = from.get(key);
      const seen = s => s.y > -s.w && s.y < innerHeight + s.w;
      if(!a || !(seen(a) || seen(b))) return;
      const h = b.el.offsetHeight, wrap = document.createElement('div'), card = b.el.cloneNode(true);
      card.style.setProperty('--cw', b.w + 'px');
      card.removeAttribute('data-move');
      wrap.style.cssText = `left:${b.x - b.w/2}px;top:${b.y - h/2}px;width:${b.w}px;height:${h}px`;
      wrap.appendChild(card); layer.appendChild(wrap);
      wrap.animate([
        { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w}) rotate(${a.tilt - b.tilt}deg)` },
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' }], { duration: FLY_MS, easing: OUT });
      b.el.style.visibility = 'hidden'; real.push(b.el);
      const old = copy.querySelector(`[data-move="${key}"]`);
      if(old) old.style.visibility = 'hidden';
    });
    if(!real.length) return () => {};
    document.body.appendChild(layer);
    // a card being dealt is still turning over when it lands, so wait for that
    const land = () => { clearTimeout(timer); real.forEach(el => { el.style.visibility = ''; }); layer.remove(); };
    const timer = setTimeout(land, layer.querySelector('.deal') ? 780 : FLY_MS);
    return land;
  }
  componentWillUnmount(){ this.cleanup(); }
  render(){ return <div className="stage" ref={this.ref}><React.Fragment key={this.props.id}>{this.props.children}</React.Fragment></div>; }
}

/* Keeps a copy on screen just long enough to animate away. */
class Leave extends React.Component {
  constructor(p){ super(p); this.ref = React.createRef(); }
  getSnapshotBeforeUpdate(prev){
    const node = this.ref.current.firstElementChild;
    return prev.id && prev.id !== this.props.id && node && !calm() ? freeze(node) : null;
  }
  componentDidUpdate(prev, _, copy){
    if(!copy) return;
    copy.classList.add('closing');
    document.body.appendChild(copy);
    restoreScroll(copy);
    setTimeout(() => copy.remove(), 200);
  }
  render(){ return <div ref={this.ref} style={{ display:'contents' }}>{this.props.children}</div>; }
}

/* Taps on flat, full-width controls can't shrink them without opening a gap,
   so a disc spreads from the finger instead. */
document.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('.act, .tool-btn, .option, button.band');
  if(!el || el.disabled || calm() || !el.animate) return;
  const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const disc = document.createElement('span');
  disc.className = 'tap';
  disc.style.cssText = `left:${x - size/2}px;top:${y - size/2}px;width:${size}px;height:${size}px`;
  el.appendChild(disc);
  disc.animate([{ transform:'scale(.1)', opacity:.28 }, { opacity:.28, offset:.6 }, { transform:'scale(1)', opacity:0 }],
    { duration: 420, easing: OUT }).onfinish = () => disc.remove();
}, { passive:true });
document.addEventListener('touchstart', () => {}, { passive:true });   // iOS only applies :active if something listens

let launched = false;    // the title art grows in once, when the app opens

function Status({ id, done }){
  const [stamp] = useState(() => done && takeFresh(id));
  return done ? <span className={'pill done' + (stamp ? ' stamp' : '')}><Tick />Written</span>
    : <span className="pill">Write</span>;
}

/* Natural Selection, acted out: the row starts in its old order, then the
   left-most card lifts over to the far right and the others close up. */
function NewOrder({ cards }){
  const row = useRef(null);
  useEffect(() => {
    if(calm() || !window.IntersectionObserver) return;
    const cells = [...row.current.children], x = cells.map(c => c.offsetLeft);
    const t = { duration: 700, delay: 350, easing:'cubic-bezier(.45,.05,.2,1)', fill:'backwards' };
    const moves = cells.map((cell, i) => {
      const el = cell.firstElementChild, dx = x[(i + 1) % 3] - x[i];
      if(i < 2) return el.animate([{ transform:`translateX(${dx}px)` }, { transform:'none' }], t);
      el.style.zIndex = 1;
      return el.animate([{ transform:`translate(${dx}px, 0)` },
        { transform:`translate(${dx/2}px, -34px) scale(1.08)` }, { transform:'translate(0, 0)' }], t);
    });
    moves.forEach(m => m.pause());
    const io = new IntersectionObserver(([e]) => { if(e.isIntersecting){ io.disconnect(); moves.forEach(m => m.play()); } }, { threshold:.5, rootMargin:'0px 0px -76px' });   // the action bar covers the bottom 76px
    io.observe(row.current);
    return () => { io.disconnect(); moves.forEach(m => m.cancel()); };
  }, []);
  return (
    <div className="order" ref={row}>{cards.map((c, i) =>
      <div key={i}>
        <div className="seat"><Card card={c} tilt={i === 2 ? 7 : 0} move={'c' + i} /></div>
        <div className="slot-label">{ROLES[i].title}</div>
      </div>)}</div>
  );
}

/* ============================================================
   PRESENTATIONAL COMPONENTS
   ============================================================ */
/* Color follows role everywhere: the writing screen for a card and that
   card's band in the finished journal always match. */
const ROLE_BAND = {
  desc:    { bg:ART.K.yellow, ink:ART.K.navy,  title:ART.K.navy,   plant:ART.K.sand },
  feature: { bg:ART.K.pink,   ink:ART.K.navy,  title:ART.K.navy,   plant:ART.K.leaf },
  habits:  { bg:ART.K.green,  ink:ART.K.white, title:ART.K.yellow, plant:ART.K.leaf },
};
const theme = (bg, ink = ART.K.white, title = ART.K.yellow) => ({ '--bg':bg, '--ink':ink, '--title':title });
const THEMES = {
  title:       theme(ART.K.blue),
  biomeDraw:   theme(ART.K.pink, ART.K.navy, ART.K.navy),
  creatureRow: theme(ART.K.green),
  creatureName:theme(ART.K.blue),
  sceneFrame:  theme(ART.K.sky, ART.K.navy, ART.K.navy),
  sceneEntry:  theme(ART.K.sky, ART.K.navy, ART.K.navy),
  rotate:      theme(ART.K.plum),
  finalIntro:  theme(ART.K.indigo),
  sketch:      theme(ART.K.yellow, ART.K.navy, ART.K.navy),
  archive:     theme(ART.K.blue),
};
function biomeStyle(cards){
  const t = ART.biomeTheme(cards[0].rank, cards[1].suit);
  return theme(t.bg, t.ink, t.title);
}
/* Which of the above a screen wears. App also uses it to color the page
   behind the app and the browser's own bar. */
function screenTheme(screen, round, creature, roleKey, rec){
  if(screen === 'biomeReveal' || screen === 'biomeEntry' || screen === 'biomeName') return biomeStyle(round.biome.cards);
  if(screen === 'creatureEntry'){ const b = ROLE_BAND[roleKey]; return theme(b.bg, b.ink, b.title); }
  if(screen === 'creatureSketch' || screen === 'finalSketch') return THEMES.sketch;
  if(screen === 'record' && rec) return biomeStyle(rec.rounds[0].biome.cards);
  return THEMES[screen] || THEMES.archive;
}

/* `live` art moves, but only while it's on screen. */
function Art({ html, vb = '-50 -50 100 100', live, className, ...rest }){
  const ref = useRef(null);
  useEffect(() => {
    if(!live || calm() || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(([e]) => ref.current && ref.current.classList.toggle('live', e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <svg ref={ref} aria-hidden="true" viewBox={vb} className={className} {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}
/* Headings have a fixed slot, so type shrinks until the longest word fits on
   one line, and a bit further for long names. Sizes are for a 390px screen and
   scale with it. */
const measureCtx = document.createElement('canvas').getContext('2d');
function fit(text, max){
  const s = String(text || '');
  measureCtx.font = `100px ${DISPLAY}`;
  const widest = Math.max(1, ...s.split(/\s+/).map(w => measureCtx.measureText(w).width));
  let size = Math.min(max, 340 * 100 / widest);
  if(s.length > 14) size = Math.min(size, max * .66);
  return { fontSize: `min(${(size / 3.9).toFixed(2)}vw, ${Math.floor(size * 1.23)}px)` };
}
/* The first sentence of a habits prompt names the trait; it's set large and
   the rest follows in body type. The wording is untouched either way. */
function splitPrompt(roleKey, text){
  const i = text.indexOf('. ');
  return roleKey === 'habits' && i > 0 ? [text.slice(0, i + 1), text.slice(i + 2)] : [text];
}

/* `move` names a card so it can travel between screens (see Stage). Keyed by
   its face, so a redraw is a new card and gets dealt as one. */
function Card(props){ return <CardFace key={props.card ? cardId(props.card) : 'back'} {...props} />; }
function CardFace({ card, variant = '', tilt = 0, move, delay = 0 }){
  const [deal] = useState(() => !!card && takeFresh(cardId(card)));
  const style = { '--tilt': tilt + 'deg', '--d': delay + 'ms' };
  if(!card) return <div className={'card back ' + variant} style={style} data-move={move}><Art html={ART.cardBack} vb="-61 -86.6 122 173.2" /></div>;
  return (
    <div className={'card ' + variant + (isRed(card) ? ' red' : '') + (deal ? ' deal' : '')} style={style} data-move={move}
      role="img" aria-label={`${card.rank} of ${card.suit}`}>
      <span className="rk">{card.rank}</span>
      <Art className="st" html={`<path d="${ART.SUIT[card.suit]}" fill="currentColor"/>`} />
      {deal && <span className="flip-back"><Art html={ART.cardBack} vb="-61 -86.6 122 173.2" /></span>}
    </div>
  );
}

const Icon = ({ d, size = 26, sw }) =>
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 26 26">
    <path d={d} fill={sw ? 'none' : 'currentColor'} stroke={sw ? 'currentColor' : 'none'} strokeWidth={sw} />
  </svg>;
const ICON = {
  home:'M13 2L25 13H22V24H16V16H10V24H4V13H1Z',
  back:'M12 3L2 13L12 23V17H24V9H12Z',
  tick:'M3.500 13.500L10 20L22.500 6.500',
  close:'M5 5L21 21M21 5L5 21',
  pen:'M18 2L24 8L9 23L2 24L3 17Z',
  eraser:'M15 3L24 12L14 22H7L2 17Z',
  undo:'M10 2L2 10L10 18V13C17 12 20 15 20 23H24C25 13 20 7 10 7Z',
};
const Tick = ({ size = 15, color = ART.K.yellow }) => <span style={{ color }}><Icon d={ICON.tick} size={size} sw={5.5} /></span>;

/* Home or Back on the left, where you are in the middle, rules on the right. */
function TopBar({ onHome, onBack, mid, onHelp, right }){
  return (
    <div className="topbar">
      {onBack ? <button className="iconbtn" aria-label="Go back" onClick={onBack}><Icon d={ICON.back} /></button>
        : onHome ? <button className="iconbtn" aria-label="Home" onClick={onHome}><Icon d={ICON.home} /></button>
        : <span className="iconbtn" aria-hidden="true" />}
      <div>{mid}</div>
      {right || (onHelp ? <button className="iconbtn" aria-label="Rules" onClick={onHelp}>?</button>
        : <span className="iconbtn" aria-hidden="true" />)}
    </div>
  );
}
function Plants({ a, b, still }){
  return <div className="art"><Art live={!still} className="plants" vb="0 0 390 420" html={ART.plants(a, b)} /></div>;
}
function BiomeTiles({ cards, onNavy }){
  const prompts = biomePrompts(cards);
  return (
    <div className="tiles">
      {ART.biomeTiles(cards).map((t, i) =>
        <div key={i} className="tile"><i style={{ background: onNavy && i === 3 ? ART.K.blue : t.bg }}><Art html={t.art} /></i><span>{prompts[i].text}</span></div>)}
    </div>
  );
}
/* One card's prompts. The first is the headline; anything after is body. */
function Prompts({ roleKey, card }){
  return creaturePrompts(roleKey, card).map((p, i) => {
    const [head, rest] = splitPrompt(roleKey, p.text);
    return (
      <div key={i}>
        <div className="label">{p.label}</div>
        {i === 0 ? <><h2>{head}</h2>{rest && <div className="rest">{rest}</div>}</>
          : <div className="rest" style={{marginTop:'2px'}}>{p.text}</div>}
      </div>
    );
  });
}

/* The rulebook text is one plain string; this only decides how each line is
   set. All-caps lines are headings, "A. …" lines are table rows. */
function RulesText(){
  return ABOUT_TEXT.split('\n').map((ln, i) => {
    if(!ln.trim()) return null;
    if(i === 0) return null;                                  // the overlay already has its title
    if(ln === ln.toUpperCase() && /[A-Z]{3}/.test(ln)) return <h2 key={i}>{ln[0] + ln.slice(1).toLowerCase()}</h2>;
    const row = ln.match(/^(10|[2-9AJQK])\. (.*)$/);
    if(row) return <div key={i} className="rank"><b>{row[1]}</b><span>{row[2]}</span></div>;
    const suit = ln.match(/^(Hearts|Diamonds|Clubs|Spades) - (.*)$/);
    if(suit){
      const k = suit[1].toLowerCase();
      return <div key={i} className="rank"><b>
        <svg role="img" aria-label={suit[1]} viewBox="-50 -50 100 100"><path d={ART.SUIT[k]} fill={SUITS[k].red ? ART.K.red : ART.K.navy} /></svg>
      </b><span>{suit[2]}</span></div>;
    }
    if(/^(Rank|Suit|Red suit|Black suit) — /.test(ln)) return <h3 key={i}>{ln}</h3>;
    return <p key={i}>{ln}</p>;
  });
}

/* ============================================================
   APP
   ============================================================ */
function App(){
  const [screen, setScreen] = useState('title');
  const [overlay, setOverlay] = useState(null);   // 'help' | 'home' | 'burn' | 'goback' | 'newcard' | 'restart'
  const [archive, setArchive] = useState(loadArchive);
  const [session, setSession] = useState(null);
  const [saved, setSaved] = useState(loadSavedSession);

  const [roleKey, setRoleKey] = useState(null);   // creature role being written
  const [draft, setDraft] = useState('');
  const [sceneTarget, setSceneTarget] = useState('creature'); // 'creature' | 'final'
  const [viewId, setViewId] = useState(null);
  const [toast, setToast] = useState(null);
  const [sharing, setSharing] = useState(false);
  const restoreInputRef = useRef(null);

  // Mirror every session change to storage so a backgrounded tab can resume.
  // Only writes: clearing the saved expedition is always explicit (publish,
  // burn, start-over), so navigating home leaves it intact to resume later.
  useEffect(() => { if(session){ persistSession(session); setSaved(session); } }, [session]);

  const round = session ? session.rounds[session.rounds.length - 1] : null;
  const creature = round ? round.creatures[round.creatureIndex] : null;

  /* State is plain JSON, so a clone-then-mutate edit keeps call sites readable
     without hand-threading spreads through four levels of nesting. */
  function edit(fn){
    setSession(s => {
      if(!s) return s;
      const n = JSON.parse(JSON.stringify(s));
      fn(n, n.rounds[n.rounds.length - 1]);
      return n;
    });
  }

  /* ---------- navigation ---------- */
  function goTitle(){
    setSession(null); setRoleKey(null); setDraft(''); setOverlay(null);
    setScreen('title');
  }
  function startNew(){
    setSession({
      id: 'e' + Date.now() + Math.floor(Math.random()*1000),
      createdAt: Date.now(),
      deck: shuffle(buildDeck()),
      rounds: [], sketch: null,
    });
    setScreen('biomeDraw');
  }
  function resume(){
    setSession(saved);
    setScreen(saved && saved.rounds.length ? 'creatureRow' : 'biomeDraw');
  }

  function drawBiome(){
    edit(s => {
      const [cards, deck] = drawCards(s.deck, 2);
      const [base, deck2] = drawCards(deck, 3);
      s.deck = deck2;
      s.rounds.push(newRound({ cards, body:'', name:'' }, base));
    });
    setScreen('biomeReveal');
  }

  function redrawBiomeCard(i){
    edit((s, r) => {
      const [cards, deck] = drawCards(s.deck, 1);
      s.deck = deck;
      r.biome.cards[i] = cards[0];
    });
  }

  /* Replace one creature card. Row position p in creature i maps back to
     base index (i + p) % 3, so the rotation keeps working afterwards. */
  function redrawCreatureCard(p){
    edit((s, r) => {
      const [cards, deck] = drawCards(s.deck, 1);
      s.deck = deck;
      const cr = r.creatures[r.creatureIndex];
      r.base[(r.creatureIndex + p) % 3] = cards[0];
      cr.cards[p] = cards[0];
      cr.entries[ROLES[p].key] = '';
      cr.done[ROLES[p].key] = false;
    });
    setDraft('');
  }

  function openRole(key){
    setRoleKey(key);
    setDraft(creature ? creature.entries[key] : '');
    setScreen('creatureEntry');
  }
  function saveRole(){
    markFresh('role:' + roleKey);
    edit((s, r) => {
      const cr = r.creatures[r.creatureIndex];
      cr.entries[roleKey] = draft;
      cr.done[roleKey] = true;
    });
    setRoleKey(null); setDraft('');
    setScreen('creatureRow');
  }

  function openScene(target){
    setSceneTarget(target);
    setScreen('sceneFrame');
  }
  function setFrame(frame){
    edit((s, r) => {
      const t = sceneTarget === 'final' ? r.finalScene : r.creatures[r.creatureIndex].scene;
      t.frame = frame;
    });
  }
  function drawScenePrompt(){
    edit((s, r) => {
      const [cards, deck] = drawCards(s.deck, 1);
      s.deck = deck;
      const t = sceneTarget === 'final' ? r.finalScene : r.creatures[r.creatureIndex].scene;
      t.promptCard = cards[0];
      t.usePrompt = true;            // a card you just drew starts taken
    });
  }
  function toggleScenePrompt(){
    edit((s, r) => {
      const t = sceneTarget === 'final' ? r.finalScene : r.creatures[r.creatureIndex].scene;
      t.usePrompt = !t.usePrompt;
    });
  }
  // Every scene is followed by its drawing step; the drawing step decides
  // where play goes next.
  function saveScene(){
    const target = sceneTarget;
    edit((s, r) => {
      const t = target === 'final' ? r.finalScene : r.creatures[r.creatureIndex].scene;
      t.body = draft;
      // a drawn-but-left prompt isn't part of the scene, so it isn't recorded
      if(!t.usePrompt) t.promptCard = null;
    });
    setDraft('');
    setScreen(target === 'final' ? 'finalSketch' : 'creatureSketch');
  }
  function advanceCreature(){
    edit((s, r) => {
      r.creatureIndex += 1;
      if(!r.creatures[r.creatureIndex]) r.creatures[r.creatureIndex] = newCreature(r.base, r.creatureIndex);
    });
    setScreen('creatureRow');
  }

  /* ---------- drawings ---------- */
  // dataURL is null when skipped. After the third creature there's no
  // rotation left — the row has come full circle — so play moves on.
  function finishCreatureSketch(dataURL){
    const last = round.creatureIndex >= 2;
    if(dataURL) edit((s, r) => { r.creatures[r.creatureIndex].sketch = dataURL; });
    setScreen(last ? 'finalIntro' : 'rotate');
  }
  // The coexistence drawing is the last act; publishing straight from here
  // keeps the sketch out of the stale-session race that an edit() would lose.
  function finishFinalSketch(dataURL){ publish(dataURL); }

  function publish(finalSketch){
    const rounds = JSON.parse(JSON.stringify(session.rounds));
    if(finalSketch) rounds[rounds.length - 1].finalScene.sketch = finalSketch;
    const rec = {
      id: session.id,
      name: (session.rounds[0].biome.name || 'Unnamed biome').trim(),
      createdAt: session.createdAt,
      rounds,
    };
    const next = [rec, ...archive];
    setArchive(next);
    const stored = saveArchive(next);
    persistSession(null); setSaved(null);
    setSession(null); setRoleKey(null); setDraft('');
    setToast(stored ? null : "Out of storage — this journal won't survive a reload. Burn an older one, then share this from its page.");
    setScreen('archive');
  }

  function burnRecord(id){
    const next = archive.filter(r => r.id !== id);
    setArchive(next); saveArchive(next);
    setOverlay(null); setViewId(null);
    setScreen('archive');
  }

  /* ---------- share / save / restore ---------- */
  async function shareRecord(rec){
    if(sharing) return;
    setSharing(true);
    try{
      const canvas = await renderExport(rec);
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      const slug = (rec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'biome';
      const file = new File([blob], slug + '-field-journal.png', { type:'image/png' });
      if(navigator.canShare && navigator.canShare({ files:[file] })){
        try{ await navigator.share({ files:[file] }); }
        catch(err){ if(!err || err.name !== 'AbortError') downloadBlob(blob, file.name); }
      } else {
        downloadBlob(blob, file.name);
      }
    }catch(e){ /* export failed; the journal is untouched */ }
    finally{ setSharing(false); }
  }
  function exportArchive(){
    const payload = {
      format: ARCHIVE_FORMAT, version: ARCHIVE_VERSION,
      exportedAt: new Date().toISOString(),
      recordCount: archive.length, records: archive,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
    const d = new Date(), p2 = n => String(n).padStart(2, '0');
    downloadBlob(blob, `exquisite-biome-archive-${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}.json`);
  }
  function requestRestore(){ if(restoreInputRef.current) restoreInputRef.current.click(); }
  // Merge by id: restoring twice is harmless and never removes local records.
  function onRestoreFile(ev){
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if(!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      let records = null;
      try{
        const data = JSON.parse(reader.result);
        if(data && data.format === ARCHIVE_FORMAT && Array.isArray(data.records)) records = data.records;
        else if(Array.isArray(data)) records = data;
      }catch(e){}
      if(!records){ setToast("This doesn't look like an archive file."); return; }
      const valid = records.filter(r => r && r.id && Array.isArray(r.rounds));
      const have = new Set(archive.map(r => r.id));
      const fresh = valid.filter(r => !have.has(r.id));
      if(fresh.length === 0){ setToast('Nothing new to restore.'); return; }
      const next = [...fresh, ...archive].sort((a, b) => (b.createdAt||0) - (a.createdAt||0));
      setArchive(next); saveArchive(next);
      setToast(`${fresh.length} ${fresh.length===1 ? 'expedition' : 'expeditions'} restored.`);
    };
    reader.readAsText(f);
  }

  /* ---------- chrome ---------- */
  function onHome(){
    if(screen === 'archive' || screen === 'record'){ goTitle(); }
    else { setOverlay('home'); }
  }
  const help = () => setOverlay('help');

  /* ============================================================
     SCREENS
     ============================================================ */
  const look = screenTheme(screen, round, creature, roleKey, archive.find(r => r.id === viewId));
  useEffect(() => {
    document.documentElement.style.setProperty('--bg', look['--bg']);
    const meta = document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content', look['--bg']);
  }, [look['--bg']]);
  useEffect(() => { if(screen !== 'title') launched = true; }, [screen]);

  const submitOnEnter = (ok, fn) => e => { if(e.key === 'Enter' && ok){ e.preventDefault(); fn(); } };

  function Title(){
    return (
      <div className="screen" style={look}>
        <div className="title-head"><h1>Exquisite<br/>Biome</h1></div>
        <div className="title-stage"><Art live className={launched ? undefined : "intro"} vb="0 262 390 428" preserveAspectRatio="xMidYMax meet" html={ART.title} /></div>
        <div className="title-panel">
          <p>A game of speculative biology<br/>By Caro Asercion</p>
          {saved && <button className="btn yellow block" style={{minHeight:'64px', fontSize:'36px'}} onClick={resume}>Resume expedition</button>}
          <div className="btn-row">
            {saved
              ? <button className="btn white main" style={{fontSize:'30px'}} onClick={() => setOverlay('restart')}>Start over</button>
              : <button className="btn yellow main" onClick={startNew}>Begin</button>}
            <button className="btn pink" onClick={() => { setToast(null); setScreen('archive'); }}>Archive</button>
            <button className="btn white q" aria-label="Rules" onClick={help}>?</button>
          </div>
        </div>
      </div>
    );
  }

  function BiomeDraw(){
    return (
      <div className="screen" style={look}>
        <Plants a={ART.K.leaf} b={ART.K.rose} />
        <TopBar onHome={onHome} onHelp={help} />
        <div className="pad stack" style={{paddingTop:'10px'}}>
          <h1 style={fit('Land', 78)}>The Lay of the Land</h1>
          <p className="lede">Draw two cards. These are your biome cards, which you will use to frame the
            environment in which your creatures dwell.</p>
        </div>
        <div className="hand" style={{justifyContent:'center', margin:'clamp(20px, 5vh, 44px) 0 40px'}}>
          <Card variant="lg" tilt={-6} move="b0" /><Card variant="lg" tilt={5} move="b1" />
        </div>
        <div className="actions"><button className="act" onClick={drawBiome}>Draw two cards</button></div>
      </div>
    );
  }

  function BiomeReveal(){
    const cards = round.biome.cards;
    const [env, ...facts] = biomePrompts(cards).map(p => p.text);
    return (
      <div className="screen" style={look}>
        <TopBar onHome={onHome} mid="Your biome" onHelp={help} />
        <div className="pad" style={{paddingTop:'10px'}}>
          <h1 key={env} className="swap-in" style={fit(env, 112)}>{env}</h1>
          <div className="facts" style={{marginTop:'14px'}}>
            <div className="lines">{facts.map(f => <div key={f} className="swap-in">{f}</div>)}</div>
            <div className="hand">
              {cards.map((c, i) =>
                <button key={i} className="draw-slot" aria-label={`Redraw the ${c.rank} of ${c.suit}`} onClick={() => redrawBiomeCard(i)}>
                  <Card card={c} variant="sm" tilt={i ? 4 : -4} move={'b' + i} delay={i * 70} /><span>Redraw</span>
                </button>)}
            </div>
          </div>
        </div>
        <div className="scene"><Art live key={cards.map(cardId).join()} className="rise" vb="0 0 390 420" html={ART.scene(cards[0].rank, cards[1].suit)} /></div>
        <div className="actions">
          <button className="act" onClick={() => { setDraft(round.biome.body); setScreen('biomeEntry'); }}>Describe the biome</button>
        </div>
      </div>
    );
  }

  function BiomeEntry(){
    const cards = round.biome.cards;
    const env = biomePrompts(cards)[0].text;
    return (
      <div className="screen" style={look}>
        <TopBar mid="Your biome" onBack={() => {
          if(draft !== round.biome.body) setOverlay('goback');
          else setScreen('biomeReveal');
        }} />
        <div className="pad stack" style={{paddingTop:'10px'}}>
          <h1 style={fit(env, 76)}>{env}</h1>
          <BiomeTiles cards={cards} />
          <p className="meta">Some of these prompts may overlap, contradict each other, or raise
            further questions. What does the dry season look like in this wetland? What is a
            &ldquo;high-altitude shoreline&rdquo;? If you don&rsquo;t have an answer, make something up.</p>
        </div>
        <textarea className="field" aria-label="Describe this environment" placeholder="Describe this environment..."
          value={draft} onChange={e => setDraft(e.target.value)} />
        <div className="actions">
          <button className="act" onClick={() => {
            const v = draft;
            edit((s, r) => { r.biome.body = v; });
            setDraft(round.biome.name || '');
            setScreen('biomeName');
          }}>Save</button>
        </div>
      </div>
    );
  }

  function BiomeName(){
    const valid = draft.trim().length > 0, cards = round.biome.cards;
    const go = () => {
      const v = draft.trim();
      edit((s, r) => { r.biome.name = v; });
      // the creature cards were drawn with the biome; this is where they're dealt
      creature.cards.forEach(c => markFresh(cardId(c)));
      setDraft('');
      setScreen('creatureRow');
    };
    return (
      <div className="screen" style={look}>
        <TopBar onBack={() => { setDraft(round.biome.body); setScreen('biomeEntry'); }} onHelp={help} />
        <div className="pad stack" style={{paddingTop:'10px', paddingBottom:'24px'}}>
          <h1>Give this biome a name.</h1>
          <p className="meta">Used to file this expedition in the archive.</p>
          <input className="name-field" aria-label="Name" maxLength={NAME_LIMIT} value={draft} placeholder="Name"
            autoCapitalize="words" autoComplete="off" enterKeyHint="done"
            onChange={e => setDraft(e.target.value)} onKeyDown={submitOnEnter(valid, go)} />
          <button className="btn block" disabled={!valid} onClick={go}>Continue</button>
        </div>
        <div className="scene"><Art live vb="0 0 390 420" html={ART.scene(cards[0].rank, cards[1].suit)} /></div>
      </div>
    );
  }

  function CreatureRow(){
    const allDone = ROLES.every(r => creature.done[r.key]);
    const started = ROLES.some(r => creature.done[r.key]);
    const place = round.biome.name || biomePrompts(round.biome.cards)[0].text;
    return (
      <div className="screen" style={look}>
        <div className="art"><Art className="plants" vb="0 0 390 420"
          html={ART.place('translate(370 410) rotate(-18)', ART.frond(330,5,30,ART.K.moss,-.2)) + ART.place('translate(10 470) rotate(12)', ART.frond(300,5,30,ART.K.moss,.2))} /></div>
        <TopBar onHome={onHome} mid={`Creature ${round.creatureIndex + 1} of 3`} onHelp={help} />
        <div className="pad" style={{paddingTop:'10px'}}>
          <h1 style={{...fit(place, 66), marginBottom:'14px'}}>{place}</h1>
          <BiomeTiles cards={round.biome.cards} />
        </div>
        <div className="row3" style={{marginTop:'48px'}}>
          {ROLES.map((role, i) =>
            <button key={role.key} className="slot" onClick={() => openRole(role.key)}>
              <Card card={creature.cards[i]} tilt={[-5, 2, 6][i]} move={'c' + i} delay={160 + i * 110} />
              <span className="slot-label">{role.title}</span>
              <Status key={role.key + creature.done[role.key]} id={'role:' + role.key} done={creature.done[role.key]} />
            </button>
          )}
        </div>
        {!started &&
          <p className="meta pad" style={{marginTop:'26px'}}>Each card has one or more prompts that correspond to its suit or rank.
            Respond to them in whichever order you please.</p>}
        <div className="grow" />
        <div className="actions">
          <button className={'act' + (allDone ? '' : ' wait')} disabled={!allDone} onClick={() => {
            setDraft(creature.name || ''); setScreen('creatureName');
          }}>{allDone ? 'Name this species' : 'Answer all three cards to continue'}</button>
        </div>
      </div>
    );
  }

  function CreatureEntry(){
    const p = ROLES.findIndex(r => r.key === roleKey);
    const role = ROLES[p];
    const card = creature.cards[p];
    return (
      <div className="screen" style={look}>
        <div className="art"><Art key={cardId(card)} className="entry-art" vb="0 0 390 300"
          html={ART.place('translate(360 290) rotate(-10)', ART.frond(230,5,22,ROLE_BAND[roleKey].plant,-.2))
            + ART.part('pop', ART.place('translate(264 168) scale(1.95) rotate(4)', ART.promptArt(roleKey, card.rank, isRed(card))))} /></div>
        <TopBar mid={`Card ${p + 1} of 3`} onBack={() => {
          if(draft !== creature.entries[roleKey]) setOverlay('goback');
          else { setRoleKey(null); setScreen('creatureRow'); }
        }} />
        <div className="entry-card"><Card card={card} variant="lg" tilt={-5} move={'c' + p} /></div>
        <div key={cardId(card)} className="pad prompts swap-in">
          <span className="sr">{role.title}</span>
          <Prompts roleKey={roleKey} card={card} />
        </div>
        <textarea className="field" aria-label="Respond to the prompts" placeholder="Respond to the prompts..."
          value={draft} onChange={e => setDraft(e.target.value)} />
        <div className="actions">
          <button className="act minor" onClick={() => draft.trim() ? setOverlay('newcard') : redrawCreatureCard(p)}>New card</button>
          <button className="act" onClick={saveRole}>Save</button>
        </div>
      </div>
    );
  }

  function CreatureName(){
    const valid = draft.trim().length > 0;
    const go = () => {
      const v = draft.trim();
      edit((s, r) => { r.creatures[r.creatureIndex].name = v; });
      setDraft('');
      openScene('creature');
    };
    return (
      <div className="screen" style={look}>
        <TopBar mid={`Creature ${round.creatureIndex + 1} of 3`} onHelp={help}
          onBack={() => { setDraft(''); setScreen('creatureRow'); }} />
        <div className="pad stack" style={{paddingTop:'10px', paddingBottom:'20px'}}>
          <h1>Give this species a name.</h1>
          <div className="hand" style={{margin:'6px 0 8px'}}>
            {creature.cards.map((c, i) => <Card key={i} card={c} variant="md" tilt={[-4, 2, 5][i]} move={'c' + i} />)}
          </div>
          <input className="name-field" aria-label="Name" maxLength={NAME_LIMIT} value={draft} placeholder="Name"
            autoCapitalize="words" autoComplete="off" enterKeyHint="done"
            onChange={e => setDraft(e.target.value)} onKeyDown={submitOnEnter(valid, go)} />
          <button className="btn yellow block" disabled={!valid} onClick={go}>Continue</button>
        </div>
        <div className="scene" style={{flexBasis:'min(78vw, 370px)'}}><Art live vb="0 0 390 330" html={ART.hero(creature.cards[0], isRed(creature.cards[0]))} /></div>
      </div>
    );
  }

  function FinalIntro(){
    const named = round.creatures.filter(c => c.name);
    const tint = [[ART.K.yellow, 'desc'], [ART.K.pink, 'feature'], [ART.K.green, 'habits']];
    return (
      <div className="screen" style={look}>
        <TopBar onHome={onHome} onHelp={help} />
        <div className="pad stack" style={{paddingTop:'10px', paddingBottom:'28px'}}>
          <h1 style={fit('Creature', 92)}>Creature Comforts</h1>
          <p className="lede">Frame one final scene of these creatures coexisting alongside each other. This is your
            chance to really play with the ways these creatures interact.</p>
        </div>
        {named.map((c, i) =>
          <div key={i} className="band" style={{'--b':tint[i % 3][0], '--i':i % 3 === 2 ? ART.K.white : ART.K.navy, alignItems:'center', flex:'1 0 auto'}}>
            <Art style={{width:'78px', height:'78px', flex:'0 0 auto'}} html={ART.promptArt('desc', c.cards[0].rank, false, tint[i % 3][1])} />
            <h2 className="txt">{c.name}</h2>
          </div>)}
        <div className="actions"><button className="act" onClick={() => openScene('final')}>Frame the scene</button></div>
      </div>
    );
  }

  function SceneFrame(){
    const isFinal = sceneTarget === 'final';
    const target = isFinal ? round.finalScene : creature.scene;
    return (
      <div className="screen" style={look}>
        <TopBar mid={isFinal ? 'The final scene' : creature.name} onHelp={help}
          onBack={() => setScreen(isFinal ? 'finalIntro' : 'creatureRow')} />
        <div className="pad stack" style={{paddingTop:'10px', paddingBottom:'24px'}}>
          <h1 style={fit('Comforts', 76)}>{isFinal ? 'Creature Comforts' : 'Nature in Motion'}</h1>
          {!isFinal &&
            <p>Now you will play out a brief scene, highlighting this creature&rsquo;s features and
              traits in more detail.</p>}
          <p>Establish the frame for this scene. What is the lens through which you&rsquo;re watching
            this creature&rsquo;s life?</p>
          <div className="options">
            {FRAMES.map((f, i) => {
              const on = target.frame === f;
              return (
                <button key={i} className={'option' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setFrame(f)}>
                  <span className="pic"><Art html={ART.FRAME_ART[i]} /></span>
                  <span className="what">{f}</span>
                  <span className="tick">{on && <Tick size={24} />}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="panel" style={{background:ART.K.pink, flex:'1 0 auto'}}>
          <h3>Scene prompt (optional)</h3>
          {target.promptCard
            ? <>
                <button className={'option' + (target.usePrompt ? ' on' : '')} aria-pressed={target.usePrompt} onClick={toggleScenePrompt}>
                  <Card card={target.promptCard} variant="sm" move="s" />
                  <span className="what" style={{fontSize:'21px'}}>{SCENE_RANK[target.promptCard.rank]}</span>
                  <span className="tick">{target.usePrompt && <Tick size={24} />}</span>
                </button>
                <button className="btn small" onClick={drawScenePrompt}>Draw a different card</button>
              </>
            : <>
                <p>If you need a scene prompt, draw one additional card and use the
                  rank as extra inspiration. (Don&rsquo;t worry about the suit.)</p>
                <button className="btn small" onClick={drawScenePrompt}>Draw a scene prompt</button>
              </>}
        </div>
        <div className="actions">
          <button className={'act' + (target.frame ? '' : ' wait')} style={target.frame ? undefined : {background:ART.K.blue}} disabled={!target.frame} onClick={() => {
            setDraft(target.body); setScreen('sceneEntry');
          }}>{target.frame ? 'Write the scene' : 'Choose a frame to continue'}</button>
        </div>
      </div>
    );
  }

  function SceneEntry(){
    const isFinal = sceneTarget === 'final';
    const target = isFinal ? round.finalScene : creature.scene;
    const title = isFinal ? 'All three species' : creature.name;
    return (
      <div className="screen" style={look}>
        <TopBar mid={isFinal ? 'Creature Comforts' : 'Nature in Motion'} onBack={() => {
          if(draft !== target.body) setOverlay('goback');
          else setScreen('sceneFrame');
        }} />
        <div className="pad stack" style={{paddingTop:'10px'}}>
          <h1 style={fit(title, 76)}>{title}</h1>
          <div className="facts" style={{justifyContent:'flex-start', alignItems:'center'}}>
            <Art style={{width:'58px', height:'58px', flex:'0 0 auto'}} html={ART.FRAME_ART[Math.max(0, FRAMES.indexOf(target.frame))]} />
            <p style={{fontWeight:600, lineHeight:1.25}}>{target.frame}</p>
          </div>
          {target.promptCard && target.usePrompt &&
            <div className="facts" style={{justifyContent:'flex-start', alignItems:'center', gap:'16px'}}>
              <span style={{marginLeft:'4px'}}><Card card={target.promptCard} variant="sm" move="s" /></span>
              <div><div className="label">Scene prompt</div><h3>{SCENE_RANK[target.promptCard.rank]}</h3></div>
            </div>}
        </div>
        <textarea className="field" aria-label="Play out the scene" placeholder="Play out the scene..."
          value={draft} onChange={e => setDraft(e.target.value)} />
        <div className="actions"><button className="act" onClick={saveScene}>Save</button></div>
      </div>
    );
  }

  function Rotate(){
    const before = creature.cards;
    const after = rotate(round.base, round.creatureIndex + 1);
    return (
      <div className="screen" style={look}>
        <TopBar onHome={onHome} onHelp={help} />
        <div className="pad stack" style={{paddingTop:'10px', paddingBottom:'26px'}}>
          <h1 style={fit('Selection', 92)}>Natural Selection</h1>
          <p>Move your left-most creature card to the far right, so that the cards are arranged in a
            new order. These same cards can be used, in their new order, to come up with another
            creature.</p>
        </div>
        <div className="pad" style={{background:ART.K.pink, color:ART.K.navy, paddingTop:'18px', paddingBottom:'24px'}}>
          <h3 style={{marginBottom:'12px'}}>Before</h3>
          <div className="order">{before.map((c, i) => <Card key={i} card={c} tilt={i === 0 ? -7 : 0} />)}</div>
        </div>
        <div className="pad" style={{background:ART.K.yellow, color:ART.K.navy, paddingTop:'18px', paddingBottom:'24px'}}>
          <h3 style={{marginBottom:'12px'}}>After</h3>
          <NewOrder cards={after} />
        </div>
        <p className="pad" style={{paddingTop:'24px', paddingBottom:'28px'}}>As you create this new animal, consider how it coexists with the previous species. Are
          they predator and prey? Do they have a symbiotic relationship? Do they ignore each other,
          or compete for territory?</p>
        <div className="actions"><button className="act" onClick={advanceCreature}>Continue</button></div>
      </div>
    );
  }

  function Archive(){
    return (
      <div className="screen" style={look}>
        {archive.length === 0 && <Plants a={ART.K.leaf} b={ART.K.rose} />}
        <TopBar onHome={onHome} onHelp={help} />
        <div className="pad" style={{paddingTop:'10px', paddingBottom:'20px'}}>
          <h1 style={fit('Archive', 112)}>Archive</h1>
          {archive.length === 0 && <p className="lede" style={{marginTop:'14px'}}>No expeditions yet.</p>}
        </div>
        {archive.map(r => {
          const species = r.rounds.reduce((n, x) => n + x.creatures.filter(c => c.name).length, 0);
          const b = r.rounds[0].biome.cards, t = ART.biomeTheme(b[0].rank, b[1].suit);
          return (
            <button key={r.id} className="band ar-item" style={{'--b':t.bg, '--i':t.ink}}
              onClick={() => { setViewId(r.id); setScreen('record'); }}>
              <span className="thumb"><Art vb="0 0 390 420" html={ART.scene(b[0].rank, b[1].suit)} /></span>
              <span className="txt"><h3 style={{color:t.title}}>{r.name}</h3>
                <span className="meta">{fmtDate(r.createdAt)} &middot; {species} species</span></span>
            </button>
          );
        })}
        <input ref={restoreInputRef} type="file" accept=".json,application/json"
          style={{display:'none'}} onChange={onRestoreFile} />
        <Leave id={toast}>{toast &&
          <div key={toast} className="toast" role="status">
            <span>{toast}</span>
            <button className="iconbtn" aria-label="Dismiss" onClick={() => setToast(null)}><Icon d={ICON.close} size={18} sw={4} /></button>
          </div>}</Leave>
        <div className="actions">
          <button className="act minor" style={{flex:1, background:ART.K.pink, color:ART.K.navy}} onClick={requestRestore}>{archive.length ? 'Restore' : 'Restore archive'}</button>
          {archive.length > 0 && <button className="act" style={{fontSize:'28px'}} onClick={exportArchive}>Save archive</button>}
        </div>
      </div>
    );
  }

  function Record(){
    const rec = archive.find(r => r.id === viewId);
    if(!rec) return Archive();
    const scenePart = (sc, title, bg, ink, tc) =>
      <div className="panel" style={{background:bg, color:ink, alignItems:'stretch', gap:'8px'}}>
        <h2 style={{color:tc}}>{title}</h2>
        <div className="label">{sc.frame}</div>
        {sc.promptCard && <div className="label">Scene prompt: {SCENE_RANK[sc.promptCard.rank]}</div>}
        <p className="body-text selectable">{sc.body}</p>
      </div>;
    return (
      <div className="screen" style={look}>
        <TopBar onBack={() => setScreen('archive')}
          right={<button className="share" disabled={sharing} onClick={() => shareRecord(rec)}>Share</button>} />
        {rec.rounds.map((r, ri) => {
          const named = r.creatures.filter(c => c.name), b = r.biome.cards;
          const place = r.biome.name || rec.name;
          return (
            <div key={ri} style={ri ? {...biomeStyle(b), background:'var(--bg)', color:'var(--ink)'} : undefined}>
              <div className="pad" style={{paddingTop:'10px'}}>
                <h1 style={fit(ri ? place : rec.name, 112)}>{ri ? place : rec.name}</h1>
                <p className="lede" style={{marginTop:'10px', fontWeight:600}}>{fmtDate(rec.createdAt)}</p>
              </div>
              <div className="scene" style={{aspectRatio: ART.biomeTheme(b[0].rank, b[1].suit).night ? '390/420' : '390/360'}}><Art live className="rise" vb="0 0 390 420" html={ART.scene(b[0].rank, b[1].suit)} /></div>
              <div className="panel" style={{background:ART.K.navy, color:ART.K.white, alignItems:'stretch', gap:'16px'}}>
                <BiomeTiles cards={b} onNavy />
                {r.biome.body && <p className="body-text selectable">{r.biome.body}</p>}
              </div>

              {named.map((cr, ci) =>
                <div key={ci}>
                  <div className="hero"><Art live vb="0 0 390 330" html={ART.hero(cr.cards[0], isRed(cr.cards[0]))} /></div>
                  <div className="nameband"><h2 style={fit(cr.name, 104)}>{cr.name}</h2><p>Species {ci + 1} of {named.length} from {place}</p></div>
                  {ROLES.map((role, i) =>
                    <div key={role.key} className="band" style={{'--b':ROLE_BAND[role.key].bg, '--i':ROLE_BAND[role.key].ink}}>
                      <Card card={cr.cards[i]} variant="md" tilt={[-4, 3, -3][i]} />
                      <div className="txt">
                        <div className="label">{role.title}</div>
                        {creaturePrompts(role.key, cr.cards[i]).map((p, k) => {
                          const [head, rest] = splitPrompt(role.key, p.text);
                          return k === 0
                            ? <div key={k}><h3>{head}</h3>{rest && <div className="label" style={{marginTop:'5px'}}>{rest}</div>}</div>
                            : <div key={k} className="label">{p.text}</div>;
                        })}
                        <p className="body-text selectable">{cr.entries[role.key]}</p>
                      </div>
                    </div>
                  )}
                  {cr.scene.body && scenePart(cr.scene, 'Nature in Motion', ART.K.sky, ART.K.navy, ART.K.navy)}
                  {cr.sketch && <img className="sketch-img" src={cr.sketch} alt={'Drawing of ' + cr.name} />}
                </div>
              )}

              {r.finalScene.body && scenePart(r.finalScene, 'Creature Comforts', ART.K.indigo, ART.K.white, ART.K.yellow)}
              {r.finalScene.body && r.finalScene.sketch &&
                <img className="sketch-img" src={r.finalScene.sketch} alt="Drawing of the coexistence scene" />}
            </div>
          );
        })}

        {/* Journals saved before drawings moved into the flow carry one loose sketch. */}
        {rec.sketch && <img className="sketch-img" src={rec.sketch} alt="Sketch from this expedition" />}

        <div className="actions" style={{position:'static'}}>
          <button className="act minor" style={{flex:1}} onClick={() => setOverlay('burn')}>Burn journal</button>
          <button className="act" disabled={sharing} onClick={() => shareRecord(rec)}>Share</button>
        </div>
      </div>
    );
  }

  /* ---------- overlays ---------- */
  function Overlay(){
    if(overlay === 'help'){
      return (
        <div className="overlay help" role="dialog" aria-modal="true" aria-label="Rules">
          <div className="help-top">Exquisite Biome
            <button className="iconbtn" aria-label="Close" onClick={() => setOverlay(null)}><Icon d={ICON.close} size={22} sw={4} /></button>
          </div>
          <div className="help-body"><div className="help-in selectable"><RulesText /></div></div>
        </div>
      );
    }
    const box = (text, danger, onYes) => (
      <div className="overlay confirm" role="dialog" aria-modal="true">
        <div className="confirm-box">
          <p>{text}</p>
          <div className="stack">
            <button className="btn white block" onClick={onYes}>{danger}</button>
            <button className="btn block" onClick={() => setOverlay(null)}>Nevermind</button>
          </div>
        </div>
      </div>
    );
    if(overlay === 'home')
      return box('Go home? Your expedition is saved and you can resume it from the title screen.',
        'Go home', () => { setOverlay(null); setSession(null); setScreen('title'); });
    if(overlay === 'restart')
      return box('Start over? Your saved expedition will be lost.',
        'Start over', () => { setOverlay(null); persistSession(null); setSaved(null); startNew(); });
    if(overlay === 'burn')
      return box('Are you sure? This journal will be gone for good.',
        'Yes, burn it', () => burnRecord(viewId));
    if(overlay === 'newcard')
      return box('Draw a different card? What you wrote here will be lost.',
        'Draw a card', () => { setOverlay(null); redrawCreatureCard(ROLES.findIndex(r => r.key === roleKey)); });
    if(overlay === 'goback')
      return box('Leave without saving? This entry will be lost.',
        'Leave', () => {
          setOverlay(null);
          if(screen === 'creatureEntry'){ setRoleKey(null); setScreen('creatureRow'); }
          else if(screen === 'sceneEntry'){ setScreen('sceneFrame'); }
          else { setScreen('biomeReveal'); }
        });
    return null;
  }

  /* ---------- screen switch ----------
     Screens are CALLED, not rendered as <Screen />. They're closures redefined
     on every App render, so as element types they'd be a brand-new component
     each time — React would unmount and remount the subtree on every keystroke,
     stealing focus from the textarea being typed into. Calling them inlines
     their elements into App's own tree, where reconciliation works normally. */
  let body;
  switch(screen){
    case 'biomeDraw':      body = BiomeDraw(); break;
    case 'biomeReveal':    body = BiomeReveal(); break;
    case 'biomeEntry':     body = BiomeEntry(); break;
    case 'biomeName':      body = BiomeName(); break;
    case 'creatureRow':    body = CreatureRow(); break;
    case 'creatureEntry':  body = CreatureEntry(); break;
    case 'creatureName':   body = CreatureName(); break;
    case 'sceneFrame':     body = SceneFrame(); break;
    case 'sceneEntry':     body = SceneEntry(); break;
    case 'rotate':         body = Rotate(); break;
    case 'finalIntro':     body = FinalIntro(); break;
    case 'creatureSketch': body = <SketchScreen key={'cs' + round.creatureIndex}
                                     title={`Draw ${creature.name}?`}
                                     onDone={finishCreatureSketch}
                                     onHome={onHome} onHelp={help} />; break;
    case 'finalSketch':    body = <SketchScreen key="fs"
                                     title="Draw the scene?"
                                     onDone={finishFinalSketch}
                                     onHome={onHome} onHelp={help} />; break;
    case 'archive':        body = Archive(); break;
    case 'record':         body = Record(); break;
    default:               body = Title();
  }
  return <>
    <Stage id={screen} dir={(from, to) => direction(from, to, sceneTarget)}>{body}</Stage>
    <Leave id={overlay}>{Overlay()}</Leave>
  </>;
}

/* ============================================================
   SKETCH — optional drawing space, kept as its own component so the
   canvas + tool state stay isolated from app re-renders.

   The canvas has a fixed 16:9 backing store, so every saved drawing is
   the same resolution whatever the device, and lands in the journal
   without stretching it vertically. Strokes are antialiased paths, not
   stamped cells.

   Strokes are kept as normalized (0–1) point paths rather than bitmap
   snapshots: undo re-renders from the list, which costs no memory per
   step and stays resolution-independent. Live drawing appends one
   segment at a time instead of repainting, so a long stroke doesn't
   redraw the whole picture on every pointer move.
   ============================================================ */
const SKETCH_W = 1024, SKETCH_H = 576;       // 16:9
const SKETCH_PAPER = '#ffffff';
const SKETCH_INK = '#000000';
const PEN_W = 0.007;                          // stroke width as a fraction of canvas width
const ERASER_W = 0.045;

function SketchScreen({ title, onDone, onHome, onHelp }){
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const strokes = useRef([]);                 // committed strokes
  const active = useRef(null);                // stroke in progress
  const toolRef = useRef('pen');
  const [tool, setTool] = useState('pen');
  const [count, setCount] = useState(0);      // committed stroke count

  useEffect(() => { toolRef.current = tool; }, [tool]);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = SKETCH_W; canvas.height = SKETCH_H;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctxRef.current = ctx;
    clear(ctx);
  }, []);

  function clear(ctx){
    ctx.fillStyle = SKETCH_PAPER;
    ctx.fillRect(0, 0, SKETCH_W, SKETCH_H);
  }
  function styleFor(ctx, t){
    ctx.strokeStyle = ctx.fillStyle = t === 'eraser' ? SKETCH_PAPER : SKETCH_INK;
    ctx.lineWidth = SKETCH_W * (t === 'eraser' ? ERASER_W : PEN_W);
  }
  // a tap with no travel still leaves a mark
  function dot(ctx, t, p){
    styleFor(ctx, t);
    ctx.beginPath();
    ctx.arc(p.x * SKETCH_W, p.y * SKETCH_H, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  function segment(ctx, t, a, b){
    styleFor(ctx, t);
    ctx.beginPath();
    ctx.moveTo(a.x * SKETCH_W, a.y * SKETCH_H);
    ctx.lineTo(b.x * SKETCH_W, b.y * SKETCH_H);
    ctx.stroke();
  }
  function paintStroke(ctx, s){
    if(s.pts.length === 1){ dot(ctx, s.tool, s.pts[0]); return; }
    styleFor(ctx, s.tool);
    ctx.beginPath();
    ctx.moveTo(s.pts[0].x * SKETCH_W, s.pts[0].y * SKETCH_H);
    for(let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x * SKETCH_W, s.pts[i].y * SKETCH_H);
    ctx.stroke();
  }
  function repaint(){
    const ctx = ctxRef.current;
    clear(ctx);
    for(const s of strokes.current) paintStroke(ctx, s);
  }

  function ptAt(e){
    const r = canvasRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  function down(e){
    e.preventDefault();
    canvasRef.current.setPointerCapture(e.pointerId);
    const p = ptAt(e);
    active.current = { tool: toolRef.current, pts: [p] };
    dot(ctxRef.current, active.current.tool, p);
  }
  function move(e){
    if(!active.current) return;
    e.preventDefault();
    const p = ptAt(e);
    const pts = active.current.pts;
    const last = pts[pts.length - 1];
    // ignore sub-pixel jitter so the point list stays lean
    if(Math.abs(p.x - last.x) * SKETCH_W < 1 && Math.abs(p.y - last.y) * SKETCH_H < 1) return;
    segment(ctxRef.current, active.current.tool, last, p);
    pts.push(p);
  }
  function up(){
    if(!active.current) return;
    strokes.current.push(active.current);
    active.current = null;
    setCount(strokes.current.length);
  }
  function undo(){
    strokes.current.pop();
    setCount(strokes.current.length);
    repaint();
  }

  const dirty = count > 0;
  const toolBtn = (key, label, d) =>
    <button className={'tool-btn' + (tool === key ? ' active' : '')} aria-pressed={tool === key} onClick={() => setTool(key)}>
      <Icon d={d} size={18} />{label}</button>;
  return (
    <div className="screen" style={THEMES.sketch}>
      <Plants a={ART.K.sand} still />
      <TopBar onHome={onHome} onHelp={onHelp} />
      <div className="pad" style={{paddingTop:'10px', paddingBottom:'24px'}}><h1 style={fit(title, 84)}>{title}</h1></div>
      <div className="sketch-paper">
        <canvas ref={canvasRef}
          onPointerDown={down} onPointerMove={move} onPointerUp={up}
          onPointerCancel={up} onPointerLeave={up} />
      </div>
      <div className="sketch-tools">
        {toolBtn('pen', 'Pen', ICON.pen)}
        {toolBtn('eraser', 'Eraser', ICON.eraser)}
        <button className="tool-btn" disabled={!dirty} onClick={undo}><Icon d={ICON.undo} size={18} />Undo</button>
      </div>
      <div className="grow" />
      <div className="actions">
        <button className="act minor" onClick={() => onDone(null)}>Skip</button>
        <button className={'act' + (dirty ? '' : ' wait')} style={dirty ? undefined : {background:ART.K.navy, opacity:1}} disabled={!dirty}
          onClick={() => dirty && onDone(canvasRef.current.toDataURL('image/png'))}>{dirty ? 'Add' : 'Draw to add it'}</button>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
