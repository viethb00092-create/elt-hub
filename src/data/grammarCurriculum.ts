import { CefrLevelId } from "./navigation";
import { YLE_GRAMMAR_BANKS } from "./yleBank";

export interface GrammarGuideItem {
  id: string;
  level: CefrLevelId;
  title: string;
  badge: string;
  summaryVi: string;
  formulas: {
    positive: string;
    negative: string;
    question: string;
  };
  signalWords: string[];
  examples: string[];
  watchOut: string;
  miniCheck: {
    question: string;
    options: [string, string, string];
    answer: string;
  };
}

export interface SentenceBuilderItem {
  id: string;
  level: CefrLevelId;
  grammarPoint: string;
  viPrompt: string;
  targetSentence: string;
  hint: string;
}

export interface ErrorDetectiveItem {
  id: string;
  level: CefrLevelId;
  grammarPoint: string;
  tokens: string[]; // Các từ tách rời của câu có chứa 1 từ sai
  wrongIndex: number; // Vị trí từ sai (bắt đầu từ 0)
  options: [string, string, string]; // 3 phương án sửa cho từ sai đó
  correctFix: string;
  explanation: string;
}

export interface GrammarQuizItem {
  id: string;
  level: CefrLevelId;
  topic: string;
  question: string;
  options: [string, string, string];
  correct: "A" | "B" | "C";
  explanation: string;
}

// ============================================================================
// 2.1 VISUAL GRAMMAR GUIDES (4 CẤP ĐỘ)
// ============================================================================
export const GRAMMAR_GUIDES_BANK: GrammarGuideItem[] = [
  // STARTERS
  {
    id: "gg-st-1",
    level: "starters",
    title: "Present Continuous (Actions Happening Now)",
    badge: "Starters Core Tense",
    summaryVi: "Diễn tả hành động đang diễn ra ngay lúc nói hoặc trong bức tranh.",
    formulas: {
      positive: "I am / He-She-It is / We-You-They are + V-ing",
      negative: "S + am / is / are + not + V-ing",
      question: "Am / Is / Are + S + V-ing?",
    },
    signalWords: ["now", "right now", "at the moment", "Look!", "Listen!"],
    examples: [
      "Look! The monkey is eating a yellow banana.",
      "The children are playing football in the playground.",
    ],
    watchOut:
      "Double the final consonant for short 1-syllable verbs: swim → swimming, sit → sitting, run → running!",
    miniCheck: {
      question: "Look at the hippo! It _____ in the muddy lake.",
      options: ["swim", "swimming", "is swimming"],
      answer: "is swimming",
    },
  },
  {
    id: "gg-st-2",
    level: "starters",
    title: "Have got / Has got & Irregular Plurals",
    badge: "Possession & Nouns",
    summaryVi: "Nói về sự sở hữu, đặc điểm ngoại hình và danh từ số nhiều bất quy tắc.",
    formulas: {
      positive: "I/You/We/They have got · He/She/It has got",
      negative: "S + haven't got / hasn't got",
      question: "Have / Has + S + got ...?",
    },
    signalWords: ["child → children", "mouse → mice", "foot → feet", "tooth → teeth", "fish → fish"],
    examples: [
      "A giraffe has got a very long neck.",
      "Pat has got three white mice in a small box.",
    ],
    watchOut:
      "Never add '-s' to irregular plurals! Say 'two children' and 'six mice' (NOT childrens or mouses).",
    miniCheck: {
      question: "_____ your sister got curly brown hair?",
      options: ["Have", "Has", "Is"],
      answer: "Has",
    },
  },

  // MOVERS
  {
    id: "gg-mv-1",
    level: "movers",
    title: "Past Simple (Regular & Irregular Verbs)",
    badge: "Movers Storytelling Tense",
    summaryVi: "Kể lại sự việc đã xảy ra và kết thúc trong quá khứ.",
    formulas: {
      positive: "S + V-ed / V2 (went, saw, ate, bought...)",
      negative: "S + didn't + V (base form)",
      question: "Did + S + V (base form)?",
    },
    signalWords: ["yesterday", "last weekend", "last night", "two days ago"],
    examples: [
      "We went to the funfair with our cousins yesterday.",
      "Daisy didn't go to school because she had a headache.",
    ],
    watchOut:
      "After 'Did' or 'didn't', ALWAYS return the verb to base form: 'Did you see...?' (NOT 'Did you saw...?').",
    miniCheck: {
      question: "Charlie didn't _____ his homework last night.",
      options: ["finish", "finished", "finishing"],
      answer: "finish",
    },
  },
  {
    id: "gg-mv-2",
    level: "movers",
    title: "Comparatives & Superlatives",
    badge: "Comparing Things",
    summaryVi: "So sánh hơn và so sánh nhất của tính từ ngắn và dài.",
    formulas: {
      positive: "Short adj + -er + than · more + long adj + than",
      negative: "the + short adj + -est · the most + long adj",
      question: "good → better → the best · bad → worse → the worst",
    },
    signalWords: ["than", "much ... than", "in the world", "of all", "in my class"],
    examples: [
      "Whales are bigger than sharks.",
      "This is the most exciting comic book in the library!",
    ],
    watchOut:
      "Change '-y' to '-ier': happy → happier, sunny → sunnier, heavy → heavier!",
    miniCheck: {
      question: "Mount Everest is the _____ mountain in the world.",
      options: ["higher", "highest", "most high"],
      answer: "highest",
    },
  },

  // FLYERS
  {
    id: "gg-fl-1",
    level: "flyers",
    title: "Present Perfect (Experience & Recent Actions)",
    badge: "Flyers Core Tense",
    summaryVi: "Diễn tả trải nghiệm (ever/never) hoặc việc vừa mới xảy ra / chưa hoàn thành (just/already/yet).",
    formulas: {
      positive: "S + have / has + V3/ed (past participle)",
      negative: "S + haven't / hasn't + V3/ed (+ yet)",
      question: "Have / Has + S + (ever) + V3/ed?",
    },
    signalWords: ["already", "just", "yet", "ever", "never", "for", "since"],
    examples: [
      "Have you ever visited an ancient stone castle?",
      "Oliver has just eaten lunch, so he isn't hungry now.",
    ],
    watchOut:
      "Put 'yet' at the END of negative sentences and questions. Use Past Simple (NOT Present Perfect) when there is 'yesterday'!",
    miniCheck: {
      question: "I haven't packed my school rucksack _____.",
      options: ["just", "already", "yet"],
      answer: "yet",
    },
  },
  {
    id: "gg-fl-2",
    level: "flyers",
    title: "Past Continuous + 'When / While'",
    badge: "Interrupted Past Actions",
    summaryVi: "Một hành động đang diễn ra trong quá khứ thì có hành động khác cắt ngang.",
    formulas: {
      positive: "S + was / were + V-ing (long action)",
      negative: "when + S + V-ed / V2 (short interrupting action)",
      question: "What were you doing when it started to rain?",
    },
    signalWords: ["while", "when", "at 5 o'clock yesterday"],
    examples: [
      "I was walking through the forest when I saw a bright butterfly.",
      "While Mum was cooking dinner, the telephone rang.",
    ],
    watchOut:
      "Remember 'I/He/She/It WAS' + V-ing, and 'You/We/They WERE' + V-ing!",
    miniCheck: {
      question: "Helen and Katy _____ snowboarding when the storm began.",
      options: ["was", "were", "are"],
      answer: "were",
    },
  },

  // KET (A2)
  {
    id: "gg-ket-1",
    level: "ket",
    title: "Present & Past Simple Passive",
    badge: "KET Reading Cloze Favorite",
    summaryVi: "Câu bị động ở hiện tại đơn và quá khứ đơn (nhấn mạnh đối tượng chịu tác động).",
    formulas: {
      positive: "Present: am / is / are + V3/ed",
      negative: "Past: was / were + V3/ed",
      question: "Agent: ... + by + person / made of + material",
    },
    signalWords: ["by", "every year", "was built in...", "was written by..."],
    examples: [
      "The city science museum is visited by thousands of students every month.",
      "This stone railway bridge was built more than a century ago.",
    ],
    watchOut:
      "Check the time! If you see 'in 1995' or 'last week', choose WAS/WERE + V3 (not IS/ARE + V3).",
    miniCheck: {
      question: "These delicious chocolate biscuits _____ made in France.",
      options: ["is", "are", "was"],
      answer: "are",
    },
  },
  {
    id: "gg-ket-2",
    level: "ket",
    title: "Modals of Obligation: Mustn't vs. Don't Have To",
    badge: "KET Part 1 Signs & Notices",
    summaryVi: "Phân biệt 'Cấm không được làm' (mustn't) và 'Không cần thiết phải làm' (don't have to).",
    formulas: {
      positive: "must / have to + V (It is a rule / necessary)",
      negative: "mustn't + V (It is forbidden / against the rules!)",
      question: "don't / doesn't have to + V (Not necessary, optional)",
    },
    signalWords: ["No photography", "Free for under 12s", "Silence in library"],
    examples: [
      "Passengers mustn't leave their luggage unattended at the airport.",
      "Entry is free on Sundays, so students don't have to buy a ticket.",
    ],
    watchOut:
      "Exam Trap! 'Free entry' = You DON'T HAVE TO pay (NOT 'You mustn't pay').",
    miniCheck: {
      question: "Notice: 'Free racket hire!' → Players _____ bring their own rackets.",
      options: ["mustn't", "don't have to", "can't"],
      answer: "don't have to",
    },
  },
];

// ============================================================================
// 2.2 SENTENCE BUILDER (4 CẤP ĐỘ)
// ============================================================================
export const SENTENCE_BUILDER_BANK: SentenceBuilderItem[] = [
  // STARTERS
  {
    id: "sb-st-1",
    level: "starters",
    grammarPoint: "There is / There are",
    viPrompt: "Có ba quyển truyện trên kệ sách bằng gỗ.",
    targetSentence: "There are three storybooks on the wooden bookcase.",
    hint: "Start with 'There are' + number + plural noun + place.",
  },
  {
    id: "sb-st-2",
    level: "starters",
    grammarPoint: "Present Continuous",
    viPrompt: "Con khỉ vui nhộn đang trèo lên một cái cây cao.",
    targetSentence: "The funny monkey is climbing a tall tree.",
    hint: "Subject (The funny monkey) + is + V-ing + object.",
  },
  {
    id: "sb-st-3",
    level: "starters",
    grammarPoint: "Polite Requests (Would like)",
    viPrompt: "Bạn có muốn uống một chút nước chanh mát không?",
    targetSentence: "Would you like some cold lemonade?",
    hint: "Question form: Would + you + like + some ...?",
  },

  // MOVERS
  {
    id: "sb-mv-1",
    level: "movers",
    grammarPoint: "Past Simple",
    viPrompt: "Hôm qua gia đình chúng tôi đã đi thuyền ra một hòn đảo nhỏ.",
    targetSentence: "Yesterday our family sailed to a small island.",
    hint: "Time word + Subject + Past verb (sailed) + direction.",
  },
  {
    id: "sb-mv-2",
    level: "movers",
    grammarPoint: "Relative Clauses (who)",
    viPrompt: "Vicky là bạn nữ người mà đang mang đôi giày trượt màu hồng.",
    targetSentence: "Vicky is the girl who is wearing pink roller skates.",
    hint: "Use 'who' right after 'the girl' to connect the description.",
  },
  {
    id: "sb-mv-3",
    level: "movers",
    grammarPoint: "Comparatives",
    viPrompt: "Cá heo bơi nhanh hơn nhiều so với rùa cạn.",
    targetSentence: "Dolphins swim much faster than tortoises.",
    hint: "Subject + verb + much + comparative adverb + than + noun.",
  },

  // FLYERS
  {
    id: "sb-fl-1",
    level: "flyers",
    grammarPoint: "First Conditional",
    viPrompt: "Nếu ngày mai trời nắng ấm, chúng tớ sẽ đi cắm trại gần thác nước.",
    targetSentence: "If it is sunny tomorrow, we will camp near the waterfall.",
    hint: "If + Present Simple, we + will + base verb.",
  },
  {
    id: "sb-fl-2",
    level: "flyers",
    grammarPoint: "Present Perfect (ever)",
    viPrompt: "Bạn đã bao giờ nhìn thấy bộ xương khủng long trong viện bảo tàng chưa?",
    targetSentence: "Have you ever seen a dinosaur skeleton in a museum?",
    hint: "Have + you + ever + V3 (seen) + object + place?",
  },
  {
    id: "sb-fl-3",
    level: "flyers",
    grammarPoint: "Past Continuous + When",
    viPrompt: "Tớ đang đạp xe qua cây cầu đá thì trời bắt đầu đổ mưa.",
    targetSentence: "I was cycling across the stone bridge when it started to rain.",
    hint: "Long action (was cycling ...) + when + short past action.",
  },

  // KET (A2)
  {
    id: "sb-ket-1",
    level: "ket",
    grammarPoint: "Past Simple Passive",
    viPrompt: "Bức ảnh tuyệt đẹp này được chụp bởi chú của tớ vào mùa thu năm ngoái.",
    targetSentence: "This amazing photograph was taken by my uncle last autumn.",
    hint: "Object + was taken + by + person + time.",
  },
  {
    id: "sb-ket-2",
    level: "ket",
    grammarPoint: "Gerund after Prepositions",
    viPrompt: "Tôi rất mong được gặp bạn tại trại hè khoa học vào tháng tới.",
    targetSentence: "I look forward to meeting you at the science camp next month.",
    hint: "Remember: look forward to + V-ing (meeting)!",
  },
  {
    id: "sb-ket-3",
    level: "ket",
    grammarPoint: "Too / Enough Structure",
    viPrompt: "Chiếc vali này quá nặng để em trai tớ tự mang một mình.",
    targetSentence: "This suitcase is too heavy for my brother to carry.",
    hint: "is + too + adjective + for someone + to V.",
  },
];

// ============================================================================
// 2.3 ERROR DETECTIVE (4 CẤP ĐỘ)
// ============================================================================
export const ERROR_DETECTIVE_BANK: ErrorDetectiveItem[] = [
  // STARTERS
  {
    id: "ed-st-1",
    level: "starters",
    grammarPoint: "Irregular Plural Nouns",
    tokens: ["Four", "happy", "childrens", "are", "flying", "kites", "on", "the", "beach."],
    wrongIndex: 2,
    options: ["child", "children", "childs"],
    correctFix: "children",
    explanation: "The plural of 'child' is irregular: 'children' (never add -s)!",
  },
  {
    id: "ed-st-2",
    level: "starters",
    grammarPoint: "Articles a / an",
    tokens: ["Would", "you", "like", "a", "orange", "or", "some", "sweet", "watermelon?"],
    wrongIndex: 3,
    options: ["an", "the", "two"],
    correctFix: "an",
    explanation: "'Orange' begins with a vowel sound /ɒ/, so we must use 'an orange'.",
  },
  {
    id: "ed-st-3",
    level: "starters",
    grammarPoint: "Verb + -ing after 'like / enjoy'",
    tokens: ["My", "classmate", "Ben", "really", "likes", "play", "basketball", "after", "school."],
    wrongIndex: 5,
    options: ["plays", "playing", "played"],
    correctFix: "playing",
    explanation: "After 'like / love / enjoy', use Verb-ing: 'likes playing basketball'.",
  },

  // MOVERS
  {
    id: "ed-mv-1",
    level: "movers",
    grammarPoint: "Past Simple Negative",
    tokens: ["We", "didn't", "went", "ice", "skating", "yesterday", "because", "it", "snowed."],
    wrongIndex: 2,
    options: ["go", "going", "goes"],
    correctFix: "go",
    explanation: "Auxiliary 'didn't' already carries the past tense, so use base verb 'go'!",
  },
  {
    id: "ed-mv-2",
    level: "movers",
    grammarPoint: "Comparative Adjectives",
    tokens: ["The", "city", "supermarket", "is", "much", "more", "bigger", "than", "that", "bookshop."],
    wrongIndex: 5,
    options: ["very", "even", "(remove 'more') → much"],
    correctFix: "(remove 'more') → much",
    explanation: "Never use double comparatives ('more bigger')! Just say 'much bigger than' or 'even bigger than'.",
  },
  {
    id: "ed-mv-3",
    level: "movers",
    grammarPoint: "Relative Pronouns",
    tokens: ["A", "dentist", "is", "a", "doctor", "which", "takes", "care", "of", "your", "teeth."],
    wrongIndex: 5,
    options: ["who", "where", "what"],
    correctFix: "who",
    explanation: "A dentist is a person, so we use 'who' (not 'which').",
  },

  // FLYERS
  {
    id: "ed-fl-1",
    level: "flyers",
    grammarPoint: "First Conditional",
    tokens: ["If", "it", "will", "be", "sunny", "tomorrow,", "we'll", "explore", "the", "cave."],
    wrongIndex: 2,
    options: ["is (drop 'will')", "was", "would"],
    correctFix: "is (drop 'will')",
    explanation: "In the 'If' clause of a First Conditional, use Present Simple ('If it is sunny'), NEVER 'will'!",
  },
  {
    id: "ed-fl-2",
    level: "flyers",
    grammarPoint: "Present Perfect vs. Past Simple",
    tokens: ["Our", "class", "has", "visited", "the", "space", "museum", "last", "Friday."],
    wrongIndex: 2,
    options: ["visited (drop 'has')", "have", "visiting"],
    correctFix: "visited (drop 'has')",
    explanation: "With a finished past time like 'last Friday', use Past Simple ('visited'), not Present Perfect!",
  },
  {
    id: "ed-fl-3",
    level: "flyers",
    grammarPoint: "Question Tags",
    tokens: ["You", "have", "packed", "your", "flashlight,", "don't", "you?"],
    wrongIndex: 5,
    options: ["haven't", "aren't", "didn't"],
    correctFix: "haven't",
    explanation: "Match the auxiliary verb 'have' in the main sentence with 'haven't you?' in the tag!",
  },

  // KET (A2)
  {
    id: "ed-ket-1",
    level: "ket",
    grammarPoint: "-ed vs. -ing Adjectives",
    tokens: ["Everyone", "felt", "very", "exciting", "about", "the", "school", "camping", "trip."],
    wrongIndex: 3,
    options: ["excited", "excite", "excitement"],
    correctFix: "excited",
    explanation: "Use '-ed' (excited, interested, bored) to describe how PEOPLE feel!",
  },
  {
    id: "ed-ket-2",
    level: "ket",
    grammarPoint: "Uncountable Nouns",
    tokens: ["The", "receptionist", "gave", "us", "many", "useful", "informations", "about", "local", "trains."],
    wrongIndex: 6,
    options: ["information", "an information", "inform"],
    correctFix: "information",
    explanation: "'Information', 'luggage', 'furniture', and 'homework' are UNCOUNTABLE — never add '-s' (and use 'much / a lot of').",
  },
  {
    id: "ed-ket-3",
    level: "ket",
    grammarPoint: "Verb Patterns (suggest + V-ing)",
    tokens: ["Liam", "suggested", "to", "meet", "outside", "the", "cinema", "at", "quarter", "past", "six."],
    wrongIndex: 2,
    options: ["meeting (replace 'to meet')", "met", "meets"],
    correctFix: "meeting (replace 'to meet')",
    explanation: "After 'suggest', 'enjoy', 'mind', and 'finish', always use V-ing: 'suggested meeting'!",
  },
];

// ============================================================================
// 2.4 GRAMMAR QUIZ SHOW (KẾ THỪA YLE BANK + BỔ SUNG KET A2)
// ============================================================================
const KET_QUIZ_ITEMS: GrammarQuizItem[] = [
  {
    id: "gq-ket-1",
    level: "ket",
    topic: "Modals on Signs",
    question: "Notice: 'Museum tickets are free for students!' → Students _____ pay to enter.",
    options: ["mustn't", "don't have to", "shouldn't"],
    correct: "B",
    explanation: "'Don't have to' means it is not necessary because tickets are free.",
  },
  {
    id: "gq-ket-2",
    level: "ket",
    topic: "Passive Voice",
    question: "Over two hundred languages _____ spoken in London today.",
    options: ["is", "are", "were"],
    correct: "B",
    explanation: "'Languages' is plural and 'today' is present → Present Simple Passive 'are spoken'.",
  },
  {
    id: "gq-ket-3",
    level: "ket",
    topic: "Present Perfect (for / since)",
    question: "Mrs. Green has taught English at our school _____ 2019.",
    options: ["for", "since", "during"],
    correct: "B",
    explanation: "Use 'since' with a starting point in time (2019) and 'for' with a period (seven years).",
  },
  {
    id: "gq-ket-4",
    level: "ket",
    topic: "Verb + Gerund",
    question: "Would you mind _____ the classroom window? It's chilly outside.",
    options: ["close", "to close", "closing"],
    correct: "C",
    explanation: "The polite structure 'Would you mind...' is always followed by V-ing ('closing').",
  },
  {
    id: "gq-ket-5",
    level: "ket",
    topic: "Quantifiers",
    question: "Hurry up! We only have _____ minutes left before the train leaves.",
    options: ["a little", "a few", "much"],
    correct: "B",
    explanation: "'Minutes' is countable plural, so use 'a few' (use 'a little' for uncountable nouns).",
  },
  {
    id: "gq-ket-6",
    level: "ket",
    topic: "Second / First Conditionals & Linkers",
    question: "Bring a warm sweater _____ it gets cold in the mountains tonight.",
    options: ["in case", "unless", "although"],
    correct: "A",
    explanation: "'In case' means 'to be prepared because something might happen'.",
  },
  {
    id: "gq-ket-7",
    level: "ket",
    topic: "Past Continuous",
    question: "While Noah _____ his suitcase, he found his old sunglasses.",
    options: ["packed", "was packing", "has packed"],
    correct: "B",
    explanation: "Use Past Continuous ('was packing') after 'While' for the longer background action.",
  },
  {
    id: "gq-ket-8",
    level: "ket",
    topic: "Pronouns",
    question: "Nobody helped the twins bake the cake—they made it all by _____.",
    options: ["themselves", "ourselves", "himself"],
    correct: "A",
    explanation: "'By themselves' matches plural subject 'they' (= without help).",
  },
];

export function getBaseGrammarQuizzesForLevel(
  level: CefrLevelId,
): GrammarQuizItem[] {
  if (level === "ket") {
    return KET_QUIZ_ITEMS;
  }

  return YLE_GRAMMAR_BANKS[level].items.map((item, idx) => {
    const rightText =
      item.options[["A", "B", "C"].indexOf(item.correct)] || item.options[0];
    return {
      id: `yle-gq-${level}-${idx + 1}`,
      level,
      topic: "Cambridge YLE Structure",
      question: item.question,
      options: item.options,
      correct: item.correct,
      explanation: `Correct form: "${item.blankSentence.replace(/\[|\]/g, "")}" (Answer: ${rightText}).`,
    };
  });
}