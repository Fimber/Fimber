import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { vitePrerenderPlugin } from 'vite-prerender-plugin';
import { readdirSync, readFileSync } from 'fs';
import { parseArticle, publishedNewestFirst } from './src/lib/frontmatter';

// One page per published Markdown file in src/data/articles
const articlesDir = path.resolve(__dirname, 'src/data/articles');
const postPrerenderRoutes = publishedNewestFirst(
  readdirSync(articlesDir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parseArticle(name.replace(/\.md$/, ''), readFileSync(path.join(articlesDir, name), 'utf8')))
).map((post) => `/blog/${post.id}`);

/**
 * The prerender script is bundled for the browser, so it loads react-dom/server.browser,
 * which opens a MessageChannel at import time. In Node an open MessagePort keeps the
 * process alive, so `vite build` never exited after prerendering. Track channels opened
 * during the build and close them once the bundle is written.
 */
function closePrerenderChannels(): Plugin {
  const opened: MessageChannel[] = [];
  let NativeChannel: typeof MessageChannel | undefined;
  return {
    name: 'close-prerender-channels',
    apply: 'build',
    buildStart() {
      if (NativeChannel || typeof MessageChannel !== 'function') return;
      NativeChannel = MessageChannel;
      const Native = NativeChannel;
      globalThis.MessageChannel = class extends Native {
        constructor() {
          super();
          opened.push(this);
        }
      };
    },
    closeBundle() {
      for (const channel of opened.splice(0)) {
        channel.port1.close();
        channel.port2.close();
      }
      if (NativeChannel) globalThis.MessageChannel = NativeChannel;
      NativeChannel = undefined;
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      closePrerenderChannels(),
      vitePrerenderPlugin({
        renderTarget: '#root',
        prerenderScript: path.resolve(__dirname, 'src/prerender.tsx'),
        additionalPrerenderRoutes: ['/blog', '/writing', ...postPrerenderRoutes],
        previewMiddlewareFallback: '/index.html',
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) {
              // Article text lives in its own chunk so the home page JS stays small
              if (id.includes('/data/articles/')) {
                return 'articles';
              }
              if (id.includes('BlogPostRoute') || id.includes('BlogPostPage')) {
                return 'blog-post';
              }
              return;
            }
            if (id.includes('motion')) return 'vendor-motion';
            if (id.includes('lucide-react')) return 'vendor-icons';
            // Keep the server renderer (used only by the prerender script) out of the client vendor chunk
            if (id.includes('react-dom-server') || id.includes('react-dom/server')) return;
            if (id.includes('react-dom') || id.includes('react/')) return 'vendor-react';
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
