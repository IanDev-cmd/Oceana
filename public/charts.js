// Validation and chart calculations for Aether & Soul.

export const cleanName = (n) => String(n ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
export const nameParts = (n) => { const c = cleanName(n); return c ? c.split(' ') : []; };

const SPECIAL = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ł: 'l', ı: 'i', þ: 'th', ð: 'd' };
export const letters = (s) => [...String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()]
  .map((c) => SPECIAL[c] ?? c).join('').toUpperCase().replace(/[^A-Z]/g, '');

const PART = /^\p{L}[\p{L}\p{M}]*(?:[-'’]\p{L}[\p{L}\p{M}]*)*$/u;

export function nameError(n) {
  const parts = nameParts(n);
  if (!parts.length) return 'Enter your three full names.';
  if (cleanName(n).length > 120) return 'That name is too long.';
  for (const p of parts) {
    if (!PART.test(p)) return `“${p}” should contain only letters, with hyphens or apostrophes inside a name.`;
    if (!letters(p) || [...p].some((c) => /\p{L}/u.test(c) && !letters(c))) return 'Please write your names in Latin letters so the numbers can be worked out.';
    if (letters(p).length < 2) return `“${p}” looks like an initial. Please write each name in full.`;
  }
  if (parts.length !== 3) return `Please enter exactly three full names, separated by spaces. You entered ${parts.length}.`;
  return '';
}

export function dateError(d, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d ?? ''));
  if (!m) return 'Choose your birthdate.';
  const [y, mo, day] = m.slice(1).map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, day));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== day) return 'That birthdate does not exist.';
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  if (dt.getTime() > now) return 'Your birthdate cannot be in the future.';
  if (y < 1900) return 'Please enter a birthdate from 1900 onward.';
  return '';
}

export const ready = (p) => !!p && !nameError(p.n) && !dateError(p.d);

export const sum = (s) => [...String(s)].reduce((t, c) => t + (c >= '0' && c <= '9' ? +c : 0), 0);
export const red = (n, max = 9) => { while (n > max) n = sum(n); return n; };
export const chain = (n, max = 9) => { const out = [n]; while (n > max) { n = sum(n); out.push(n); } return out.join(' → '); };
const digits = (s) => [...String(s)].filter((c) => c >= '0' && c <= '9').join(' + ');
const ymd = (d) => d.split('-').map(Number);

// Chaldean numerology (Cheiro)
const CHAL = ['AIJQY', 'BKR', 'CGLS', 'DMT', 'EHNX', 'UVW', 'OZ', 'FP'];
export const chalValue = (c) => CHAL.findIndex((g) => g.includes(c)) + 1;
export const chal = (n) => [...letters(n)].reduce((t, c) => t + chalValue(c), 0);

export const NUMBERS = [
  'Sun: creative, independent and determined; likes to lead.',
  'Moon: gentle, imaginative and romantic; works well alongside others.',
  'Jupiter: ambitious and orderly; thrives with responsibility.',
  'Uranus: sees things from another angle and questions rules.',
  'Mercury: versatile and quick; makes friends easily.',
  'Venus: warm and magnetic; loves beauty and harmony at home.',
  'Neptune: original and reflective; drawn to change and travel.',
  'Saturn: deep and intense; steady under pressure.',
  'Mars: courageous and driven; may be quick-tempered.',
];

export function numerology(p) {
  const [y, , day] = ymd(p.d);
  const parts = nameParts(p.n).map((w) => ({ name: w, total: chal(w) }));
  const full = parts.reduce((t, x) => t + x.total, 0);
  return { parts, full, day, year: y, destiny: sum(y) };
}

// Kabbalah (Samael Aun Weor, Tarot and Kabbalah)
export const SEF = [
  ['Kether', 'the Father, the crown of the Tree'],
  ['Chokmah', 'wisdom, the Son'],
  ['Binah', 'understanding, the Holy Spirit'],
  ['Chesed', 'mercy, the innermost Being'],
  ['Geburah', 'rigor and the law'],
  ['Tiphereth', 'beauty, the human soul'],
  ['Netzach', 'victory, the mind'],
  ['Hod', 'splendor, feeling and the astral body'],
  ['Yesod', 'the foundation, life force and intimacy'],
  ['Malkuth', 'the kingdom, the physical world'],
];

// [name, hebrew letter, path number, connects, course meaning, love, growth, challenge, practice]
export const ARC = [
  ['Magician', 'Aleph', 11, 'Kether and Chokmah', 'initiative', 'Take the first step in showing affection.', 'Begin one project you have postponed.', 'Starting many things and finishing few.', 'Write one clear intention each morning.'],
  ['Priestess', 'Beth', 12, 'Kether and Binah', 'hidden wisdom', 'Listen for what is left unsaid.', 'Make time for quiet study.', 'Keeping too much to yourself.', 'Keep a journal of dreams and intuitions.'],
  ['Empress', 'Gimel', 13, 'Kether and Tiphereth', 'creation', 'Nurture the relationship with small daily care.', 'Create something with your hands or words.', 'Giving until you feel depleted.', 'Set aside an hour each week for creative work.'],
  ['Emperor', 'Daleth', 14, 'Chokmah and Binah', 'power and what is built', 'Build shared routines you can both rely on.', 'Strengthen your foundations and finances.', 'Rigidity and the wish to control.', 'Review one commitment each month and keep it.'],
  ['Hierarch', 'He', 15, 'Chokmah and Tiphereth', 'authority and mental life', 'Agree on the values that guide your home.', 'Learn from a wise teacher.', 'Overthinking and lecturing others.', 'Study one idea deeply before acting on it.'],
  ['Indecision', 'Vau', 16, 'Chokmah and Chesed', 'love and attraction', 'Choose each other on purpose.', 'Learn to decide from the heart.', 'Hesitation and divided loyalties.', 'Pause before a choice and ask what love would do.'],
  ['Triumph', 'Zain', 17, 'Binah and Tiphereth', 'struggle', 'Face outside pressures as a team.', 'Push steadily toward a goal.', 'Turning every disagreement into a battle.', 'Finish one hard task before starting another.'],
  ['Justice', 'Cheth', 18, 'Binah and Geburah', 'justice and trials', 'Share duties fairly.', 'Practice patience and honesty.', 'Harsh judgment and impatience.', 'Weigh both sides before you respond.'],
  ['Hermit', 'Teth', 19, 'Chesed and Geburah', 'divine love and prudence', 'Offer quiet presence and respect solitude.', 'Deepen your inner life.', 'Isolation and withdrawal.', 'Sit in silence for ten minutes daily.'],
  ['Retribution', 'Iod', 20, 'Chesed and Tiphereth', 'fortune', 'Notice old patterns that keep returning.', 'Adapt as circumstances turn.', 'Repeating the same mistakes.', 'Name one recurring pattern and change your response.'],
  ['Persuasion', 'Kaph', 21, 'Chesed and Netzach', 'courage', 'Win each other over with gentleness.', 'Build inner strength.', 'Forcing your way through.', 'Answer one provocation each day with calm.'],
  ['Apostolate', 'Lamed', 22, 'Geburah and Tiphereth', 'sacrifice', 'Give freely without keeping score.', 'Serve others.', 'Martyrdom and resentment.', 'Do one anonymous act of kindness each week.'],
  ['Immortality', 'Mem', 23, 'Geburah and Hod', 'death and transformation', 'Let go of an old hurt.', 'Close one chapter to open another.', 'Clinging to what has ended.', 'Release one habit you have outgrown.'],
  ['Temperance', 'Nun', 24, 'Tiphereth and Netzach', 'moderation', 'Find a middle way in your differences.', 'Blend opposing parts of yourself.', 'Excess and imbalance.', 'Practice moderation in one daily habit.'],
  ['Passion', 'Samech', 25, 'Tiphereth and Yesod', 'fatality', 'Keep desire joined with respect.', 'Understand your impulses.', 'Jealousy, compulsion and excess.', 'Observe a craving without acting on it.'],
  ['Fragility', 'Ayin', 26, 'Tiphereth and Hod', 'upheaval', 'Protect what is delicate between you.', 'Rebuild on firmer ground.', 'Sudden shocks and pride.', 'Prepare a simple plan for hard days.'],
  ['Hope', 'Phe', 27, 'Netzach and Hod', 'hope', 'Renew your shared dreams.', 'Trust and begin again.', 'Discouragement after setbacks.', 'Recall one reason for hope each evening.'],
  ['Twilight', 'Tzaddi', 28, 'Netzach and Yesod', 'hidden enemies', 'Clear up misunderstandings early.', 'Learn to see through confusion.', 'Suspicion and uncertainty.', 'Ask directly instead of assuming.'],
  ['Inspiration', 'Qoph', 29, 'Netzach and Malkuth', 'truth', 'Celebrate your alliance openly.', 'Let your gifts be seen.', 'Neglecting the work behind success.', 'Share a joyful activity together each week.'],
  ['Resurrection', 'Resh', 30, 'Hod and Yesod', 'change', 'Revive what matters most to you both.', 'Awaken to a new direction.', 'Resisting necessary change.', 'Revisit an abandoned good habit.'],
  ['Transmutation', 'Shin', 31, 'Hod and Malkuth', 'discouragement', 'Stay close when spirits are low.', 'Turn folly into wisdom.', 'Recklessness and low morale.', 'Check important decisions with someone you trust.'],
  ['The Return', 'Tau', 32, 'Yesod and Malkuth', 'triumph', 'Honor how far you have come.', 'Complete what you started.', 'Resting on past success.', 'Give thanks for what has been accomplished.'],
];

export function kabbalah(p) {
  const [y, m, d] = ymd(p.d);
  const parts = [d, m, y].map((v) => red(v));
  const urgencySum = parts.reduce((a, b) => a + b, 0);
  const urgency = red(urgencySum);
  const counts = nameParts(p.n).map((w) => [...w.normalize('NFC')].filter((c) => /\p{L}/u.test(c)).length);
  const letterSum = counts.reduce((a, b) => a + b, 0);
  const tonicSum = red(letterSum) + urgency;
  const tonic = red(tonicSum);
  const birthSum = sum(p.d);
  const path = red(birthSum, 22);
  return { parts, urgencySum, urgency, counts, letterSum, tonicSum, tonic, birthSum, path, birthDigits: digits(p.d) };
}

export const YEARS = Array.from({ length: 10 }, (_, k) => 2027 + k);
export const yearNumber = (p, y) => red(kabbalah(p).tonic + sum(y), 22);
export const coupleYear = (a, b, y) => red(yearNumber(a, y) + yearNumber(b, y), 22);

// Zodiacal Course. A field written as [value, source] is unverified in the course text.
const T = 'treatise', E = 'table';
export const Z = [
  { name: 'Aries', glyph: '♈', dates: 'Mar 21 – Apr 19', el: 'Fire', body: 'Head', planet: 'Mars', angel: 'Samael', elders: 'Sataaran and Sarahiel', metal: 'Iron', stone: 'Ruby', perfume: ['Myrrh', E], colour: ['Red', T],
    practice: 'Sit quietly for five minutes, then ask your inner Being to bring the light of Aries into your head. Sound AOM four times, gently move the head forward, back and in circles, and chant the vowel I.',
    ego: 'Anger and quick irritation', gift: 'courage and drive',
    traits: 'Bold and energetic, ready to take on large undertakings and see them through.', love: 'Irritability can strain a marriage, so cooling anger matters most in love.' },
  { name: 'Taurus', glyph: '♉', dates: 'Apr 20 – May 20', el: 'Earth', body: 'Neck and larynx', planet: 'Venus', angel: 'Uriel', elders: 'Bagdad and Araziel', metal: ['Copper', T], stone: ['Agate', T], perfume: ['Aromatic herb', E], colour: ['Green', E],
    practice: 'Sit with eyes closed and picture light moving from the head down into the throat as you sound AOM four times. Chant the vowel E, and speak with care and sincerity.',
    ego: 'Misuse of words, gossip and gluttony', gift: 'steadiness and hard work',
    traits: 'Patient and hardworking like the ox, yet forceful like the bull when provoked; fond of music, dance and beauty.', love: 'Loves deeply and may meet painful disappointments.' },
  { name: 'Gemini', glyph: '♊', dates: 'May 21 – Jun 21', el: 'Air', body: 'Arms, lungs and legs', planet: 'Mercury', angel: 'Raphael', elders: 'Sagras and Saraiel', metal: 'Mercury (quicksilver)', stone: 'Golden beryl', perfume: ['Mastic', E], colour: 'Yellow',
    practice: 'Lie down and take five breaths, opening arms and legs as you inhale and closing them as you exhale. During the day, ask yourself whether you are awake, and on waking stay still to recall the night.',
    ego: 'Solving everything with the head and ignoring the heart', gift: 'versatility and intelligence',
    traits: 'Strong-willed, brave and adaptable, with a love of travel and a life of ups and downs.', love: 'The course links the twins to the idea of twin souls.' },
  { name: 'Cancer', glyph: '♋', dates: 'Jun 22 – Jul 22', el: 'Water', body: 'Thymus gland', planet: 'Moon', angel: 'Gabriel', elders: 'Ramdhar and Phakiel', metal: 'Silver', stone: 'Pearl', perfume: ['Camphor', E], colour: 'White',
    practice: 'Sit in meditation and imagine forces from above and below meeting at the thymus as a six-pointed star. Chant the vowel A. The course also gives an invocation to Gabriel toward the four directions.',
    ego: 'Sudden wrath and shifting moods', gift: 'peacefulness and persistence',
    traits: 'Peaceful, sensitive and romantic, with moods that follow the phases of the Moon.', love: 'Romantic, affectionate and tenacious.' },
  { name: 'Leo', glyph: '♌', dates: 'Jul 23 – Aug 22', el: 'Fire', body: 'Heart', planet: 'Sun', angel: 'Michael', elders: 'Sagham and Seratiel', metal: 'Gold', stone: 'Diamond', perfume: ['Incense', E], colour: ['Golden', T],
    practice: 'Practice inner meditation in three steps: concentration, meditation and absorption. Listen for the quiet voice of the heart and chant the vowel O.',
    ego: 'Anger and the need to command', gift: 'generosity and intuition',
    traits: 'Energetic, generous, mystical and commanding.', love: 'The course says Leo natives can suffer a great deal inwardly.' },
  { name: 'Virgo', glyph: '♍', dates: 'Aug 23 – Sep 22', el: 'Earth', body: 'Abdomen', planet: 'Mercury', angel: 'Raphael', elders: 'Iadara and Schaltiel', metal: ['Mercury (quicksilver)', E], stone: ['Emerald and jasper', T], perfume: ['White sandalwood', E], colour: ['Yellow', E],
    practice: 'Lie flat and give the abdomen small gentle pulses. Chant the vowel U, then sit and ask your inner Being for help. Watch how impressions stir the mind like ripples on a lake.',
    ego: 'Excessive reasoning and reactive desire', gift: 'a reasoning mind',
    traits: 'Analytical and reasoning, with a tendency to overthink.', love: 'May pass through disappointments in love.' },
  { name: 'Libra', glyph: '♎', dates: 'Sep 23 – Oct 23', el: 'Air', body: 'Kidneys', planet: 'Venus and Saturn', angel: 'Uriel and Orifiel', elders: 'Grasgarben and Hadakiel', metal: ['Copper', T], stone: ['Chrysolite', T], perfume: ['Galbanum', E], colour: ['Green', E],
    practice: 'Stand with arms outstretched like a scale and bend from the waist seven times to each side. Meet pleasure and pain, gain and loss, with an even mind.',
    ego: 'Instability and imbalance', gift: 'skill in many things',
    traits: 'Capable in many areas and concerned with balance.', love: 'Love life may swing like the scale.' },
  { name: 'Scorpio', glyph: '♏', dates: 'Oct 24 – Nov 22', el: 'Water', body: 'Sexual organs', planet: 'Mars and Pluto', angel: 'Samael', elders: 'Richol and Saissaiel', metal: 'Iron', stone: 'Topaz', perfume: ['Coral', E], colour: 'Bright red',
    practice: 'The course teaches a couple’s practice of transmuting sexual energy. It also advises listing your defects and working on one at a time for two months.',
    ego: 'Anger, resentment and revenge', gift: 'willpower and transformation',
    traits: 'Strong-willed and intense, often facing hardship early in life.', love: 'The course places the lesson of Scorpio in the union of a couple.' },
  { name: 'Sagittarius', glyph: '♐', dates: 'Nov 23 – Dec 21', el: 'Fire', body: 'Femoral arteries of the thighs', planet: 'Jupiter', angel: 'Zachariel', elders: 'Vhori and Saritaiel', metal: 'Tin', stone: 'Blue sapphire', perfume: ['Aloe', E], colour: ['Blue', E],
    practice: 'Squat with hands on the legs and index fingers pointing upward, and chant ISIS with a long hissing S. Then meditate and ask for the help of Zachariel.',
    ego: 'Unrestrained passion', gift: 'understanding and intuition',
    traits: 'Passionate and intense; the course calls this the sign of understanding.', love: 'The course warns against letting passion take the lead.' },
  { name: 'Capricorn', glyph: '♑', dates: 'Dec 22 – Jan 19', el: 'Earth', body: 'Knees', planet: 'Saturn', angel: 'Orifiel', elders: 'Sagdalon and Semakiel', metal: 'Lead', stone: 'Black onyx', perfume: ['Pine extract', E], colour: 'Gray and black',
    practice: 'Walk with bent knees as if stepping around an imagined obstacle, circling the knees from left to right. Meditate daily.',
    ego: 'Pessimism and worry about money', gift: 'responsibility and practicality',
    traits: 'Serious, practical and morally responsible, often preoccupied with tomorrow.', love: 'May pass through a painful disappointment in love.' },
  { name: 'Aquarius', glyph: '♒', dates: 'Jan 20 – Feb 18', el: 'Air', body: 'Calves', planet: 'Uranus', angel: ['Orifiel (Saturn is named a co-ruler there)', T], elders: 'Archer and Sakmakrel', metal: ['Uranium and lead', T], stone: ['Sapphire and black pearl', T], perfume: ['Spikenard', E], colour: ['Green', E],
    practice: 'Massage the calves upward while asking the energy from below to rise and meet the energy from above. Follow with inner meditation.',
    ego: ['Distrust and excessive withdrawal', T], gift: 'independence and originality',
    traits: 'Independent, intuitive and strong-willed, drawn to science and travel.', love: 'The course gives no separate note on love for Aquarius.' },
  { name: 'Pisces', glyph: '♓', dates: 'Feb 19 – Mar 20', el: 'Water', body: 'Feet', planet: 'Neptune and Jupiter', angel: 'Zachariel, through Jupiter', elders: 'Rasamosa and Uacabiel', metal: ['Tin', T], stone: ['Amethyst and coral', T], perfume: ['Thyme', E], colour: ['Violet', E],
    practice: 'Chant the seven sounds I, E, O, U, A, M and S, carrying each from head to feet. Meditate with devotion on your inner Being.',
    ego: ['Passivity and indifference', T], gift: 'devotion',
    traits: 'The course centers this lesson on devotion and inner liberation.', love: 'The course gives no separate note on love for Pisces.' },
];

export const FIELDS = [['body', 'Body zone'], ['planet', 'Planet'], ['angel', 'Angel'], ['metal', 'Metal'], ['stone', 'Stone'], ['perfume', 'Perfume'], ['colour', 'Colour'], ['practice', 'Practice'], ['ego', 'Ego to work on']];
export const UNVERIFIED = { treatise: 'from Samael Aun Weor’s later Esoteric Treatise of Hermetic Astrology', table: 'from the correspondence table added to some editions' };
export const val = (f) => (Array.isArray(f) ? f[0] : f);

const START = [20, 19, 21, 20, 21, 22, 23, 23, 23, 24, 23, 22];
export const sign = (d) => { const [, m, n] = ymd(d); return (m + (n >= START[m - 1] ? 9 : 8)) % 12; };

const PAIRS = {
  '0-6': 'The later treatise favors Aries with Libra, since fire and air understand each other.',
  '1-10': 'The later treatise warns that Taurus and Aquarius can clash in temperament.',
  '5-11': 'The later treatise warns that Virgo and Pisces may struggle to understand each other.',
  '6-11': 'The later treatise favors Libra with Pisces.',
};
const ASPECTS = [
  'Same sign: you mirror each other, which brings easy recognition and shared blind spots.',
  'Neighboring signs: your styles differ, so curiosity helps you meet.',
  'Sextile: a friendly distance that rewards cooperation.',
  'Square: friction that can become growth with patience.',
  'Trine: a shared element and a natural flow.',
  'Quincunx: an unusual pairing that asks for adjustment.',
  'Opposition: complementary poles that can balance each other.',
];
export function couple(a, b) {
  const s = sign(a.d), t = sign(b.d);
  const dist = Math.min((s - t + 12) % 12, (t - s + 12) % 12);
  const key = [s, t].sort((x, y) => x - y).join('-');
  return { s, t, aspect: ASPECTS[dist], note: PAIRS[key] || '' };
}

export const SOURCES = [
  ['Curso Zodiacal (Spanish, Wikisource)', 'https://es.wikisource.org/wiki/Curso_Zodiacal_(Samael_Aun_Weor)'],
  ['The Zodiacal Course (English, Gnosis Center)', 'https://gnosis.center/libros-en/curso-zodiacal.pdf'],
  ['Zodiacal Course (English, Internet Archive)', 'https://archive.org/stream/SamaelAunWeor/samael-aun-weor/68_1951-zodiacal-course_djvu.txt'],
  ['Tratado Esotérico de Astrología Hermética', 'https://www.anael.org/sites/default/files/Tratado%20Esoterico%20De%20Astrologia%20Hermetica.pdf'],
  ['Correspondence table (samaelgnosis.net)', 'https://samaelgnosis.net/material/m07_zodiaco.txt'],
  ['Tarot and Kabbalah', 'https://gnosticlibrary.org/en/authors/samael-aun-weor/books/tarot-and-kabbalah/'],
  ['Cheiro’s Book of Numbers', 'https://www.svpvril.com/SVP_Library/Book-of-Numbers-Cheiro.pdf'],
  ['Tree of Life paths', 'https://handcast.app/learn/tarot/the-22-paths/'],
];
