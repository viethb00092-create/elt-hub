export type Lang = "en" | "vi";

export type IconName =
  | "arrow"
  | "book"
  | "check"
  | "chevron"
  | "close"
  | "download"
  | "heart"
  | "menu"
  | "search"
  | "sparkle"
  | "users";

export type UserRole = "admin" | "member";

export type AdminPermissions = {
  canPublishResources: boolean;
  canPublishTheory: boolean;
  canApprovePending: boolean;
  canDeleteArticles: boolean;
  canBulkImport: boolean;
  canBulkForum: boolean;
  canAiExpand: boolean;
  canManageMedia: boolean;
  canSeedData: boolean;
};

export type ManagedAdmin = {
  email: string;
  name: string;
  enabled: boolean;
  permissions: AdminPermissions;
  addedBy: string;
  updatedAt: string;
  updatedAtMs: number;
};

export type User = {
  uid: string;
  email: string;
  name: string;
  initials: string;
  role: UserRole;
  isSuperAdmin?: boolean;
  permissions?: AdminPermissions;
};

export type ArticleLayout = "standard" | "zigzag";

export type ArticleSection = {
  heading: string;
  body: string;
  image?: string;
  caption?: string;
  videoUrl?: string;
};

export type ResourceStatus = "approved" | "pending";

export type Resource = {
  id: string;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  category: string;
  level: string;
  author: string;
  initials: string;
  color: string;
  image: string;
  downloads: string;
  downloadCount?: number;
  attachmentUrl?: string;
  attachmentName?: string;
  status?: ResourceStatus;
  submittedByUid?: string;
  publishedAt: string;
  createdAtMs?: number;
  layout?: ArticleLayout;
  videoUrl?: string;
  sections: ArticleSection[];
  sectionsEn?: ArticleSection[];
};

export type TheoryModule = {
  id: string;
  title: string;
  titleEn?: string;
  label: string;
  text: string;
  textEn?: string;
  author: string;
  initials: string;
  color: string;
  publishedAt: string;
  createdAtMs?: number;
  image: string;
  layout?: ArticleLayout;
  videoUrl?: string;
  sections: ArticleSection[];
  sectionsEn?: ArticleSection[];
};

export type Comment = {
  id: string;
  author: string;
  initials: string;
  color: string;
  content: string;
  contentEn?: string;
  createdAt: string;
  upvotes: number;
  upvotedBy: string[];
};

export type Discussion = {
  id: string;
  title: string;
  titleEn?: string;
  content: string;
  contentEn?: string;
  author: string;
  initials: string;
  color: string;
  category: string;
  createdAt: string;
  createdAtMs?: number;
  upvotes: number;
  upvotedBy: string[];
  comments: Comment[];
};

export type ToolId =
  | "gameshow"
  | "wheel"
  | "bingo"
  | "quiz"
  | "scramble"
  | "exit-ticket"
  | "worksheet";

export type ToolItem = {
  id: ToolId;
  title: string;
  description: string;
  badge: string;
  themeClass: string;
};

export type ToolDeck = {
  id: string;
  ownerUid: string;
  ownerName: string;
  toolId: ToolId;
  title: string;
  rawInput: string;
  bingoSize?: 3 | 4;
  updatedAt: string;
  updatedAtMs: number;
};