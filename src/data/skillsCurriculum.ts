import { CefrLevelId } from "./navigation";

export interface ListeningLine {
  speaker: string;
  voiceGender: "female" | "male";
  text: string;
}

export interface ListeningLesson {
  id: string;
  level: CefrLevelId;
  title: string;
  examPartBadge: string;
  situation: string;
  videoUrl?: string;
  transcript: ListeningLine[];
  questions: Array<{
    question: string;
    options: [string, string, string];
    correct: "A" | "B" | "C";
    explanation: string;
  }>;
}

export interface ReadingGlossaryItem {
  word: string;
  ipa: string;
  meaningEn: string;
  meaningVi: string;
}

export interface ReadingPassage {
  id: string;
  level: CefrLevelId;
  title: string;
  genreBadge: string;
  sentences: string[]; // Tách từng câu để học sinh dùng bút Highlight tô dẫn chứng
  glossary: ReadingGlossaryItem[];
  questions: Array<{
    question: string;
    options: [string, string, string];
    correct: "A" | "B" | "C";
    evidenceSentenceIndex: number; // Câu chứa dẫn chứng trong mảng sentences (tính từ 0)
    explanation: string;
  }>;
}

export interface WritingPrompt {
  id: string;
  level: CefrLevelId;
  title: string;
  taskBadge: string;
  instructions: string;
  scenarioOrPictures: string[]; // Gợi ý tình huống hoặc mô tả 3 bức tranh
  minWords: number;
  wordBank: string[];
  connectors: string[];
  sampleAnswer: string;
}

export interface SpeakingTask {
  id: string;
  level: CefrLevelId;
  title: string;
  partBadge: string;
  pronunciationSentences: Array<{
    text: string;
    ipaHint: string;
    focusNote: string;
  }>;
  promptCard: {
    VisualSceneEmoji: string;
    topicQuestion: string;
    followUpQuestions: string[];
    sentenceFrames: string[];
    timerSeconds: number;
  };
}

// ============================================================================
// 3.1 LISTENING LAB BANK (4 CẤP ĐỘ)
// ============================================================================
export const LISTENING_LESSONS_BANK: ListeningLesson[] = [
  {
    id: "lis-st-1",
    level: "starters",
    title: "At the Toy Shop with Grandpa",
    examPartBadge: "Starters Listening Part 3",
    situation: "Listen to Lucy and her grandfather talking in a toy shop.",
    transcript: [
      {
        speaker: "Grandpa",
        voiceGender: "male",
        text: "Look at all these toys, Lucy! Would you like that big brown teddy bear?",
      },
      {
        speaker: "Lucy",
        voiceGender: "female",
        text: "No, thanks, Grandpa. I've already got two bears on my bed at home.",
      },
      {
        speaker: "Grandpa",
        voiceGender: "male",
        text: "What about this red helicopter, or the yellow kite?",
      },
      {
        speaker: "Lucy",
        voiceGender: "female",
        text: "Oh, the yellow kite is fantastic! Let's buy it and fly it on the beach this afternoon!",
      },
      {
        speaker: "Grandpa",
        voiceGender: "male",
        text: "Good idea! And let's get a cold mango juice next to the bookshop too.",
      },
    ],
    questions: [
      {
        question: "Why doesn't Lucy want the teddy bear?",
        options: [
          "It is too small",
          "She already has two bears",
          "She doesn't like brown",
        ],
        correct: "B",
        explanation: "Lucy says: 'I've already got two bears on my bed at home.'",
      },
      {
        question: "Which toy does Lucy choose?",
        options: [
          "A red helicopter",
          "A brown teddy bear",
          "A yellow kite",
        ],
        correct: "C",
        explanation: "Lucy says: 'Oh, the yellow kite is fantastic! Let's buy it!'",
      },
      {
        question: "Where are they going to fly the toy?",
        options: ["On the beach", "In the school playground", "In the garden"],
        correct: "A",
        explanation: "She wants to fly it on the beach this afternoon.",
      },
    ],
  },
  {
    id: "lis-mv-1",
    level: "movers",
    title: "Charlie's Weekend Trip to the Zoo",
    examPartBadge: "Movers Listening Part 2 & 4",
    situation: "Charlie is telling his teacher Mrs. White about his Sunday trip.",
    transcript: [
      {
        speaker: "Mrs. White",
        voiceGender: "female",
        text: "Did you have a nice weekend, Charlie?",
      },
      {
        speaker: "Charlie",
        voiceGender: "male",
        text: "Yes! On Sunday morning, my uncle drove us to the city zoo in his blue lorry... oh sorry, his new blue car!",
      },
      {
        speaker: "Mrs. White",
        voiceGender: "female",
        text: "How exciting! Which animals did you like best? The dolphins or the kangaroos?",
      },
      {
        speaker: "Charlie",
        voiceGender: "male",
        text: "The dolphins were asleep, so my favorite animals were the funny penguins. The keeper fed them twenty small fish at eleven o'clock!",
      },
      {
        speaker: "Mrs. White",
        voiceGender: "female",
        text: "What did you have for lunch there?",
      },
      {
        speaker: "Charlie",
        voiceGender: "male",
        text: "We ate hot chicken noodles and drank cold lemonade at the zoo café.",
      },
    ],
    questions: [
      {
        question: "How did Charlie travel to the zoo?",
        options: ["By bus", "In his uncle's car", "In a lorry"],
        correct: "B",
        explanation: "Charlie corrects himself: 'oh sorry, his new blue car!'",
      },
      {
        question: "Which animals were Charlie's favorite?",
        options: ["The penguins", "The dolphins", "The kangaroos"],
        correct: "A",
        explanation: "The dolphins were asleep, so his favorites were the funny penguins.",
      },
      {
        question: "What did Charlie eat at the zoo café?",
        options: [
          "Cheese sandwiches",
          "Pancakes with honey",
          "Hot chicken noodles",
        ],
        correct: "C",
        explanation: "He says: 'We ate hot chicken noodles and drank cold lemonade.'",
      },
    ],
  },
  {
    id: "lis-fl-1",
    level: "flyers",
    title: "Planning the School Science Club Trip",
    examPartBadge: "Flyers Listening Part 4",
    situation: "Listen to Mr. Hill telling students about Friday's museum visit.",
    transcript: [
      {
        speaker: "Mr. Hill",
        voiceGender: "male",
        text: "Listen carefully, everyone! This Friday, our Science Club is going to visit the National Space Museum.",
      },
      {
        speaker: "Holly",
        voiceGender: "female",
        text: "Are we going by coach, Mr. Hill? Last year there was heavy traffic on the motorway.",
      },
      {
        speaker: "Mr. Hill",
        voiceGender: "male",
        text: "That's right, Holly, so this year we're taking the fast train from Platform Three at quarter to nine.",
      },
      {
        speaker: "Holly",
        voiceGender: "female",
        text: "Do we need to bring money for tickets or lunch?",
      },
      {
        speaker: "Mr. Hill",
        voiceGender: "male",
        text: "Museum entry is free for schools, so just pack sandwiches, a bottle of water, and a notebook inside your rucksack!",
      },
    ],
    questions: [
      {
        question: "How will the Science Club travel this year?",
        options: ["By coach", "By fast train", "By bicycle"],
        correct: "B",
        explanation: "Because of motorway traffic last year, they are taking the fast train.",
      },
      {
        question: "What time does their train leave?",
        options: ["8:15", "8:45 (quarter to nine)", "9:15"],
        correct: "B",
        explanation: "Mr. Hill says: 'from Platform Three at quarter to nine' (8:45).",
      },
      {
        question: "What must students bring in their rucksack?",
        options: [
          "Sandwiches, water, and a notebook",
          "Ticket money and a camera",
          "Only a coat and umbrella",
        ],
        correct: "A",
        explanation: "Tickets are free; they must pack sandwiches, water, and a notebook.",
      },
    ],
  },
  {
    id: "lis-ket-1",
    level: "ket",
    title: "Summer Photography Course Information",
    examPartBadge: "A2 Key (KET) Listening Part 3",
    situation: "Listen to Mia asking a receptionist about a youth photography course.",
    transcript: [
      {
        speaker: "Mia",
        voiceGender: "female",
        text: "Hello! Could you give me some details about the summer photography course for teenagers?",
      },
      {
        speaker: "Receptionist",
        voiceGender: "male",
        text: "Certainly! Classes used to be on Tuesdays, but starting in July they run every Thursday from ten a.m. until midday.",
      },
      {
        speaker: "Mia",
        voiceGender: "female",
        text: "Do I have to bring my own digital camera?",
      },
      {
        speaker: "Receptionist",
        voiceGender: "male",
        text: "You don't have to—the college lends cameras for free, though students must bring their own memory card.",
      },
      {
        speaker: "Mia",
        voiceGender: "female",
        text: "Great! How much does the four-week course cost for school students?",
      },
      {
        speaker: "Receptionist",
        voiceGender: "male",
        text: "Full price for adults is sixty-five pounds, but with a student card it's only forty-two pounds, including the final exhibition.",
      },
    ],
    questions: [
      {
        question: "Which day of the week is the photography course in July?",
        options: ["Tuesday", "Thursday", "Saturday"],
        correct: "B",
        explanation: "Classes used to be on Tuesdays, but in July they run every Thursday.",
      },
      {
        question: "What must students bring to class themselves?",
        options: [
          "A digital camera",
          "Lighting equipment",
          "A memory card",
        ],
        correct: "C",
        explanation: "Cameras are lent for free, 'though students must bring their own memory card.'",
      },
      {
        question: "How much will Mia pay with her student card?",
        options: ["£42", "£65", "Free"],
        correct: "A",
        explanation: "Adults pay £65, while students pay £42.",
      },
    ],
  },
];

// ============================================================================
// 3.2 SMART READING BANK (4 CẤP ĐỘ + HIGHLIGHTER EVIDENCE)
// ============================================================================
export const READING_PASSAGES_BANK: ReadingPassage[] = [
  {
    id: "read-st-1",
    level: "starters",
    title: "Ben's Sunny Day at the Park",
    genreBadge: "Starters Story Passage",
    sentences: [
      "Today is Saturday, and Ben is at the big green park near his house.",
      "He is wearing his favorite red baseball cap and blue trainers.",
      "Ben's white dog, Spot, is running happily behind a colorful butterfly.",
      "Under the tall mango tree, Ben's sister Anna is sitting on a blanket and reading a funny animal book.",
      "At twelve o'clock, Mum opens a picnic basket with cheese sandwiches and sweet watermelon for everyone.",
    ],
    glossary: [
      {
        word: "baseball cap",
        ipa: "/ˈbeɪs.bɔːl ˌkæp/",
        meaningEn: "A soft hat with a curved front part to keep sun out of your eyes",
        meaningVi: "mũ lưỡi trai",
      },
      {
        word: "butterfly",
        ipa: "/ˈbʌt.ə.flaɪ/",
        meaningEn: "An insect with large colorful wings",
        meaningVi: "con bướm",
      },
      {
        word: "blanket",
        ipa: "/ˈblæŋ.kɪt/",
        meaningEn: "A large piece of cloth spread on the grass for a picnic",
        meaningVi: "tấm thảm / chăn dã ngoại",
      },
      {
        word: "watermelon",
        ipa: "/ˈwɔː.təˌmel.ən/",
        meaningEn: "A big green fruit that is red and sweet inside",
        meaningVi: "quả dưa hấu",
      },
    ],
    questions: [
      {
        question: "What is Ben wearing on his head?",
        options: [
          "A yellow helmet",
          "A red baseball cap",
          "Sunglasses",
        ],
        correct: "B",
        evidenceSentenceIndex: 1,
        explanation: "Sentence 2 states: 'He is wearing his favorite red baseball cap...'",
      },
      {
        question: "What is Anna doing under the mango tree?",
        options: [
          "Chasing a butterfly",
          "Flying a kite",
          "Reading a funny animal book",
        ],
        correct: "C",
        evidenceSentenceIndex: 3,
        explanation: "Sentence 4 states Anna is sitting on a blanket and reading a funny animal book.",
      },
      {
        question: "What food is inside Mum's picnic basket?",
        options: [
          "Cheese sandwiches and watermelon",
          "Chicken noodles and cake",
          "Sausages and apples",
        ],
        correct: "A",
        evidenceSentenceIndex: 4,
        explanation: "Sentence 5 mentions cheese sandwiches and sweet watermelon.",
      },
    ],
  },
  {
    id: "read-mv-1",
    level: "movers",
    title: "The Dolphin Rescue at Silver Beach",
    genreBadge: "Movers Narrative Story",
    sentences: [
      "Last Tuesday morning, Daisy and her dad walked along Silver Beach after a windy night.",
      "Near the grey rocks, Daisy suddenly heard a quiet sound and saw a baby dolphin on the wet sand.",
      "The little dolphin couldn't swim back to the sea because the water was too shallow.",
      "Daisy's dad quickly telephoned the town animal hospital, and two wildlife doctors arrived in ten minutes.",
      "While they waited, Daisy poured cool seawater onto the dolphin's back with her yellow bucket so its skin stayed wet.",
      "Together, the doctors carefully carried the dolphin into deeper water, and it jumped high to say thank you!",
    ],
    glossary: [
      {
        word: "shallow",
        ipa: "/ˈʃæl.əʊ/",
        meaningEn: "Not deep; having very little water",
        meaningVi: "nông, cạn",
      },
      {
        word: "telephoned",
        ipa: "/ˈtel.ɪ.fəʊnd/",
        meaningEn: "Called someone using a phone",
        meaningVi: "gọi điện thoại",
      },
      {
        word: "poured",
        ipa: "/pɔːd/",
        meaningEn: "Made liquid flow out of a bucket or cup",
        meaningVi: "đổ, tưới (nước)",
      },
      {
        word: "bucket",
        ipa: "/ˈbʌk.ɪt/",
        meaningEn: "A round open container with a handle used for carrying water or sand",
        meaningVi: "cái xô",
      },
    ],
    questions: [
      {
        question: "Why couldn't the baby dolphin swim back to the ocean?",
        options: [
          "Its tail was broken",
          "The water near the rocks was too shallow",
          "There were big sharks nearby",
        ],
        correct: "B",
        evidenceSentenceIndex: 2,
        explanation: "Sentence 3 explains: 'because the water was too shallow.'",
      },
      {
        question: "How did Daisy help the dolphin while waiting for the doctors?",
        options: [
          "She gave it some bread",
          "She pushed it alone",
          "She poured cool seawater on its back",
        ],
        correct: "C",
        evidenceSentenceIndex: 4,
        explanation: "Sentence 5 shows Daisy poured cool seawater onto its back with her yellow bucket.",
      },
      {
        question: "Who carried the dolphin safely into deeper water?",
        options: [
          "Two wildlife doctors",
          "Daisy's classmates",
          "A fisherman",
        ],
        correct: "A",
        evidenceSentenceIndex: 5,
        explanation: "Sentence 6 says: 'the doctors carefully carried the dolphin into deeper water.'",
      },
    ],
  },
  {
    id: "read-fl-1",
    level: "flyers",
    title: "Sleeping Under the Dinosaurs!",
    genreBadge: "Flyers Magazine Article",
    sentences: [
      "Have you ever wondered what happens inside a science museum after all the daytime visitors go home?",
      "Once a month, the Natural History Museum invites school children aged nine to twelve for an exciting 'Dino Night' adventure.",
      "At seven p.m., students arrive with sleeping bags, toothbrushes, and small flashlights inside their rucksacks.",
      "First, a museum scientist leads everyone through the dark halls using ultraviolet lamps to spot glowing rocks and insects.",
      "Next, teams make paper fossils in an art workshop before eating hot pizza and strawberry yoghurt in the museum café.",
      "At ten thirty, everyone unrolls their sleeping bags right underneath the giant blue whale and dinosaur skeletons!",
    ],
    glossary: [
      {
        word: "wondered",
        ipa: "/ˈwʌn.dəd/",
        meaningEn: "Thought curiously about something you want to know",
        meaningVi: "tự hỏi, thắc mắc",
      },
      {
        word: "flashlight",
        ipa: "/ˈflæʃ.laɪt/",
        meaningEn: "A small electric light you carry in your hand (UK: torch)",
        meaningVi: "đèn pin",
      },
      {
        word: "glowing",
        ipa: "/ˈɡləʊ.ɪŋ/",
        meaningEn: "Shining softly with bright light in the dark",
        meaningVi: "phát sáng trong bóng tối",
      },
      {
        word: "skeletons",
        ipa: "/ˈskel.ɪ.tənz/",
        meaningEn: "The frames of bones inside animals or dinosaurs",
        meaningVi: "bộ xương",
      },
    ],
    questions: [
      {
        question: "How often does the museum organize the 'Dino Night' event?",
        options: ["Every weekend", "Once a month", "Once a year"],
        correct: "B",
        evidenceSentenceIndex: 1,
        explanation: "Sentence 2 begins with: 'Once a month, the Natural History Museum invites...'",
      },
      {
        question: "What do the children do BEFORE they eat pizza in the café?",
        options: [
          "Unroll their sleeping bags",
          "Go home by train",
          "Explore dark halls and make paper fossils",
        ],
        correct: "C",
        evidenceSentenceIndex: 4,
        explanation: "Sentence 5 says teams make paper fossils 'before eating hot pizza'.",
      },
      {
        question: "Where do the students sleep at 10:30 p.m.?",
        options: [
          "Underneath the whale and dinosaur skeletons",
          "In a hotel opposite the museum",
          "Inside the museum café",
        ],
        correct: "A",
        evidenceSentenceIndex: 5,
        explanation: "Sentence 6 confirms they sleep right underneath the whale and dinosaur skeletons.",
      },
    ],
  },
  {
    id: "read-ket-1",
    level: "ket",
    title: "Greenwood Young Chef Competition",
    genreBadge: "A2 Key (KET) Part 3 Article",
    sentences: [
      "Fourteen-year-old Leo Parker has just won first prize in this year's Greenwood Young Chef Competition.",
      "Although Leo's parents own a busy bakery in town, it was actually his grandmother who taught him how to cook fresh pasta when he was eight.",
      "During Saturday's final, competitors had exactly sixty minutes to prepare a healthy main meal using vegetables grown on local farms.",
      "Halfway through the contest, Leo accidentally dropped his bowl of tomato sauce, so he quickly invented a lemon-and-herb dressing instead!",
      "The judges said Leo's dish was not only the most delicious meal of the day, but also left the cleanest kitchen table.",
      "Next month, Leo's winning recipe will be printed in Teen Food Magazine, and his school will receive new cooking equipment.",
    ],
    glossary: [
      {
        word: "competitors",
        ipa: "/kəmˈpet.ɪ.təz/",
        meaningEn: "People who take part in a contest and try to win",
        meaningVi: "thí sinh dự thi",
      },
      {
        word: "accidentally",
        ipa: "/ˌæk.sɪˈden.təl.i/",
        meaningEn: "By mistake or by chance, without planning to",
        meaningVi: "vô tình, lỡ tay",
      },
      {
        word: "invented",
        ipa: "/ɪnˈven.tɪd/",
        meaningEn: "Created something completely new for the first time",
        meaningVi: "sáng tạo ra",
      },
      {
        word: "recipe",
        ipa: "/ˈres.ɪ.pi/",
        meaningEn: "A set of instructions telling you how to prepare and cook a dish",
        meaningVi: "công thức nấu ăn",
      },
    ],
    questions: [
      {
        question: "Who first taught Leo how to cook?",
        options: [
          "His parents at their bakery",
          "His grandmother",
          "His school science teacher",
        ],
        correct: "B",
        evidenceSentenceIndex: 1,
        explanation: "Sentence 2 notes 'it was actually his grandmother who taught him...'",
      },
      {
        question: "What problem did Leo have during Saturday's final?",
        options: [
          "He forgot to bring local vegetables",
          "He ran out of time",
          "He dropped his bowl of tomato sauce",
        ],
        correct: "C",
        evidenceSentenceIndex: 3,
        explanation: "Sentence 4 states he accidentally dropped his bowl of tomato sauce.",
      },
      {
        question: "What prize will Leo's school receive?",
        options: [
          "New cooking equipment",
          "Free copies of a magazine",
          "A trip to a local farm",
        ],
        correct: "A",
        evidenceSentenceIndex: 5,
        explanation: "Sentence 6 states 'his school will receive new cooking equipment.'",
      },
    ],
  },
];

// ============================================================================
// 3.3 WRITING STUDIO BANK (4 CẤP ĐỘ)
// ============================================================================
export const WRITING_PROMPTS_BANK: WritingPrompt[] = [
  {
    id: "wr-st-1",
    level: "starters",
    title: "Describe the Zoo Scene (4 Simple Sentences)",
    taskBadge: "Starters Guided Sentence Writing",
    instructions:
      "Write 3–4 complete sentences about our class trip to the zoo. Try to use 'There is / There are' and Present Continuous (-ing)!",
    scenarioOrPictures: [
      "🐘 Picture 1: A big grey elephant drinking water.",
      "🐒 Picture 2: Two funny monkeys eating yellow bananas in a tree.",
      "👧🧒 Picture 3: Happy children taking photos and smiling.",
    ],
    minWords: 18,
    wordBank: [
      "elephant",
      "monkeys",
      "bananas",
      "drinking",
      "smiling",
      "zoo",
    ],
    connectors: ["Look!", "There is", "There are", "Also,"],
    sampleAnswer:
      "Look! We are at the big zoo today. There is a grey elephant drinking water. Two funny monkeys are eating bananas in a tall tree. The children are smiling!",
  },
  {
    id: "wr-mv-1",
    level: "movers",
    title: "My Weekend Picnic Adventure",
    taskBadge: "Movers Short Paragraph (Past Simple)",
    instructions:
      "Write a short story (25+ words) about a family picnic last weekend. Use Past Simple verbs (went, ate, played, saw)!",
    scenarioOrPictures: [
      "🚗 Morning: Dad drove the family to a green countryside lake.",
      "🥪 Lunch: Everyone sat on a blanket and ate sandwiches & watermelon.",
      "🌈 Afternoon: It rained a little, then a bright rainbow appeared!",
    ],
    minWords: 25,
    wordBank: [
      "countryside",
      "blanket",
      "sandwiches",
      "watermelon",
      "rainbow",
      "excited",
    ],
    connectors: ["Last Sunday,", "First,", "After lunch,", "Finally,"],
    sampleAnswer:
      "Last Sunday, my family went to a quiet lake in the countryside. First, we sat on a blanket and ate cheese sandwiches and sweet watermelon. After lunch, we saw a beautiful rainbow in the sky!",
  },
  {
    id: "wr-fl-1",
    level: "flyers",
    title: "3-Picture Story: The Lost Rucksack",
    taskBadge: "Flyers Reading & Writing Part 7 (30+ Words)",
    instructions:
      "Look at the three picture clues below. Write the story shown in the pictures. Write 30 words or more!",
    scenarioOrPictures: [
      "🚉 Picture 1: Oliver got off the train at Platform 3, leaving his blue rucksack on the seat.",
      "👮 Picture 2: Oliver looked worried and spoke to a friendly station officer.",
      "🎒 Picture 3: The officer telephoned the next station and returned Oliver's rucksack!",
    ],
    minWords: 30,
    wordBank: [
      "platform",
      "rucksack",
      "forgot",
      "worried",
      "officer",
      "telephoned",
    ],
    connectors: ["Yesterday morning,", "Suddenly,", "Luckily,", "In the end,"],
    sampleAnswer:
      "Yesterday morning, Oliver traveled to town by train, but when he got off on the platform, he forgot his blue rucksack. Suddenly, he felt very worried and asked a kind station officer for help. Luckily, she telephoned the driver, and Oliver got his rucksack back!",
  },
  {
    id: "wr-ket-1",
    level: "ket",
    title: "Email to Alex: Joining the Sports Club",
    taskBadge: "A2 Key (KET) Writing Part 6 — Email (25+ Words)",
    instructions:
      "You want to invite your English friend Alex to go to a new sports club with you this Saturday. Write an email (35+ words) and include ALL 3 points below:",
    scenarioOrPictures: [
      "1️⃣ Tell Alex WHERE the new sports club is.",
      "2️⃣ Say WHICH sport you want to try together.",
      "3️⃣ Suggest WHAT TIME and WHERE to meet on Saturday.",
    ],
    minWords: 35,
    wordBank: [
      "opposite",
      "badminton",
      "equipment",
      "trainers",
      "entrance",
      "Saturday",
    ],
    connectors: [
      "Hi Alex,",
      "Would you like to",
      "because",
      "Shall we meet",
      "See you soon,",
    ],
    sampleAnswer:
      "Hi Alex,\nWould you like to visit the new city sports club with me this Saturday? It is right opposite the central library. Let's play badminton together because they lend rackets for free! Shall we meet outside the main entrance at 9:30 a.m.? Don't forget your trainers!\nSee you soon,\nMinh",
  },
];

// ============================================================================
// 3.4 SPEAKING LAB BANK (4 CẤP ĐỘ: MIC PRONUNCIATION + EXAM PROMPT RECORDER)
// ============================================================================
export const SPEAKING_TASKS_BANK: SpeakingTask[] = [
  {
    id: "spk-st-1",
    level: "starters",
    title: "Animals & Classroom Objects Speaking",
    partBadge: "Starters Speaking Parts 2 & 4",
    pronunciationSentences: [
      {
        text: "The giraffe has got a very long neck.",
        ipaHint: "/ðə dʒɪˈrɑːf hæz ɡɒt ə ˈver.i lɒŋ nek/",
        focusNote: "Pronounce /dʒ/ in 'giraffe' clearly!",
      },
      {
        text: "There are three storybooks on my desk.",
        ipaHint: "/ðeər ɑːr θriː ˈstɔː.ri.bʊks ɒn maɪ desk/",
        focusNote: "Don't forget plural /-s/ on 'storybooks'!",
      },
      {
        text: "I like eating sweet watermelon in summer.",
        ipaHint: "/aɪ laɪk ˈiː.tɪŋ swiːt ˈwɔː.təˌmel.ən ɪn ˈsʌm.ər/",
        focusNote: "Stretch the long /iː/ sound in 'eating' and 'sweet'.",
      },
    ],
    promptCard: {
      VisualSceneEmoji: "🦁🦒🐘",
      topicQuestion: "Tell your partner or teacher about your favorite animal!",
      followUpQuestions: [
        "1. What is your favorite animal and what color is it?",
        "2. Is it big or small? What has it got (long tail, big ears)?",
        "3. What can this animal do (swim, climb, jump)?",
      ],
      sentenceFrames: [
        "My favorite animal is the...",
        "It is ... and it has got...",
        "It can ... very well!",
      ],
      timerSeconds: 45,
    },
  },
  {
    id: "spk-mv-1",
    level: "movers",
    title: "Spot the Differences & Weekend Activities",
    partBadge: "Movers Speaking Parts 1 & 4",
    pronunciationSentences: [
      {
        text: "In picture one the weather is sunny, but in picture two it is cloudy.",
        ipaHint: "/ɪn ˈpɪk.tʃər wʌn ðə ˈweð.ər ɪz ˈsʌn.i/",
        focusNote: "Link contrast sentences smoothly with 'but'!",
      },
      {
        text: "Yesterday we went ice skating at the sports centre.",
        ipaHint: "/ˈjes.tə.deɪ wiː went ˈaɪs ˌskeɪ.tɪŋ/",
        focusNote: "Clear /s/ sounds in 'ice skating' and 'sports centre'.",
      },
      {
        text: "Dolphins are much cleverer than sharks.",
        ipaHint: "/ˈdɒl.fɪnz ɑːr mʌtʃ ˈklev.ər.ər ðæn ʃɑːks/",
        focusNote: "Clear comparative ending '-er than'.",
      },
    ],
    promptCard: {
      VisualSceneEmoji: "🏞️⛺🚴",
      topicQuestion: "Talk about what you did last weekend with your family or friends!",
      followUpQuestions: [
        "1. Where did you go last Saturday or Sunday?",
        "2. Who did you go with and what was the weather like?",
        "3. What did you eat and why was it fun?",
      ],
      sentenceFrames: [
        "Last weekend, I went to ... with my ...",
        "The weather was ..., so we ...",
        "My favorite part was when we ...",
      ],
      timerSeconds: 50,
    },
  },
  {
    id: "spk-fl-1",
    level: "flyers",
    title: "Future Dreams & Adventure Holidays",
    partBadge: "Flyers Speaking Part 4",
    pronunciationSentences: [
      {
        text: "Helen dreams of becoming an astronaut and visiting Mars.",
        ipaHint: "/ˈhel.ən driːmz əv bɪˈkʌm.ɪŋ ən ˈæs.trə.nɔːt/",
        focusNote: "Stress the first syllable in 'AS-tro-naut'.",
      },
      {
        text: "Have you ever camped near a waterfall in the forest?",
        ipaHint: "/hæv juː ˈev.ər kæmpt nɪər ə ˈwɔː.tə.fɔːl/",
        focusNote: "Pronounce '-ed' in 'camped' as a crisp /t/ sound!",
      },
      {
        text: "If it snows tomorrow, we will go snowboarding.",
        ipaHint: "/ɪf ɪt snəʊz təˈmɒr.əʊ wiː wɪl ɡəʊ ˈsnəʊˌbɔː.dɪŋ/",
        focusNote: "Use rising intonation on the 'If' clause!",
      },
    ],
    promptCard: {
      VisualSceneEmoji: "🚀👩‍⚕️🎨",
      topicQuestion: "What job would you like to do in the future, and why?",
      followUpQuestions: [
        "1. Would you like to be an engineer, a pilot, an artist, or another job?",
        "2. Where will you work and what clothes/uniform will you wear?",
        "3. Which school subjects help you prepare for this dream job?",
      ],
      sentenceFrames: [
        "In the future, I would love to become a/an ... because ...",
        "If I do this job, I will ...",
        "Right now, I am studying hard in ... so that I can ...",
      ],
      timerSeconds: 60,
    },
  },
  {
    id: "spk-ket-1",
    level: "ket",
    title: "Hobbies, Technology & Free Time Discussion",
    partBadge: "A2 Key (KET) Speaking Parts 1 & 2",
    pronunciationSentences: [
      {
        text: "I prefer outdoor sports because sitting indoors all day is boring.",
        ipaHint: "/aɪ prɪˈfɜːr ˈaʊt.dɔːr spɔːts/",
        focusNote: "Stress the second syllable in 'pre-FER'.",
      },
      {
        text: "Our class visited an amazing robot exhibition last Thursday.",
        ipaHint: "/ˌek.sɪˈbɪʃ.ən lɑːst ˈθɜːz.deɪ/",
        focusNote: "Remember the 'h' is silent in 'exhibition'!",
      },
      {
        text: "Learning English with technology makes lessons much more interactive.",
        ipaHint: "/tekˈnɒl.ə.dʒi meɪks ˈles.ənz mʌtʃ mɔːr ˌɪn.təˈræk.tɪv/",
        focusNote: "Stress 'tech-NOL-o-gy' and 'in-ter-AC-tive'.",
      },
    ],
    promptCard: {
      VisualSceneEmoji: "🎸🏊‍♀️📸💻",
      topicQuestion:
        "KET Part 2 Discussion: Which weekend activity is best for students — playing a team sport, learning a musical instrument, or joining a coding club?",
      followUpQuestions: [
        "1. Which of these three activities do you think is the most exciting, and why?",
        "2. Do you prefer doing hobbies on your own or with classmates?",
        "3. How can technology help students learn new skills faster?",
      ],
      sentenceFrames: [
        "In my opinion, ... is the best choice because ...",
        "On the one hand, ... is fun, whereas ...",
        "Personally, I'm really keen on ... since it helps me ...",
      ],
      timerSeconds: 60,
    },
  },
];