export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  image?: string;
  status: 'published' | 'draft';
  date: string;
  updatedAt: string;
}

/** What lists and page heads need. The article text is loaded separately, only on its own page. */
export type PostSummary = Omit<BlogPost, 'content'> & {
  minutes: number;
  /** Illustrated card in public/images/cards, if the article has one */
  card?: string;
};

export interface Service {
  num: string;
  iconName: 'edit' | 'search' | 'code' | 'calendar' | 'book-open';
  title: string;
  description: string;
  proof: string;
  proofLink?: { label: string; href: string };
}

export interface Project {
  client: string;
  title: string;
  metrics: string[];
  link: string;
  date: string;
  featured?: boolean;
}

export interface Experience {
  date: string;
  company: string;
  description: string;
  metric?: string;
  /** e.g. Agency, Scraping — shown on timeline */
  category?: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  initials: string;
  colorClass: string;
}
