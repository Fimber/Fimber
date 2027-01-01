/// <reference types="vite/client" />

/** Published posts without their text, built from src/data/articles by the plugin in vite.config.ts */
declare module 'virtual:post-summaries' {
  const posts: import('./types').PostSummary[];
  export default posts;
}

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
