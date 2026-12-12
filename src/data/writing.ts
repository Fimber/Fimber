/**
 * Published client bylines, listed on /writing and grouped by topic (newest first).
 * Collected 12 Dec 2026 from each publisher's own author page, sitemap or feed.
 * Dates are the dates each publisher shows. Mem0 labels its dates "Updated on".
 * Use each title, URL and date exactly as published. An entry whose date is not
 * YYYY-MM-DD (for example "TODO") stays in this list but is left off the site.
 */

export const WRITING_TOPICS = [
  'Web data and scraping',
  'AI memory and agents',
  'Technical SEO and rendering',
  'Authorization',
  'Frontend and mobile',
] as const;

export type Topic = (typeof WRITING_TOPICS)[number];

export interface Byline {
  title: string;
  client: string;
  url: string;
  /** Publish date, YYYY-MM-DD */
  date: string;
  topic: Topic;
}

export const bylines: Byline[] = [
  // Mem0 (author page: https://mem0.ai/authors/fimber-elemuwa)
  { title: "Multi-Agent Memory Systems: 3 Production Patterns", client: "Mem0", url: "https://mem0.ai/library/agent-memory/multi-agent-memory-systems", date: "2026-09-24", topic: "AI memory and agents" },
  { title: "AI Agent Memory: Build vs. Buy", client: "Mem0", url: "https://mem0.ai/library/agent-memory/ai-agent-memory-build-vs-buy", date: "2026-09-15", topic: "AI memory and agents" },
  { title: "RAG vs. Memory: What AI Agent Developers Need to Know", client: "Mem0", url: "https://mem0.ai/library/agent-memory/rag-vs-ai-memory", date: "2026-09-03", topic: "AI memory and agents" },
  { title: "How to Fix CrewAI Memory in Production with Mem0", client: "Mem0", url: "https://mem0.ai/library/integrations/crewai-memory-production-setup-with-mem0", date: "2026-09-03", topic: "AI memory and agents" },

  // Scrape.do (author page: https://scrape.do/authors/fimber/)
  { title: "Ranking The Top 7 JavaScript Headless Browsers in 2026", client: "Scrape.do", url: "https://scrape.do/blog/javascript-headless-browser/", date: "2025-01-17", topic: "Web data and scraping" },
  { title: "Top 7 Python Headless Browsers in 2026 Compared", client: "Scrape.do", url: "https://scrape.do/blog/python-headless-browser/", date: "2025-01-13", topic: "Web data and scraping" },
  { title: "Selenium in PHP for Web Scraping", client: "Scrape.do", url: "https://scrape.do/blog/selenium-php/", date: "2024-12-27", topic: "Web data and scraping" },
  { title: "Advanced Web Scraping with Cloud Browsers: A Technical Deep Dive", client: "Scrape.do", url: "https://scrape.do/blog/cloud-web-scraping/", date: "2024-12-05", topic: "Web data and scraping" },
  { title: "Puppeteer in PHP: A Comprehensive Guide", client: "Scrape.do", url: "https://scrape.do/blog/puppeteer-php/", date: "2024-11-21", topic: "Web data and scraping" },
  { title: "A Quick Introduction to Selenium in Ruby", client: "Scrape.do", url: "https://scrape.do/blog/selenium-ruby/", date: "2024-11-19", topic: "Web data and scraping" },
  { title: "Advanced Web Scraping Guide With C#", client: "Scrape.do", url: "https://scrape.do/blog/c-sharp-web-scraping/", date: "2024-10-18", topic: "Web data and scraping" },
  { title: "Web Scraping with Selenium and Python - updated guide for 2026", client: "Scrape.do", url: "https://scrape.do/blog/selenium-web-scraping/", date: "2024-10-15", topic: "Web data and scraping" },
  { title: "Advanced TypeScript Web Scraping", client: "Scrape.do", url: "https://scrape.do/blog/advanced-typescript-web-scraping/", date: "2024-10-14", topic: "Web data and scraping" },
  { title: "Web Scraping With C", client: "Scrape.do", url: "https://scrape.do/blog/web-scraping-with-c/", date: "2024-10-14", topic: "Web data and scraping" },
  { title: "Web Scraping With C++", client: "Scrape.do", url: "https://scrape.do/blog/web-scraping-with-cpp/", date: "2024-10-14", topic: "Web data and scraping" },
  { title: "Web Scraping With Playwright", client: "Scrape.do", url: "https://scrape.do/blog/web-scraping-with-playwright/", date: "2024-10-14", topic: "Web data and scraping" },
  { title: "Web Scraping With R", client: "Scrape.do", url: "https://scrape.do/blog/web-scraping-with-r/", date: "2024-10-14", topic: "Web data and scraping" },
  { title: "Selenium in Golang: Step-by-Step Tutorial", client: "Scrape.do", url: "https://scrape.do/blog/selenium-in-golang-step-by-step-tutorial/", date: "2024-10-10", topic: "Web data and scraping" },
  { title: "Web Scraping in Ruby: Advanced Techniques and Best Practices", client: "Scrape.do", url: "https://scrape.do/blog/web-scraping-in-ruby-advanced-techniques-and-best-practices/", date: "2024-09-18", topic: "Web data and scraping" },
  { title: "Advanced Web Scraping Techniques in PHP: A Comprehensive Guide", client: "Scrape.do", url: "https://scrape.do/blog/advanced-web-scraping-techniques-in-php-a-comprehensive-guide/", date: "2024-09-03", topic: "Web data and scraping" },

  // In Plain English (JavaScript in Plain English, on Medium)
  { title: "5 Tips for Scraping E-Commerce Websites Like a Pro", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/5-tips-for-scraping-e-commerce-websites-like-a-pro-ee6e7f15a5f0", date: "2023-08-29", topic: "Web data and scraping" },
  { title: "5 Best Tools to Scrape Data from Any Website in 2023", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/5-best-tools-to-scrape-data-from-any-website-in-2023-430e418c9877", date: "2023-08-22", topic: "Web data and scraping" },
  { title: "Common Anti-Scraping Measures on Websites and How to Bypass Them", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/common-anti-scraping-measures-on-websites-and-how-to-bypass-them-a32de1b066a2", date: "2023-06-20", topic: "Web data and scraping" },
  { title: "Best React Component Libraries for 2024", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/best-react-component-libraries-for-2024-7f0ae810a378", date: "2023-11-29", topic: "Frontend and mobile" },
  { title: "5 Free Figma Component Libraries for Your SaaS App", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/5-free-figma-component-libraries-for-your-saas-app-7e1afa3ec6ab", date: "2023-07-24", topic: "Frontend and mobile" },
  { title: "Building Blocks for Great SaaS UI Design", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/building-blocks-for-great-saas-ui-design-204cb6d304c9", date: "2023-05-22", topic: "Frontend and mobile" },
  { title: "Using Design Tokens to Easily Theme Your SaaS Application", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/using-design-tokens-to-easily-theme-your-saas-application-647b584b49", date: "2023-05-04", topic: "Frontend and mobile" },
  // No matching topic. Keep under Frontend and mobile or remove.
  { title: "8 Best Tools For Creating Internal Documentation", client: "In Plain English", url: "https://medium.com/javascript-in-plain-english/8-best-tools-for-creating-internal-documentation-c834cefdc164", date: "2023-07-03", topic: "Frontend and mobile" },

  // LogRocket (author page: https://blog.logrocket.com/author/fimberelemuwa/)
  { title: "CSR, SSR, pre-rendering: Which rendering technique to choose?", client: "LogRocket", url: "https://blog.logrocket.com/csr-ssr-pre-rendering-which-rendering-technique-choose/", date: "2024-10-28", topic: "Technical SEO and rendering" },
  { title: "How to use CSS to hide scrollbars without impacting scrolling", client: "LogRocket", url: "https://blog.logrocket.com/css-hide-scrollbar/", date: "2025-03-04", topic: "Frontend and mobile" },
  { title: "A practical guide to switch statements in JavaScript", client: "LogRocket", url: "https://blog.logrocket.com/switch-statements-javascript/", date: "2025-02-26", topic: "Frontend and mobile" },
  { title: "A comprehensive guide to JavaScript generators", client: "LogRocket", url: "https://blog.logrocket.com/comprehensive-guide-javascript-generators/", date: "2025-01-24", topic: "Frontend and mobile" },
  { title: "npm vs. npx: What’s the difference?", client: "LogRocket", url: "https://blog.logrocket.com/npm-vs-npx/", date: "2024-12-03", topic: "Frontend and mobile" },
  { title: "Understanding and supporting zoom behaviors on the web", client: "LogRocket", url: "https://blog.logrocket.com/understanding-supporting-zoom-behaviors-web/", date: "2024-10-09", topic: "Frontend and mobile" },
  { title: "MobX adoption guide: Overview, examples, and alternatives", client: "LogRocket", url: "https://blog.logrocket.com/mobx-adoption-guide/", date: "2024-08-22", topic: "Frontend and mobile" },
  { title: "The top headless ecommerce solutions for frontend dev", client: "LogRocket", url: "https://blog.logrocket.com/top-headless-ecommerce-solutions-frontend-dev/", date: "2024-07-09", topic: "Frontend and mobile" },
  { title: "Qwik adoption guide: Overview, examples, and alternatives", client: "LogRocket", url: "https://blog.logrocket.com/qwik-adoption-guide/", date: "2024-06-18", topic: "Frontend and mobile" },
  { title: "6 CSS tools for more efficient and flexible CSS handling", client: "LogRocket", url: "https://blog.logrocket.com/6-css-tools-more-efficient-flexible-css-handling/", date: "2024-05-07", topic: "Frontend and mobile" },
  { title: "CSS Hooks and the state of CSS-in-JS", client: "LogRocket", url: "https://blog.logrocket.com/css-hooks-state-css-in-js/", date: "2024-04-03", topic: "Frontend and mobile" },
  { title: "Comparing React Native BLE libraries", client: "LogRocket", url: "https://blog.logrocket.com/comparing-react-native-ble-libraries/", date: "2024-02-26", topic: "Frontend and mobile" },
  { title: "Best text editors for React", client: "LogRocket", url: "https://blog.logrocket.com/best-text-editors-react/", date: "2023-11-02", topic: "Frontend and mobile" },
  { title: "The elements of responsive typography", client: "LogRocket", url: "https://blog.logrocket.com/elements-responsive-typography/", date: "2023-10-03", topic: "Frontend and mobile" },
  { title: "The 10 best CSS background generators for 2023", client: "LogRocket", url: "https://blog.logrocket.com/best-css-background-generators/", date: "2023-06-26", topic: "Frontend and mobile" },
  { title: "A guide to wrapping in CSS", client: "LogRocket", url: "https://blog.logrocket.com/guide-wrapping-css/", date: "2023-05-10", topic: "Frontend and mobile" },
  { title: "Using CodeGeeX as a GitHub Copilot alternative", client: "LogRocket", url: "https://blog.logrocket.com/using-codegeex-github-copilot-alternative/", date: "2023-02-22", topic: "Frontend and mobile" },
  { title: "Understanding neumorphism in CSS", client: "LogRocket", url: "https://blog.logrocket.com/understanding-neumorphism-css/", date: "2023-01-03", topic: "Frontend and mobile" },
  { title: "Use CSS to style a button with accessibility in mind", client: "LogRocket", url: "https://blog.logrocket.com/css-style-button-accessibility/", date: "2022-09-07", topic: "Frontend and mobile" },
  { title: "Understanding and using the new CSS style queries", client: "LogRocket", url: "https://blog.logrocket.com/new-css-style-queries/", date: "2022-08-23", topic: "Frontend and mobile" },
  { title: "When and how to choose between media queries and container queries", client: "LogRocket", url: "https://blog.logrocket.com/choose-between-media-container-queries/", date: "2022-06-23", topic: "Frontend and mobile" },
  // No matching topic (Unity game development). Consider removing.
  { title: "The basics of lighting in Unity", client: "LogRocket", url: "https://blog.logrocket.com/lighting-basics-unity/", date: "2022-09-21", topic: "Frontend and mobile" },

  // Hackmamba. Publish date not shown on the site: fill in before shipping. No matching topic.
  // Left off the site until the date is supplied (see WRITING below).
  { title: "ImageMagick documentation (Hackmamba Technical Writing Programme capstone)", client: "Hackmamba", url: "https://hackmamba-3f164318.mintlify.app/", date: "TODO", topic: "Frontend and mobile" },

  // Pieces (author page: https://pieces.app/authors/fimber-elemuwa)
  { title: "9 Developer productivity tools for working smarter, not harder", client: "Pieces", url: "https://pieces.app/blog/best-developer-productivity-tools", date: "2025-03-13", topic: "Frontend and mobile" },

  // Permify (ghostwritten, published under Permify's name; listing approved by Ege Aytin, Dec 2026)
  // Matched to drafts Ege reviewed in Aug to Oct 2024. Dates are those shown on permify.co.
  // "TODO": permify.co shows no date on the page (checked Dec 2026), so the entry stays off the site.
  // Drafting dates for reference: auth vs authz Aug 13-17, 2024; Permit.io Aug 21-24, 2024.
  { title: "8 Best Identity and Access Management Tools in 2025", client: "Permify", url: "https://permify.co/post/best-identity-access-management-tools/", date: "TODO", topic: "Authorization" },
  { title: "Microservices Authentication: What is it? [2025]", client: "Permify", url: "https://permify.co/post/microservices-authentication/", date: "2024-12-01", topic: "Authorization" },
  { title: "7 Best Role-Based Access Control (RBAC) Tools of 2025", client: "Permify", url: "https://permify.co/post/rbac-tools/", date: "2024-12-01", topic: "Authorization" },
  { title: "Best OKTA Alternatives For 2025", client: "Permify", url: "https://permify.co/post/best-okta-alternatives/", date: "2024-11-15", topic: "Authorization" },
  { title: "Top 7 Axiomatics Alternatives for 2025", client: "Permify", url: "https://permify.co/post/top-axiomatics-alternatives/", date: "2024-11-12", topic: "Authorization" },
  { title: "Token Based Authentication", client: "Permify", url: "https://permify.co/post/token-based-authentication/", date: "2024-10-28", topic: "Authorization" },
  { title: "Best 8 Permit.io Alternatives & Competitors in 2025", client: "Permify", url: "https://permify.co/post/permit-alternatives/", date: "TODO", topic: "Authorization" },
  { title: "Fine-Grained Authorization: What Is It?", client: "Permify", url: "https://permify.co/post/fine-grained-authorization/", date: "2024-09-02", topic: "Authorization" },
  { title: "Authentication vs Authorization: How are They Different?", client: "Permify", url: "https://permify.co/post/authentication-vs-authorization/", date: "TODO", topic: "Authorization" },

  // SitePoint (author page: https://www.sitepoint.com/author/felemuwa/)
  { title: "How to Center a Div Using CSS Grid", client: "SitePoint", url: "https://www.sitepoint.com/css-grid-center-element/", date: "2023-06-23", topic: "Frontend and mobile" },
  { title: "Top 6 AI Coding Assistants in 2024", client: "SitePoint", url: "https://www.sitepoint.com/ai-coding-assistants/", date: "2023-06-20", topic: "Frontend and mobile" },
];

// No public byline found (checked 12 Dec 2026): Decodo, Bright Data, Prerender.io,
// CodeRabbit, Measure, SearchApi. These publish under staff names or have not published the piece yet.

/** Bylines shown on the site: only entries with a real YYYY-MM-DD date. */
export const WRITING: Byline[] = bylines.filter((b) => /^\d{4}-\d{2}-\d{2}$/.test(b.date));
