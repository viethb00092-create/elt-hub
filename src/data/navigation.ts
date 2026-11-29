export type CefrLevelId = "starters" | "movers" | "flyers" | "ket";
export type PillarId = "vocabulary" | "grammar" | "skills";

export interface LevelMeta {
  id: CefrLevelId;
  shortLabel: string;
  fullLabel: string;
  cefrBadge: string;
  gradeHint: string;
  emoji: string;
  colorClass: string;
  accentHex: string;
  summary: string;
}

export interface SubpageItem {
  slug: string;
  code: string; // Quick Classroom Code (VD: V1, G2, S3)
  numberLabel: string;
  title: string;
  shortDesc: string;
  icon: string;
  techBadge: string;
}

export interface NavPillar {
  id: PillarId;
  title: string;
  basePath: string;
  ownerId: string;
  description: string;
  subpages: SubpageItem[];
}

export interface GroupMember {
  id: string;
  name: string;
  studentId: string;
  roleTitle: string;
  avatarInitials: string;
  avatarBg: string;
  assignedPillar: PillarId;
  bio: string;
}

export const CAMBRIDGE_LEVELS: LevelMeta[] = [
  {
    id: "starters",
    shortLabel: "Starters",
    fullLabel: "Pre-A1 Starters",
    cefrBadge: "Pre-A1",
    gradeHint: "Grades 1–2",
    emoji: "🟢",
    colorClass: "lv-starters",
    accentHex: "#16a34a",
    summary: "Core nouns, phonics, simple sentences, Present Simple & Continuous.",
  },
  {
    id: "movers",
    shortLabel: "Movers",
    fullLabel: "A1 Movers",
    cefrBadge: "CEFR A1",
    gradeHint: "Grades 3–4",
    emoji: "🟡",
    colorClass: "lv-movers",
    accentHex: "#d97706",
    summary: "Everyday dialogues, Past Simple, Comparatives, relative clauses.",
  },
  {
    id: "flyers",
    shortLabel: "Flyers",
    fullLabel: "A2 Flyers",
    cefrBadge: "CEFR A2",
    gradeHint: "Grades 4–5",
    emoji: "🔵",
    colorClass: "lv-flyers",
    accentHex: "#0284c7",
    summary: "Short stories, Present Perfect, Past Continuous, Conditionals.",
  },
  {
    id: "ket",
    shortLabel: "KET (A2)",
    fullLabel: "A2 Key for Schools",
    cefrBadge: "A2 Key",
    gradeHint: "Grade 5+",
    emoji: "🟣",
    colorClass: "lv-ket",
    accentHex: "#7c3aed",
    summary: "Real-world signs, emails (25+ words), 3-picture stories (35+ words).",
  },
];

export const NAV_PILLARS: NavPillar[] = [
  {
    id: "vocabulary",
    title: "Vocabulary",
    basePath: "/vocabulary",
    ownerId: "member-1",
    description: "Thematic words, IPA phonics, collocations, and live word games.",
    subpages: [
      {
        slug: "word-bank",
        code: "V1",
        numberLabel: "1.1",
        title: "Topic Word Bank",
        shortDesc: "Visual flashcards with UK/US audio, IPA & example sentences",
        icon: "🗂️",
        techBadge: "Audio + 3D Cards",
      },
      {
        slug: "phonics-spelling",
        code: "V2",
        numberLabel: "1.2",
        title: "Phonics & Spelling",
        shortDesc: "Minimal pairs, ending sounds & audio dictation spell-check",
        icon: "🔤",
        techBadge: "Audio Dictation",
      },
      {
        slug: "word-chunks",
        code: "V3",
        numberLabel: "1.3",
        title: "Word Chunks & Collocations",
        shortDesc: "Prepositions, phrasal verbs & fixed expressions in context",
        icon: "🧩",
        techBadge: "Context Matcher",
      },
      {
        slug: "vocab-arcade",
        code: "V4",
        numberLabel: "1.4",
        title: "Vocab Game Arcade",
        shortDesc: "Classroom Bingo, Word Scramble & Spin-the-Wheel challenges",
        icon: "🎮",
        techBadge: "Live Classroom Games",
      },
    ],
  },
  {
    id: "grammar",
    title: "Grammar",
    basePath: "/grammar",
    ownerId: "member-2",
    description: "Visual grammar timelines, sentence blocks, error fixing & quizzes.",
    subpages: [
      {
        slug: "grammar-guides",
        code: "G1",
        numberLabel: "2.1",
        title: "Visual Grammar Guides",
        shortDesc: "Bite-size rules, signal words & common exam traps",
        icon: "📘",
        techBadge: "Interactive Rules",
      },
      {
        slug: "sentence-builder",
        code: "G2",
        numberLabel: "2.2",
        title: "Sentence Builder",
        shortDesc: "Tap & arrange color-coded word blocks into accurate sentences",
        icon: "🧱",
        techBadge: "Syntax Unscrambler",
      },
      {
        slug: "error-detective",
        code: "G3",
        numberLabel: "2.3",
        title: "Error Detective",
        shortDesc: "Spot and correct typical L1 grammar mistakes in context",
        icon: "🔍",
        techBadge: "Instant Error Check",
      },
      {
        slug: "grammar-quiz",
        code: "G4",
        numberLabel: "2.4",
        title: "Grammar Quiz Show",
        shortDesc: "Timed multiple-choice practice & whole-class Team Battle",
        icon: "🏆",
        techBadge: "Team Scoreboard",
      },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    basePath: "/skills",
    ownerId: "member-3",
    description: "Integrated Listening, Smart Reading, Guided Writing & AI Speaking.",
    subpages: [
      {
        slug: "listening",
        code: "S1",
        numberLabel: "3.1",
        title: "Listening Lab",
        shortDesc: "Gap-fill & picture MCQ listening with synced clickable script",
        icon: "🎧",
        techBadge: "Synced Transcript",
      },
      {
        slug: "reading",
        code: "S2",
        numberLabel: "3.2",
        title: "Smart Reading",
        shortDesc: "Leveled passages with digital evidence highlighter & tap-dictionary",
        icon: "📖",
        techBadge: "Highlighter + Glossary",
      },
      {
        slug: "writing",
        code: "S3",
        numberLabel: "3.3",
        title: "Writing Studio",
        shortDesc: "Sentence building, KET emails (25+ words) & 3-picture stories",
        icon: "✍️",
        techBadge: "Live Word & Rule Coach",
      },
      {
        slug: "speaking",
        code: "S4",
        numberLabel: "3.4",
        title: "Speaking Lab",
        shortDesc: "AI mic pronunciation check, picture differences & voice recorder",
        icon: "🎙️",
        techBadge: "Speech AI + Recorder",
      },
    ],
  },
];

export const GROUP_MEMBERS: GroupMember[] = [
  {
    id: "member-1",
    name: "Student 1 (Project Lead)",
    studentId: "HSU-220001",
    roleTitle: "System Architect & Vocabulary Hub Designer",
    avatarInitials: "S1",
    avatarBg: "#dcfce7",
    assignedPillar: "vocabulary",
    bio: "Designed the 2-axis Cambridge navigation architecture and developed the 4 interactive Vocabulary subpages (Pre-A1 to A2 KET).",
  },
  {
    id: "member-2",
    name: "Student 2",
    studentId: "HSU-220002",
    roleTitle: "Grammar Curriculum & Quiz Designer",
    avatarInitials: "S2",
    avatarBg: "#fef3c7",
    assignedPillar: "grammar",
    bio: "Structured the leveled Grammar modules, Sentence Builder activities, Error Detective tasks, and classroom Grammar Quiz Show.",
  },
  {
    id: "member-3",
    name: "Student 3",
    studentId: "HSU-220003",
    roleTitle: "Four-Skills Multimedia & EdTech Designer",
    avatarInitials: "S3",
    avatarBg: "#e0f2fe",
    assignedPillar: "skills",
    bio: "Curated the integrated Listening, Smart Reading, Guided Writing, and AI Speaking practice rooms for young learners.",
  },
];

export function getLevelMeta(levelId: string | null | undefined): LevelMeta {
  return (
    CAMBRIDGE_LEVELS.find((lv) => lv.id === levelId) || CAMBRIDGE_LEVELS[0]
  );
}

export function findSubpageByQuickCode(rawCode: string): {
  path: string;
  subpage: SubpageItem;
  pillar: NavPillar;
} | null {
  const clean = rawCode.replace(/^#/, "").trim().toUpperCase();
  for (const pillar of NAV_PILLARS) {
    for (const sub of pillar.subpages) {
      if (sub.code === clean) {
        return {
          path: `${pillar.basePath}/${sub.slug}`,
          subpage: sub,
          pillar,
        };
      }
    }
  }
  return null;
}