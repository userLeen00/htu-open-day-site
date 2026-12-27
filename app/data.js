// Words and lists of the site. [Arabic, English] everywhere. Names follow htu.edu.jo and stay in English in both languages.
export const CLUBS = [
  ['ball', 'HTU Sports', '13 فريق رياضي. لاقوا فريقكم.', '13 sport teams. Find yours.'],
  ['arm', 'IEEE RAS', 'Robotics and Automation Society: روبوتات بتتحرّك لحالها، وبتعملوها إنتو.', 'Robotics and Automation Society: robots that move on their own, made by you.'],
  ['bulb', 'Entrepreneurship', 'عندكم فكرة مشروع؟ هون بتلاقوا ناس يبنوها معكم.', 'Have an idea for a business? Find people here to build it with.'],
  ['sprout', 'HTU Green Community', 'لكل حدا بهمّه تكون الجامعة أخضر.', 'For everyone who wants a greener campus.'],
  ['rocket', 'Astro Tech', 'للي بحبوا الفضا والتكنولوجيا اللي بتوصّلنا إله.', 'For people who love space and the technology that takes us there.'],
  ['vr', 'Game Development & VR', 'بنلعب، وبعدين بنعمل اللعبة.', 'We play, then we make the game.'],
  ['lock', 'Cyber Security', 'كيف بفكّر المخترق؟ وكيف بنوقّفه؟', 'How does a hacker think, and how do we stop one?'],
  ['bars', 'Data Science', 'بيانات وذكاء اصطناعي، وأسئلة إلها جواب.', 'Data, AI, and questions that have answers.'],
  ['laptop', 'ACM', 'بيت المبرمجين: حل مسائل وكود مع بعض.', 'A home for programmers: solving problems and coding together.'],
  ['code', 'Google Developer Groups', 'مجتمع المطوّرين اللي بحبوا يجرّبوا تقنيات جوجل.', 'Developers who like to try Google technologies.'],
  ['bolt', 'AEE', 'للي مهتمّين بالطاقة وكيف نستعملها صح.', 'For people who care about energy and using it well.'],
  ['chip', 'IEEE', 'كهربا وإلكترونيات وتكنولوجيا، مع أكبر جمعية مهندسين.', 'Electrical, electronics and technology, with a worldwide engineering society.'],
  ['gear', 'IISE', 'الهندسة الصناعية: كيف نخلّي كل إشي يشتغل أحسن.', 'Industrial engineering: how to make everything run better.'],
  ['horn', 'Political Youth', 'رأيكم مهم. هون بنتعلّم كيف نوصّله.', 'Your voice matters. Learn how to make it heard.'],
  ['clap', 'Film', 'كاميرا، وسكربت، وأكشن!', 'Camera, script, action!'],
  ['art', 'Art', 'ألوان وورق وأي إشي بتحبوا ترسموه.', 'Colour, paper and anything you love to draw.'],
  ['phones', 'Music', 'بتعزفوا أو بتغنّوا أو بس بتسمعوا؟ محلّكم هون.', 'You play, you sing, or you just listen? You belong here.'],
  ['talk', 'Debate', 'كيف تقنعوا غيركم، وكيف تسمعوا الرأي الثاني.', 'How to convince others, and how to hear the other side.'],
  ['pencil', 'Creative Writing & Poetry', 'قصة أو قصيدة أو سطر واحد حلو.', 'A story, a poem, or one good line.'],
  ['crown', 'Chess', 'نقلة وحدة بتغيّر كل اللعبة.', 'One move changes the whole game.'],
  ['flask', 'Scientific Research', 'سؤال، وتجربة، وورقة بحث باسمكم.', 'A question, an experiment, and a paper with your name on it.'],
  ['lens', 'ISACA', 'تدقيق وحوكمة وأمن نظم المعلومات.', 'Audit, governance and security of information systems.'],
  ['medal', 'American Society for Quality', 'الجودة بالتفاصيل الصغيرة.', 'Quality lives in the small details.'],
  ['globe', 'International Club', 'صحاب من كل مكان، بدون ما تسافروا.', 'Friends from everywhere, without travelling.'],
  ['mic', 'Communication & Culture (CCC)', 'حكي وثقافة وناس بتحب تتعرّف على ناس.', 'Conversation, culture, and people who like meeting people.'],
].map(([icon, n, dar, den]) => ({ icon, n: [n, n], d: [dar, den] }));
/* The Open Day when the visitors walk by themselves: what Noqta says at each place (a line of app/script.json, or the part of it between two words) */
export const SAYS = { soft: ['open2', { from: 'بالنص' }], eng: ['open3'], sci: ['open4'], students: ['open5'], theater: ['open6'], wc: ['open7', { from: 'هون' }], astrolabe: ['open8'], lounge: ['open9'] };
// and which place belongs to each line when nobody is talking
export const PLACE = { open1: 'gate', open2: 'soft', open3: 'eng', open4: 'sci', open5: 'students', open6: 'theater', open7: 'wc', open8: 'astrolabe', open9: 'lounge', open10: 'gate' };

/* Where every line of app/script.json lives. The words themselves are in that file.
   at: the stretch of the chapter's scroll that belongs to the line.  way: where the page starts, then [word, how far by then]; a number is a place in the line (0 to 1).
   cue: [word, what happens, with what].  move: [word, right hand, left hand, happy].  out: [how far, seconds] a last glide after the voice.  rest: a longer breath.  still: the place for visitors who asked for less motion.
   A word is looked up in the recording; until there is one, its place in the sentence is used. word#2 is the second time it is said. */
/* ---- the university street. Page position = her place on the street, so the page, her words and her steps can never come apart ----
   STREET: the middle of every stop. FROM..TO: where she walks in front of it. DOOR: how far she already is when the next line starts. */
export const STREET = [0, 14, 27, 40, 53], FROM = -5.7, TO = 1, DOOR = 3.8, ROAD = [-6.6, 57.4], roadP = x => (x - ROAD[0]) / (ROAD[1] - ROAD[0]);
const st = (i, d) => roadP(STREET[i] + d), stroll = (i, words) => ({ flow: true, rest: .35, at: [i ? st(i - 1, DOOR) : 0, i < 4 ? st(i, DOOR) : 1], way: [i ? st(i - 1, DOOR) : roadP(FROM), ...words.map((w, k) => [w, st(i, FROM + (TO - FROM) * k / (words.length - 1))]), [1, i < 4 ? st(i, DOOR) : st(i, TO + 2.2)]] });

/* ---- the big title between two chapters: c the colour that covers the screen, k the small line, t the title, s one line about it ---- */
export const CARD = {
  hero: { c: '#D7212C', t: ['جامعة الحسين التقنية', 'Al Hussein Technical University'], s: ['شو بتدرسوا، وشو بتبنوا، وشو بتستفيدوا', 'What you study, what you build and what you gain'] },
  uni: { c: '#FFE3AE', t: ['كليات جامعة الحسين التقنية والتخصصات', 'The schools and majors of HTU'], s: ['أربع كليات، وتخصصات بتلاقوا حالكم فيها', 'Four schools, and a major that fits you'] },
  stem: { c: '#F1E8D8', t: ['سيارة الـ STEM', 'The STEM car'], s: ['أول مشروع إلكم بالجامعة', 'Your first project at the university'] },
  foc: { c: '#0C8DB1', t: ['الـ FOC', 'FOC'], s: ['مادة الكود الأساسية لكل التخصصات', 'The basic coding course for every major'] },
  design: { c: '#C01F2A', t: ['الـ Engineering Design', 'Engineering Design'], s: ['من مشكلة حقيقية لجهاز بشتغل', 'From a real problem to a machine that works'] },
  drone: { c: '#1D9FC6', t: ['الـ Drones Lab', 'Drones Lab'], s: ['بتركّبوا، وبتتدرّبوا، وبتطيروا', 'You build, you train, you fly'] },
  ring: { c: '#101C26', t: ['مسابقات الروبوتات', 'Robot competitions'], s: ['روبوتات بنوها الطلاب من الصفر', 'Robots that students build from zero'] },
  clubs: { c: '#0A86AA', t: ['الـ Clubs', 'Clubs'], s: ['هون بتلاقوا صحابكم', 'Where you find your friends'] },
  world: { c: '#D7212C', t: ['الـ International Relations', 'International Relations'], s: ['العالم بيجي لعنّا، وإنتو بتسافروا', 'The world comes to us, and you travel'] },
  openday: { c: '#C81C27', t: ['الـ Open Day', 'Open Day'], s: ['اليوم اللي بتستنّوه', 'The day you are waiting for'] },
};

export const PLAN = {
  hero1: { at: [0, 1], way: [0, ['يلا', .02]], out: [.9, 1.2], cue: [[0, 'hop']], cut: { from: '@4.5' }, move: [['انزلوا', 'beckon', 'rest', 1], ['بتدرسوا', 'n1', 'rest', 0], ['بتبنوا', 'n2', 'rest', 0], ['بتستفيدوا', 'n3', 'rest', 0], ['يلا', 'beckon', 'rest', 1]] },
  uni1: { ...stroll(0, [0, 'وهون']), move: [[0, 'self', 'side', 1], ['وبقلب', 'open', 'side', 0], ['يعني', 'point', 'rest', 1], ['بتصمّموا', 'n1', 'rest', 0], ['وبتبنوا', 'n2', 'rest', 0], ['وبتجرّبوا', 'n3', 'rest', 0], ['وقبل', 'open', 'open', 1]] },
  uni2: { ...stroll(1, ['Mechanical', 'Electrical', 'Energy', 'Industrial']), cue: [['Mechanical', 'lit', 0], ['Electrical', 'lit', 1], ['Energy', 'lit', 2], ['Industrial', 'lit', 3]], move: [[0, 'side', 'rest', 1], ['Mechanical', 'n1', 'rest', 0], ['Electrical', 'n2', 'rest', 0], ['Energy', 'n3', 'rest', 0], ['Industrial', 'n4', 'rest', 1]] },
  uni3: { ...stroll(2, ['Computer', 'Cyber', 'Data', 'Game']), cue: [['Computer', 'lit', 0], ['Cyber', 'lit', 1], ['Data', 'lit', 2], ['Game', 'lit', 3]], move: [[0, 'side', 'rest', 1], ['Computer', 'n1', 'rest', 0], ['Cyber', 'n2', 'rest', 0], ['Data', 'n3', 'rest', 0], ['Game', 'n4', 'rest', 1]] },
  uni4: { ...stroll(3, ['Architectural', 'Civil', 'المي']), cue: [['Architectural', 'site', 1], ['Civil', 'site', 2], ['الطرق', 'site', 3], ['المي', 'site', 4]], move: [[0, 'side', 'rest', 0], ['Civil', 'fist', 'fist', 0], ['وعليهم', 'point', 'rest', 0], ['من', 'open', 'up', 1]] },
  uni5: { ...stroll(4, ['رياضيات', 'ولغات', 'Entrepreneurship', 'Leadership']), cue: [['رياضيات', 'lit', 0], ['ولغات', 'lit', 1], ['Entrepreneurship', 'lit', 2], ['لمشروع', 'grow'], ['Leadership', 'lit', 3], ['يعني', 'lit', -1]], move: [[0, 'open', 'open', 1], ['رياضيات', 'n1', 'rest', 0], ['ولغات', 'n2', 'rest', 0], ['Entrepreneurship', 'n3', 'rest', 1], ['Leadership', 'n4', 'rest', 1], ['يعني', 'open', 'open', 0], ['وتقودوا', 'up', 'up', 1]] },
  stem1: { at: [0, .26], way: [.006, ['هيكل', .012], ['ومواتير', .07], ['وبطاريات', .1], ['وحسّاسات', .17], [1, .2]], still: .19, cue: [[0, 'rev'], ['بتبدأ', 'apart'], ['هيكل', 'fit', .16], ['ومواتير', 'fit', .33], ['وعجال', 'fit', .52], ['وبطاريات', 'fit', .66], ['وأردوينو', 'fit', .79], ['وحسّاسات', 'fit', .92], ['بركّبوها', 'fit', 1]], move: [[0, 'think', 'rest', 1], ['هاي', 'point', 'rest', 1], ['بتبدأ', 'open', 'open', 0], ['هيكل', 'n1', 'rest', 0], ['ومواتير', 'n2', 'rest', 0], ['وعجال', 'n3', 'rest', 0], ['وبطاريات', 'n4', 'rest', 0], ['وأردوينو', 'point', 'rest', 0], ['وطلاب', 'up', 'up', 1]] },
  stem2: { at: [.26, .5], way: [.3, [1, .47]], still: .4 },
  stem3: { at: [.5, .78], way: [.54, [1, .72]], still: .62, cue: [['ثلاثية', 'lab', 0], ['وقصّ', 'lab', 1], ['وعدّة', 'lab', 2], ['وقطع', 'lab', 3], ['ومعكم', 'lab', -1]], move: [[0, 'open', 'open', 0], ['وبتفوتوا', 'beckon', 'rest', 1], ['طابعات', 'point', 'rest', 0], ['وقصّ', 'side', 'rest', 0], ['وعدّة', 'open', 'rest', 0], ['وقطع', 'open', 'open', 0], ['ومعكم', 'self', 'open', 1]] },
  stem4: { at: [.78, 1], way: [.83, [.12, .87], [1, .96]], out: [.98, .5], still: .92, move: [[0, 'up', 'up', 1], ['وهيك', 'open', 'rest', 0], ['ميكانيك', 'n1', 'rest', 0], ['وكهربا', 'n2', 'rest', 0], ['وبرمجة', 'n3', 'rest', 0], ['وشغل', 'n4', 'rest', 1], ['كلهم', 'open', 'open', 1]] },
  foc1: { at: [0, .35], way: [.02, [1, .2]], move: [[0, 'open', 'rest', 0], ['مادة#2', 'open', 'open', 1], ['هون', 'point', 'rest', 0], ['وما', 'up', 'rest', 1]] },
  foc2: { at: [.35, 1], way: [.41, ['هلأ', .56], [1, .74]], rest: 18, still: .5, cue: [['خطوة', 'show', 1], ['وتقسّموا', 'show', 2], ['وتلاقوا', 'show', 3], ['وتصلّحوه', 'show', 4], ['هلأ', 'show', 0]], move: [[0, 'think', 'rest', 0], ['خطوة', 'n1', 'rest', 0], ['وتقسّموا', 'n2', 'rest', 0], ['وتلاقوا', 'n3', 'rest', 0], ['وهي', 'open', 'open', 0], ['هلأ', 'point', 'rest', 1]] },
  drone1: { at: [0, .26], way: [.006, ['الهيكل', .02], ['والأذرع', .08], ['والبطارية', .13], [1, .2]], still: .19, cue: [[0, 'apart'], ['الهيكل', 'fit', .17], ['والأذرع', 'fit', .38], ['والمراوح', 'fit', .5], ['والبطارية', 'fit', .72], ['والكاميرا', 'fit', 1]] },
  drone2: { at: [.26, .5], way: [.3, [1, .46]], still: .4, cue: [['بتوقعوا', 'sim', 1], ['وما', 'sim', 2]], move: [[0, 'open', 'rest', 0], ['بتتدرّبوا', 'fist', 'fist', 0], ['بتوقعوا', 'think', 'rest', 0], ['وما', 'up', 'up', 1]] },
  drone3: { at: [.5, .8], way: [.53, [.12, .57], [1, .78]], still: .6, move: [[0, 'up', 'up', 1], ['بتوازنوها', 'side', 'side', 0], ['وفي', 'open', 'side', 1]] },
  drone4: { at: [.8, 1], way: [.83, [1, .95]], out: [.97, 1.4], still: .95, move: [[0, 'open', 'side', 0], ['كلهم', 'open', 'open', 1], ['شوفوا', 'up', 'up', 1]] },
  ring0: { at: [0, .16], way: [.03, [1, .1]], still: .05, cue: [[0, 'crowd', 1], ['Sumo', 'aim']], move: [[0, 'open', 'side', 1], ['ببنوا', 'fist', 'fist', 0], ['وبشاركوا', 'n1', 'rest', 0], ['وعالمية', 'open', 'open', 1], ['زي', 'point', 'rest', 0], ['RoboFight', 'up', 'up', 1]] },
  ring1: { at: [.16, .54], way: [.2, ['بالبطولة', .28], [1, .36]], still: .24, cue: [[0, 'crowd', 1], ['Sumo', 'aim'], ['واللي', 'sumo', ['خسران']], ['اللقب', 'title']], move: [[0, 'think', 'rest', 1], ['هاي', 'open', 'open', 1], ['واللي', 'fist', 'fist', 0], ['خسران', 'up', 'rest', 1], ['بالبطولة', 'side', 'rest', 0], ['وفريق', 'self', 'open', 1], ['اللقب', 'up', 'up', 1]] },
  ring2: { at: [.54, 1], way: [.67, [1, .8]], out: [.86, .6], still: .75, cue: [['بلفّ', 'fight', 0], ['بقلب', 'fight', 1], ['ضربة', 'fight', 0]], move: [[0, 'side', 'rest', 1], ['بصمّموها', 'fist', 'fist', 0], ['واحد', 'point', 'rest', 0], ['والشرار', 'up', 'up', 1], ['وكل', 'open', 'open', 0]] },
  design1: { at: [0, .52], way: [.07, [1, .36]], still: .1, cue: [['نقطف', 'pick', 1]], move: [[0, 'open', 'rest', 0], ['مثلاً', 'think', 'rest', 0], ['بتفهموا', 'n1', 'rest', 0], ['وبترسموا', 'n2', 'rest', 0], ['وبتنقّوا', 'n3', 'rest', 0], ['وبتبنوها', 'n4', 'rest', 1]] },
  design2: { at: [.52, 1], way: [.62, ['وكاس', .74], [1, .84]], still: .7, cue: [['وفي', 'cup', 1]], move: [[0, 'open', 'side', 1], ['وفي', 'up', 'up', 1], ['بتطلعوا', 'open', 'open', 0], ['تحلّوا', 'n1', 'rest', 0], ['وتشتغلوا', 'n2', 'rest', 0], ['وتشرحوا', 'n3', 'rest', 1]] },
  clubs1: { at: [0, .69], way: [.13, [1, .5]], still: .2, cue: [['GDG', 'club', 'Google Developer Groups'], ['RAS', 'club', 'IEEE RAS'], ['Music', 'club', 'Music'], ['Art', 'club', 'Art'], ['أفلام', 'club', 'Film'], ['وشطرنج', 'club', 'Chess'], ['ومناظرات', 'club', 'Debate'], ['وفضا', 'club', 'Astro Tech'], ['وألعاب', 'club', 'Game Development & VR'], ['وأكتر', 'club', ''], ['وأكتر', 'wave'], ['نقّوا', 'wave']], move: [[0, 'think', 'rest', 0], ['هون', 'open', 'open', 1], ['بتحبوا', 'n1', 'rest', 0], ['الروبوتات', 'n2', 'rest', 0], ['بتعزفوا', 'n3', 'rest', 1], ['بترسموا', 'n4', 'rest', 1], ['وفي', 'side', 'rest', 0], ['وأكتر', 'up', 'up', 1], ['نقّوا', 'open', 'open', 1]] },
  clubs2: { at: [.69, 1], way: [.8, [1, .93]], still: .85, cue: [['باسكت', 'kit', 0], ['وفوتبول', 'kit', 1], ['وتايكواندو', 'kit', 2], ['موسيقى', 'kit', 3], ['وكشافة', 'kit', 4], ['وتطوّع', 'kit', 5], ['MUN', 'kit', 6], ['يعني', 'kit', -1]], move: [[0, 'open', 'rest', 0], ['باسكت', 'up', 'rest', 1], ['وفي', 'side', 'rest', 1], ['يعني', 'open', 'open', 1]] },
  world1: { at: [0, .45], way: [.06, [1, .32]], still: .12, move: [[0, 'side', 'rest', 1], ['همّ', 'open', 'open', 0], ['ثقافات', 'wave', 'rest', 1], ['وناس', 'open', 'side', 1], ['وكلهم', 'beckon', 'open', 1]] },
  world2: { at: [.45, 1], way: [.55, [1, .84]], still: .65, cue: [[0, 'land', 0], ['فرنسا', 'land', 1], ['وإسبانيا', 'land', 2], ['وإيطاليا', 'land', 3], ['وألمانيا', 'land', 4], ['وخيارات', 'land', 5]], move: [[0, 'open', 'rest', 0], ['فرنسا', 'point', 'rest', 1], ['وخيارات', 'open', 'open', 1], ['بتدرسوا', 'side', 'rest', 0], ['وبترجعوا', 'beckon', 'rest', 1], ['وخبرة', 'up', 'up', 1]] },
  open1: { at: [0, .13], way: [.02, [1, .07]], arrive: 'gate', cut: { to: '@8.6' }, move: [[0, 'up', 'up', 1], ['تخيّلوا', 'think', 'rest', 0], ['إنتو', 'open', 'open', 1], ['خدوا', 'n1', 'rest', 0]],
    pre: { id: 'hero1', to: 4.5, ar: 'مرحبا! يا هلا فيكم! أنا نُقطة، وهاي جامعة الحسين التقنية.', en: "Hello and welcome! I'm Noqta, and this is Al Hussein Technical University.", move: [[0, 'wave', 'rest', 1], ['أنا', 'self', 'rest', 0], ['وهاي', 'open', 'side', 0]] } },
  open2: { at: [.13, .27], way: [.17, [1, .23]], cue: [[0, 'visit', 'soft']], move: [[0, 'up', 'up', 1], ['بالنص', 'side', 'rest', 0], ['على#2', 'open', 'open', 0], ['قرّبوا', 'beckon', 'rest', 1], ['واسألوا', 'point', 'rest', 1]] },
  open3: { at: [.27, .41], way: [.31, [1, .37]], arrive: 'eng', cue: [[0, 'visit', 'eng'], ['سيارة', 'show', 'car'], ['والدرون', 'show', 'drone']], move: [[0, 'side', 'rest', 1], ['هاد#2', 'point', 'rest', 1], ['اسألوهم', 'think', 'rest', 0], ['سيارة', 'side', 'side', 1]] },
  open4: { at: [.41, .55], way: [.45, [1, .51]], arrive: 'sci', cue: [[0, 'visit', 'sci'], ['Computer', 'show', 'laptop'], ['Cyber', 'show', 'lock']], move: [[0, 'side', 'rest', 1], ['محتارين', 'think', 'rest', 0], ['احكوا', 'open', 'open', 0], ['هيك', 'up', 'rest', 1], ['وللأهل', 'open', 'open', 1], ['اسألوهم', 'n1', 'rest', 0], ['وعن', 'n2', 'rest', 0], ['وعن#2', 'n3', 'rest', 1]] },
  open5: { at: [.55, .68], way: [.59, [1, .64]], arrive: 'students', cue: [[0, 'visit', 'students']], move: [[0, 'open', 'open', 1], ['شوفوا', 'point', 'rest', 0], ['واسألوهم', 'beckon', 'rest', 1]] },
  open6: { at: [.68, .79], way: [.71, [1, .76]], arrive: 'theater', cue: [[0, 'visit', 'theater']], move: [[0, 'side', 'rest', 1], ['إذا', 'open', 'rest', 0], ['ادخلوا', 'beckon', 'rest', 1]] },
  open7: { at: [.79, .85], way: [.805, [1, .83]], cue: [[0, 'visit', 'wc']], move: [[0, 'beckon', 'rest', 0], ['هون', 'side', 'rest', 1]] },
  open8: { at: [.85, .9], way: [.86, [1, .885]], arrive: 'astrolabe', cue: [[0, 'visit', 'astrolabe']], move: [[0, 'side', 'rest', 1], ['خدوا', 'open', 'rest', 1]] },
  open9: { at: [.9, .94], way: [.905, [1, .93]], rest: 1, arrive: 'lounge', cue: [[0, 'visit', 'lounge']], move: [[0, 'open', 'open', 1], ['وارتاحوا', 'up', 'rest', 1]] },
  open10: { at: [.94, 1], way: [.95, [1, .98]], cue: [[0, 'visit', 'gate']], move: [[0, 'open', 'open', 1], ['صرتوا', 'self', 'rest', 1], ['بنستنّاكم', 'wave', 'rest', 1]] },
};

/* While he talks he stands, so the page stands too: every line has one place (stop) and is told there.
   ride: the lines where the page itself is the ride (the car on the road, the drone in the air); there the picture moves and he does not take a step.
   glide: seconds from the line before. stop: also where the page comes to rest when people scroll by themselves. */
const RIDE = new Set(['stem2', 'stem4', 'drone3', 'drone4']), HOLD = { foc1: .12, ring1: .26, uni1: roadP(-3.6) }; STREET.forEach((x, i) => { if (i) HOLD['uni' + (i + 1)] = roadP(x - 4); });
for (const id in PLAN) { const l = PLAN[id], mid = (l.way[0] + (l.way.length > 1 ? l.way.at(-1)[1] : l.way[0])) / 2; l.stop = HOLD[id] ?? l.still ?? mid; l.still ??= l.stop; delete l.flow; if (!RIDE.has(id)) { l.way = [l.stop]; if (id !== 'hero1') delete l.out; } if (/^uni[2-5]/.test(id)) l.glide = 4.3; }
PLAN.hero1.stop = PLAN.hero1.still = 0; PLAN.hero1.way = [0]; PLAN.hero1.cue = []; PLAN.foc2.out = [.78, 1.2]; // then the game is theirs
PLAN.open1.cue = [['خدوا', 'ticket', true]]; PLAN.open2.arrive = 'soft'; PLAN.open7.arrive = 'wc'; PLAN.open10.arrive = 'gate'; PLAN.open10.end = true; for (let i = 1; i < 10; i++) PLAN['open' + i].rest = .25;

/* The recordings we already have, one per chapter: heard before the first line of the chapter until that line gets its own recording. Each row: [word, place in the recording, ...]. cut: stop there. */
export const INTRO = {
  hero: { say: [['', 0, 'مرحبا! أنا نُقطة، ورح آخدكم بجولة بجامعة الحسين التقنية. يلا!', "Hello! I'm Noqta, and I'm taking you on a tour of Al Hussein Technical University. Let's go!"]],
    move: [['', 0, 'wave', 'rest', 1], ['أنا', .15, 'self', 'rest', 0], ['ورح', .29, 'open', 'rest', 0], ['بجامعة', .5, 'open', 'open', 0], ['يلا', .85, 'beckon', 'rest', 1]] },
  uni: { say: [['', 0, 'جامعتنا من مبادرات مؤسسة ولي العهد، والتعلّم فيها مبني على المشاريع.', 'Our university is a Crown Prince Foundation initiative, and learning here is built on projects.'],
      ['', .285, 'فيها أربع كليات: الهندسة التكنولوجية، والحاسوب والمعلوماتية، وهندسة البيئة المبنية، والعلوم الاجتماعية والأساسية.', 'It has four schools: Engineering Technology, Computing and Informatics, Built Environment Engineering, and Social and Basic Sciences.'],
      ['هون', .746, 'هون الفكرة ما بتضلّ على الورق. بنصمّم، وبنبني، وبنجرّب.', 'Here an idea does not stay on paper. We design, we build, we test.']],
    move: [['', 0, 'self', 'side', 1], ['', .05, 'open', 'side', 0], ['', .11, 'open', 'open', 0], ['', .16, 'think', 'rest', 0], ['', .21, 'open', 'open', 0], ['', .285, 'n4', 'rest', 0], ['', .363, 'n1', 'rest', 0], ['', .435, 'n2', 'rest', 0], ['', .519, 'n3', 'rest', 0], ['', .614, 'n4', 'rest', 0], ['هون', .746, 'point', 'rest', 0], ['الورق', .82, 'open', 'open', 0], ['بنصمّم', .861, 'n1', 'rest', 0], ['وبنبني', .903, 'n2', 'rest', 0], ['وبنجرّب', .943, 'n3', 'rest', 1]], cut: .283 },
  stem: { say: [['', 0, 'هاي سيارة الـ STEM! طلاب السنة الأولى بيبنوها بإيديهم، وبيطلعوا فيها عالطريق!', 'This is the STEM car! First-year students build it with their own hands and take it out on the road!']],
    move: [['', 0, 'point', 'rest', 1], ['طلاب', .28, 'open', 'open', 0], ['بيبنوها', .46, 'fist', 'fist', 0], ['وبيطلعوا', .66, 'side', 'rest', 1], ['عالطريق', .79, 'up', 'up', 1]] },
  drone: { say: [['', 0, 'تخيّلوا! إنتو كطلاب بتقدروا تبنوا درون بمختبر الدرونز اللي عنّا بالجامعة.', 'Imagine! As students you can build a drone in our own drone lab.']],
    move: [['', 0, 'think', 'rest', 0], ['إنتو', .17, 'point', 'rest', 1], ['تبنوا', .43, 'open', 'open', 0], ['بمختبر', .57, 'side', 'rest', 1], ['بالجامعة', .81, 'up', 'side', 1]] },
  ring: { on: 'ring1', say: [['', 0, 'وهاي روبوتات السومو! الـ Hackerspace بينظّم مسابقاتها، وفي مسابقات على مستوى الأردن كله.', 'And these are the sumo robots! The Hackerspace runs the competitions, and some are for all of Jordan.'], ['واللي', .715, 'واللي بيطلع برّا الحلبة، بيخسر!', 'And whoever leaves the ring loses!']],
    move: [['', 0, 'open', 'rest', 1], ['الهاكر', .2, 'side', 'rest', 0], ['وفي', .44, 'open', 'open', 0], ['واللي', .715, 'fist', 'fist', 0], ['بيخسر', .875, 'up', 'up', 1]] },
  design: { say: [['', 0, 'وبالـ Engineering Design، كل فريق بيبني فكرته بإيده.', 'In Engineering Design, every team builds its own idea by hand.']],
    move: [['', 0, 'think', 'rest', 0], ['كل', .39, 'open', 'open', 0], ['بإيده', .755, 'n1', 'rest', 1]] },
  clubs: { say: [['', 0, 'وبعد المحاضرات؟ برمجة، وموسيقى، وأفلام، وشطرنج.', 'And after lectures? Coding, music, films and chess.'], ['اختاروا', .75, 'اختاروا اللي بيشبهكم.', 'Pick the one that feels like you.']],
    move: [['', 0, 'think', 'rest', 0], ['برمجة', .276, 'n1', 'rest', 1], ['وموسيقى', .377, 'n2', 'rest', 1], ['وأفلام', .5, 'n3', 'rest', 1], ['وشطرنج', .614, 'n4', 'rest', 1], ['اختاروا', .75, 'open', 'open', 1]] },
  world: { say: [['', 0, 'وبالأسبوع الدولي، العالم كله بيجي لعنّا.', 'And in International Week, the whole world comes to us.']],
    move: [['', 0, 'wave', 'rest', 1], ['العالم', .39, 'open', 'open', 0], ['بيجي', .64, 'beckon', 'open', 1]] },
  openday: { on: 'open10', say: [['', 0, 'وباليوم المفتوح، الأبواب إلكم! البوثات، والمسرح، وقهوتكم من أسطرلاب.', 'And on Open Day, the doors are yours! The booths, the theater, and your coffee from Astrolabe.'], ['وما', .565, 'وما تنسوا تحكوا مع الدكاترة، وتستفسروا أكتر عن التخصصات اللي بتهمّكم!', 'And do not forget to talk to the professors and ask more about the majors you care about!']],
    move: [['', 0, 'wave', 'rest', 1], ['الأبواب', .125, 'open', 'open', 1], ['البوثات', .254, 'point', 'rest', 0], ['والمسرح', .33, 'side', 'rest', 0], ['وقهوتكم', .4, 'open', 'rest', 1], ['وما', .565, 'n1', 'rest', 0], ['وتستفسروا', .71, 'open', 'open', 0], ['بتهمّكم', .9, 'up', 'up', 1]], cut: .555 },
};
