import { CefrLevelId } from "./navigation";
import { YLE_VOCAB_THEMES } from "./yleBank";

export interface VocabWordItem {
  word: string;
  pos: string; // n., v., adj., phr.
  ipa: string;
  emoji: string;
  clue: string;
  viHint: string;
  sentence: string; // Đặt từ khóa trong [ngoặc vuông]
  collocation?: string;
}

export interface VocabTopicPack {
  id: string;
  level: CefrLevelId;
  titleEn: string;
  titleVi: string;
  icon: string;
  words: VocabWordItem[];
}

export interface PhonicsRulePack {
  id: string;
  level: CefrLevelId;
  title: string;
  focusBadge: string;
  tipEn: string;
  tipVi: string;
  pairs: Array<{
    soundA: string;
    wordA: string;
    ipaA: string;
    soundB: string;
    wordB: string;
    ipaB: string;
    quizSentence: string;
    correctWord: string;
  }>;
}

export interface WordChunkItem {
  id: string;
  level: CefrLevelId;
  chunk: string;
  category: "Collocation" | "Preposition Phrase" | "Phrasal Verb";
  meaningEn: string;
  meaningVi: string;
  watchOut: string;
  question: string; // Câu có _____
  options: [string, string, string];
  answer: string;
}

const THEME_ICONS: Record<string, string> = {
  animals: "🐾",
  body: "🦴",
  clothes: "👕",
  food: "🍎",
  family: "👨‍👩‍👧‍👦",
  health: "🩺",
  home: "🏠",
  places: "🗺️",
  sports: "⚽",
  time: "⏰",
  transport: "🚀",
  weather: "🌈",
  work: "👩‍🚀",
  world: "🌍",
};

const WORD_ENRICH_MAP: Record<
  string,
  { ipa?: string; pos?: string; emoji?: string; vi?: string; col?: string }
> = {
  crocodile: { ipa: "/ˈkrɒk.ə.daɪl/", pos: "n.", emoji: "🐊", vi: "cá sấu", col: "a green crocodile" },
  elephant: { ipa: "/ˈel.ɪ.fənt/", pos: "n.", emoji: "🐘", vi: "con voi", col: "a huge elephant" },
  giraffe: { ipa: "/dʒɪˈrɑːf/", pos: "n.", emoji: "🦒", vi: "hươu cao cổ", col: "a tall giraffe" },
  hippo: { ipa: "/ˈhɪp.əʊ/", pos: "n.", emoji: "🦛", vi: "hà mã", col: "swim in the river" },
  dolphin: { ipa: "/ˈdɒl.fɪn/", pos: "n.", emoji: "🐬", vi: "cá heo", col: "a friendly dolphin" },
  kangaroo: { ipa: "/ˌkæŋ.ɡəˈruː/", pos: "n.", emoji: "🦘", vi: "chuột túi", col: "jump very far" },
  penguin: { ipa: "/ˈpeŋ.ɡwɪn/", pos: "n.", emoji: "🐧", vi: "chim cánh cụt", col: "walk on the ice" },
  butterfly: { ipa: "/ˈbʌt.ə.flaɪ/", pos: "n.", emoji: "🦋", vi: "con bướm", col: "colorful wings" },
  dinosaur: { ipa: "/ˈdaɪ.nə.sɔːr/", pos: "n.", emoji: "🦕", vi: "khủng long", col: "dinosaur skeleton" },
  octopus: { ipa: "/ˈɒk.tə.pəs/", pos: "n.", emoji: "🐙", vi: "bạch tuộc", col: "eight long arms" },
  watermelon: { ipa: "/ˈwɔː.təˌmel.ən/", pos: "n.", emoji: "🍉", vi: "dưa hấu", col: "a slice of watermelon" },
  pineapple: { ipa: "/ˈpaɪnˌæp.əl/", pos: "n.", emoji: "🍍", vi: "quả dứa", col: "fresh pineapple juice" },
  pancake: { ipa: "/ˈpæn.keɪk/", pos: "n.", emoji: "🥞", vi: "bánh kếp", col: "make pancakes" },
  sandwich: { ipa: "/ˈsæn.wɪdʒ/", pos: "n.", emoji: "🥪", vi: "bánh mì kẹp", col: "a cheese sandwich" },
  chopsticks: { ipa: "/ˈtʃɒp.stɪks/", pos: "n.", emoji: "🥢", vi: "đôi đũa", col: "eat with chopsticks" },
  strawberry: { ipa: "/ˈstrɔː.bər.i/", pos: "n.", emoji: "🍓", vi: "dâu tây", col: "strawberry jam" },
};

// ============================================================================
// KHU VỰC DÁN JSON TỪ SÁCH GIÁO TRÌNH (Fun for..., Get Ready for..., KET...)
// Bạn chỉ cần dán thêm các object VocabTopicPack vào mảng này!
// ============================================================================
export const TEXTBOOK_IMPORTED_TOPICS: VocabTopicPack[] = [
  {
    id: "ket-travel-airport",
    level: "ket",
    titleEn: "Travel, Airport & Holidays",
    titleVi: "Du lịch & Sân bay (KET A2)",
    icon: "✈️",
    words: [
      {
        word: "boarding pass",
        pos: "n.",
        ipa: "/ˈbɔː.dɪŋ ˌpɑːs/",
        emoji: "🎫",
        clue: "A card that a passenger must show before getting on an airplane",
        viHint: "thẻ lên máy bay",
        sentence: "Please show your passport and [boarding pass] at Gate 14.",
        collocation: "show your boarding pass",
      },
      {
        word: "luggage",
        pos: "n. (uncountable)",
        ipa: "/ˈlʌɡ.ɪdʒ/",
        emoji: "🧳",
        clue: "Bags and suitcases that you take with you on a trip",
        viHint: "hành lý (không đếm được)",
        sentence: "Passengers can take one small piece of hand [luggage] onto the plane.",
        collocation: "heavy luggage / hand luggage",
      },
      {
        word: "delayed",
        pos: "adj.",
        ipa: "/dɪˈleɪd/",
        emoji: "⏳",
        clue: "Happening later than planned because of bad weather or traffic",
        viHint: "bị hoãn, trễ chuyến",
        sentence: "Our flight to London was [delayed] by two hours because of thick fog.",
        collocation: "be delayed by...",
      },
      {
        word: "guidebook",
        pos: "n.",
        ipa: "/ˈɡaɪd.bʊk/",
        emoji: "📕",
        clue: "A book for tourists that gives information about a city or country",
        viHint: "sách hướng dẫn du lịch",
        sentence: "Dad bought a [guidebook] to read about the best museums in Rome.",
        collocation: "read a guidebook",
      },
      {
        word: "receptionist",
        pos: "n.",
        ipa: "/rɪˈsep.ʃən.ɪst/",
        emoji: "🛎️",
        clue: "A person who welcomes guests and gives room keys at a hotel",
        viHint: "nhân viên lễ tân",
        sentence: "Ask the hotel [receptionist] what time breakfast starts tomorrow.",
        collocation: "ask the receptionist",
      },
      {
        word: "souvenir",
        pos: "n.",
        ipa: "/ˌsuː.vənˈɪər/",
        emoji: "🎁",
        clue: "Something special you buy on holiday to remember a place",
        viHint: "quà lưu niệm",
        sentence: "I bought a small model tower as a [souvenir] for my best friend.",
        collocation: "buy a souvenir",
      },
      {
        word: "accommodation",
        pos: "n.",
        ipa: "/əˌkɒm.əˈdeɪ.ʃən/",
        emoji: "🏨",
        clue: "A place to stay when traveling, such as a hotel or guest house",
        viHint: "chỗ ở, nơi lưu trú",
        sentence: "The price of the summer camp includes meals and [accommodation].",
        collocation: "book accommodation",
      },
      {
        word: "sightseeing",
        pos: "n.",
        ipa: "/ˈsaɪtˌsiː.ɪŋ/",
        emoji: "📸",
        clue: "Visiting famous castles, bridges, and interesting places as a tourist",
        viHint: "ngắm cảnh, tham quan",
        sentence: "We went [sightseeing] on an open-top bus around the capital city.",
        collocation: "go sightseeing",
      },
    ],
  },
  {
    id: "ket-school-tech",
    level: "ket",
    titleEn: "School Life & Digital Tech",
    titleVi: "Trường học & Công nghệ (KET A2)",
    icon: "💻",
    words: [
      {
        word: "exhibition",
        pos: "n.",
        ipa: "/ˌek.sɪˈbɪʃ.ən/",
        emoji: "🖼️",
        clue: "A public show of paintings, photographs, or science models",
        viHint: "triển lãm",
        sentence: "Entry to the robot [exhibition] is free for students under sixteen.",
        collocation: "visit an exhibition",
      },
      {
        word: "download",
        pos: "v.",
        ipa: "/ˌdaʊnˈləʊd/",
        emoji: "⬇️",
        clue: "To copy a file, song, or app from the internet onto your device",
        viHint: "tải xuống",
        sentence: "Students can [download] the practice worksheet from the school website.",
        collocation: "download an app / file",
      },
      {
        word: "experiment",
        pos: "n.",
        ipa: "/ɪkˈsper.ɪ.mənt/",
        emoji: "🧪",
        clue: "A scientific test you do in a lab to see what happens",
        viHint: "thí nghiệm khoa học",
        sentence: "We did an exciting chemistry [experiment] in our science lesson today.",
        collocation: "do an experiment",
      },
      {
        word: "headteacher",
        pos: "n.",
        ipa: "/ˌhedˈtiː.tʃər/",
        emoji: "🎓",
        clue: "The person who is in charge of a whole school",
        viHint: "hiệu trưởng",
        sentence: "The [headteacher] congratulated our football team in morning assembly.",
        collocation: "speak to the headteacher",
      },
      {
        word: "borrow",
        pos: "v.",
        ipa: "/ˈbɒr.əʊ/",
        emoji: "📚",
        clue: "To take and use something belonging to someone else and return it later",
        viHint: "mượn",
        sentence: "You can [borrow] up to three English storybooks from the school library.",
        collocation: "borrow a book from...",
      },
      {
        word: "competition",
        pos: "n.",
        ipa: "/ˌkɒm.pəˈtɪʃ.ən/",
        emoji: "🏆",
        clue: "An event or contest in which people try to win a prize",
        viHint: "cuộc thi",
        sentence: "Anna won first prize in the school poster design [competition].",
        collocation: "enter / win a competition",
      },
      {
        word: "timetable",
        pos: "n.",
        ipa: "/ˈtaɪmˌteɪ.bəl/",
        emoji: "📅",
        clue: "A list showing the times of school lessons or buses and trains",
        viHint: "thời khóa biểu, lịch trình",
        sentence: "Check the class [timetable] to see when we have music and PE.",
        collocation: "school timetable",
      },
      {
        word: "equipment",
        pos: "n. (uncountable)",
        ipa: "/ɪˈkwɪp.mənt/",
        emoji: "🏸",
        clue: "The special tools or items needed for a sport or activity",
        viHint: "trang thiết bị",
        sentence: "The sports centre provides all the rackets and safety [equipment].",
        collocation: "sports equipment",
      },
    ],
  },
];

export function getVocabTopicsForLevel(level: CefrLevelId): VocabTopicPack[] {
  const customPacks = TEXTBOOK_IMPORTED_TOPICS.filter((p) => p.level === level);

  if (level === "ket") {
    return customPacks;
  }

  const ylePacks: VocabTopicPack[] = YLE_VOCAB_THEMES.map((theme) => {
    const icon = THEME_ICONS[theme.id] || "📘";
    const levelWords = theme.words.filter((w) => w.level === level);
    return {
      id: `${level}-${theme.id}`,
      level,
      titleEn: theme.labelEn,
      titleVi: theme.labelVi,
      icon,
      words: levelWords.map((item) => {
        const meta = WORD_ENRICH_MAP[item.word.toLowerCase()];
        return {
          word: item.word,
          pos: meta?.pos || "vocab",
          ipa: meta?.ipa || `/${item.word.toLowerCase()}/`,
          emoji: meta?.emoji || icon,
          clue: item.clue,
          viHint: meta?.vi || "Từ vựng trọng tâm Cambridge YLE",
          sentence: item.sentence,
          collocation: meta?.col,
        };
      }),
    };
  }).filter((pack) => pack.words.length > 0);

  return [...customPacks, ...ylePacks];
}

// ============================================================================
// DỮ LIỆU SUBPAGE 1.2: PHONICS & SOUND CONTRAST (4 CẤP ĐỘ)
// ============================================================================
export const PHONICS_PACKS: PhonicsRulePack[] = [
  {
    id: "ph-starters",
    level: "starters",
    title: "Short /ɪ/ vs. Long /iː/ & Initial Consonants",
    focusBadge: "Vowel Length & Clear Endings",
    tipEn: "Smile wide and stretch your voice for long /iː/ (sheep, feet). Keep your mouth relaxed and quick for short /ɪ/ (ship, fish)!",
    tipVi: "Mở rộng miệng kéo dài hơi với âm /iː/ (sheep, feet) và bật ngắn gọn với âm /ɪ/ (ship, sit).",
    pairs: [
      {
        soundA: "/ɪ/ (short)",
        wordA: "ship",
        ipaA: "/ʃɪp/",
        soundB: "/iː/ (long)",
        wordB: "sheep",
        ipaB: "/ʃiːp/",
        quizSentence: "Three white _____ are eating green grass on the farm.",
        correctWord: "sheep",
      },
      {
        soundA: "/ɪ/ (short)",
        wordA: "sit",
        ipaA: "/sɪt/",
        soundB: "/iː/ (long)",
        wordB: "seat",
        ipaB: "/siːt/",
        quizSentence: "Please _____ down on the blue chair next to the window.",
        correctWord: "sit",
      },
      {
        soundA: "/b/ (voiced)",
        wordA: "bear",
        ipaA: "/beər/",
        soundB: "/p/ (puff of air)",
        wordB: "pear",
        ipaB: "/peər/",
        quizSentence: "Would you like a sweet yellow _____ in your lunchbox?",
        correctWord: "pear",
      },
    ],
  },
  {
    id: "ph-movers",
    level: "movers",
    title: "Past Simple '-ed' Endings (/t/, /d/, /ɪd/)",
    focusBadge: " Movers Past Tense Pronunciation",
    tipEn: "Only add an extra syllable /ɪd/ after 't' or 'd' (wanted, needed, skated). Never say 'walk-ed'—say /wɔːkt/!",
    tipVi: "Chỉ đọc thành /ɪd/ sau âm 't' hoặc 'd' (wanted, skated). Với jumped, washed, đọc gọn âm /t/ ở cuối!",
    pairs: [
      {
        soundA: "-ed = /t/",
        wordA: "jumped",
        ipaA: "/dʒʌmpt/",
        soundB: "-ed = /ɪd/",
        wordB: "skated",
        ipaB: "/ˈskeɪ.tɪd/",
        quizSentence: "A friendly dolphin _____ high out of the blue waves.",
        correctWord: "jumped",
      },
      {
        soundA: "-ed = /d/",
        wordA: "played",
        ipaA: "/pleɪd/",
        soundB: "-ed = /ɪd/",
        wordB: "painted",
        ipaB: "/ˈpeɪn.tɪd/",
        quizSentence: "Daisy _____ a colorful rainbow in art class yesterday.",
        correctWord: "painted",
      },
      {
        soundA: "/ʃ/ (sh)",
        wordA: "shark",
        ipaA: "/ʃɑːk/",
        soundB: "/s/ (s)",
        wordB: "sock",
        ipaB: "/sɒk/",
        quizSentence: "A huge grey _____ swims very fast in the deep ocean.",
        correctWord: "shark",
      },
    ],
  },
  {
    id: "ph-flyers",
    level: "flyers",
    title: "Silent Letters & Tricky 'th' /θ/ Sounds",
    focusBadge: "Flyers Spelling & Silent Consonants",
    tipEn: "Many Flyers words hide silent letters in spelling: 'k' in knee, 't' in castle, and 'w' in write!",
    tipVi: "Chú ý các chữ cái câm rất hay gặp trong bài thi viết chính tả Flyers: knee (câm k), castle (câm t), island (câm s).",
    pairs: [
      {
        soundA: "Silent 't'",
        wordA: "castle",
        ipaA: "/ˈkɑː.səl/",
        soundB: "Silent 's'",
        wordB: "island",
        ipaB: "/ˈaɪ.lənd/",
        quizSentence: "The king and queen lived in an old stone _____ on the hill.",
        correctWord: "castle",
      },
      {
        soundA: "Silent 'k'",
        wordA: "knee",
        ipaA: "/niː/",
        soundB: "/n/ normal",
        wordB: "neck",
        ipaB: "/nek/",
        quizSentence: "Jack fell off his bicycle and hurt his left _____.",
        correctWord: "knee",
      },
      {
        soundA: "/θ/ (tongue between teeth)",
        wordA: "three",
        ipaA: "/θriː/",
        soundB: "/t/ (tongue behind teeth)",
        wordB: "tree",
        ipaB: "/triː/",
        quizSentence: "Look! A monkey is climbing up that tall green _____.",
        correctWord: "tree",
      },
    ],
  },
  {
    id: "ph-ket",
    level: "ket",
    title: "Word Stress & Silent Letters in A2 Key",
    focusBadge: "KET Listening Spelling Traps",
    tipEn: "In KET Listening Part 2, examiners test tricky double letters and silent letters like 'p' in receipt and 'h' in exhibition!",
    tipVi: "Trong KET Listening Part 2, đề thi thường bẫy chính tả các từ có phụ âm đôi hoặc âm câm như receipt, accommodation, photographer.",
    pairs: [
      {
        soundA: "Stress 2nd syllable",
        wordA: "photographer",
        ipaA: "/fəˈtɒɡ.rə.fər/",
        soundB: "Stress 1st syllable",
        wordB: "photograph",
        ipaB: "/ˈfəʊ.tə.ɡrɑːf/",
        quizSentence: "A professional _____ came to take pictures of our school team.",
        correctWord: "photographer",
      },
      {
        soundA: "Silent 'p'",
        wordA: "receipt",
        ipaA: "/rɪˈsiːt/",
        soundB: "/p/ pronounced",
        wordB: "recipe",
        ipaB: "/ˈres.ɪ.pi/",
        quizSentence: "Keep your paper _____ in case you want to return the jacket to the shop.",
        correctWord: "receipt",
      },
      {
        soundA: "Stress 1st: DE-sert",
        wordA: "desert",
        ipaA: "/ˈdez.ət/",
        soundB: "Stress 2nd: des-SERT",
        wordB: "dessert",
        ipaB: "/dɪˈzɜːt/",
        quizSentence: "For _____, we had chocolate ice cream and fresh strawberries.",
        correctWord: "dessert",
      },
    ],
  },
];

// ============================================================================
// DỮ LIỆU SUBPAGE 1.3: WORD CHUNKS & COLLOCATIONS (4 CẤP ĐỘ)
// ============================================================================
export const WORD_CHUNKS_BANK: WordChunkItem[] = [
  // STARTERS
  {
    id: "ch-st-1",
    level: "starters",
    chunk: "listen to music",
    category: "Preposition Phrase",
    meaningEn: "Pay attention to songs or sounds",
    meaningVi: "nghe nhạc (luôn có giới từ 'to')",
    watchOut: "Don't say 'I listen music' — always add 'to'!",
    question: "Grandpa likes to sit in his armchair and listen _____ the radio.",
    options: ["to", "at", "on"],
    answer: "to",
  },
  {
    id: "ch-st-2",
    level: "starters",
    chunk: "in the morning / afternoon",
    category: "Preposition Phrase",
    meaningEn: "During the early or middle part of the day",
    meaningVi: "vào buổi sáng / buổi chiều",
    watchOut: "Use 'in the morning', NOT 'on the morning' (but say 'at night').",
    question: "We have English and Art lessons _____ the morning.",
    options: ["on", "in", "at"],
    answer: "in",
  },
  {
    id: "ch-st-3",
    level: "starters",
    chunk: "ride a bike / horse",
    category: "Collocation",
    meaningEn: "Sit on and control a bicycle or a horse",
    meaningVi: "đi xe đạp / cưỡi ngựa",
    watchOut: "Use 'ride' for a bike/motorbike/horse, and 'drive' for a car/bus/lorry.",
    question: "Can your little brother _____ a bicycle without help?",
    options: ["drive", "ride", "fly"],
    answer: "ride",
  },
  {
    id: "ch-st-4",
    level: "starters",
    chunk: "put on your jacket",
    category: "Phrasal Verb",
    meaningEn: "Place clothes or shoes on your body",
    meaningVi: "mặc (áo khoác) vào / đội vào",
    watchOut: "Opposite of 'take off'.",
    question: "It is windy outside! Please _____ on your warm jacket.",
    options: ["put", "make", "do"],
    answer: "put",
  },

  // MOVERS
  {
    id: "ch-mv-1",
    level: "movers",
    chunk: "be good at + V-ing",
    category: "Preposition Phrase",
    meaningEn: "Able to do something very well",
    meaningVi: "giỏi về việc gì đó",
    watchOut: "Use 'good AT' (not 'good in') + verb-ing!",
    question: "Daisy is very good _____ playing table tennis and badminton.",
    options: ["in", "on", "at"],
    answer: "at",
  },
  {
    id: "ch-mv-2",
    level: "movers",
    chunk: "have a headache / toothache",
    category: "Collocation",
    meaningEn: "Feel pain in your head or tooth",
    meaningVi: "bị đau đầu / đau răng",
    watchOut: "Remember the article 'a': have a headache, have a temperature, catch a cold.",
    question: "Charlie couldn't eat his lunch because he _____ a terrible toothache.",
    options: ["did", "had", "made"],
    answer: "had",
  },
  {
    id: "ch-mv-3",
    level: "movers",
    chunk: "go for a walk / swim",
    category: "Collocation",
    meaningEn: "Leave home for a short walk or swim for pleasure",
    meaningVi: "đi dạo / đi bơi",
    watchOut: "Say 'go for a walk' or 'go swimming', never 'go to walk'.",
    question: "After dinner, our family went _____ a quiet walk along the beach.",
    options: ["to", "for", "with"],
    answer: "for",
  },
  {
    id: "ch-mv-4",
    level: "movers",
    chunk: "be afraid of",
    category: "Preposition Phrase",
    meaningEn: "Feeling scared or frightened of something",
    meaningVi: "sợ cái gì đó",
    watchOut: "Say 'I am afraid OF spiders', NOT 'I afraid with spiders'.",
    question: "My little cousin is afraid _____ big spiders and dark caves.",
    options: ["of", "with", "about"],
    answer: "of",
  },

  // FLYERS
  {
    id: "ch-fl-1",
    level: "flyers",
    chunk: "be made of (wood / plastic)",
    category: "Preposition Phrase",
    meaningEn: "Built or produced from a specific material",
    meaningVi: "được làm bằng chất liệu gì",
    watchOut: "Don't forget 'is/are made OF' when you can still see the material.",
    question: "These warm winter gloves are made _____ soft sheep's wool.",
    options: ["by", "of", "in"],
    answer: "of",
  },
  {
    id: "ch-fl-2",
    level: "flyers",
    chunk: "look after",
    category: "Phrasal Verb",
    meaningEn: "Take care of a person, pet, or plant",
    meaningVi: "chăm sóc, trông nom",
    watchOut: "'Look for' = try to find; 'Look after' = take care of!",
    question: "Could you _____ after our puppy while we visit our grandparents?",
    options: ["look", "watch", "see"],
    answer: "look",
  },
  {
    id: "ch-fl-3",
    level: "flyers",
    chunk: "find out",
    category: "Phrasal Verb",
    meaningEn: "Discover a fact or piece of information",
    meaningVi: "tìm ra, khám phá ra thông tin",
    watchOut: "Used in Flyers Reading Cloze when someone checks a timetable or website.",
    question: "Let's check the museum website to find _____ what time it opens.",
    options: ["up", "out", "off"],
    answer: "out",
  },
  {
    id: "ch-fl-4",
    level: "flyers",
    chunk: "on your own / by yourself",
    category: "Preposition Phrase",
    meaningEn: "Alone or without help from anyone else",
    meaningVi: "tự mình làm, một mình",
    watchOut: "Say 'ON my own', not 'in my own'.",
    question: "Holly baked this delicious strawberry cake all _____ her own!",
    options: ["in", "with", "on"],
    answer: "on",
  },

  // KET (A2)
  {
    id: "ch-ket-1",
    level: "ket",
    chunk: "be interested in + V-ing",
    category: "Preposition Phrase",
    meaningEn: "Wanting to learn more about or do something",
    meaningVi: "quan tâm, hứng thú với...",
    watchOut: "Always use '-ed' for people (interested IN), not 'interesting in'!",
    question: "Are you interested _____ joining our school photography club this term?",
    options: ["on", "in", "at"],
    answer: "in",
  },
  {
    id: "ch-ket-2",
    level: "ket",
    chunk: "make a mistake / decision",
    category: "Collocation",
    meaningEn: "Do something wrong by accident / choose what to do",
    meaningVi: "mắc lỗi / đưa ra quyết định",
    watchOut: "We DO homework/exercises, but we MAKE a mistake / a noise / friends!",
    question: "Don't worry if you _____ a mistake when speaking English in class.",
    options: ["do", "make", "take"],
    answer: "make",
  },
  {
    id: "ch-ket-3",
    level: "ket",
    chunk: "look forward to + V-ing",
    category: "Phrasal Verb",
    meaningEn: "Feel happy and excited about something that is going to happen",
    meaningVi: "mong đợi điều gì (dùng kết thúc Email KET Part 6)",
    watchOut: "After 'look forward to', always use a NOUN or V-ING (hearing from you)!",
    question: "I really look forward to _____ you at the summer camp next month!",
    options: ["see", "seeing", "saw"],
    answer: "seeing",
  },
  {
    id: "ch-ket-4",
    level: "ket",
    chunk: "keen on + V-ing / noun",
    category: "Preposition Phrase",
    meaningEn: "Very enthusiastic about or fond of something",
    meaningVi: "yêu thích, say mê (rất hay gặp trong KET Reading Part 2)",
    watchOut: "'Keen ON' = 'fond OF' = 'interested IN'.",
    question: "Leo isn't very keen _____ watching horror films late at night.",
    options: ["on", "in", "for"],
    answer: "on",
  },
];