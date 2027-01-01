import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { vitePrerenderPlugin } from 'vite-prerender-plugin';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { parseArticle, publishedNewestFirst } from './src/lib/frontmatter';
import { readMinutes } from './src/lib/postMeta';
import type { PostSummary } from './src/types';

// One page per published Markdown file in src/data/articles
const articlesDir = path.resolve(__dirname, 'src/data/articles');
const readPublishedPosts = () =>
  publishedNewestFirst(
    readdirSync(articlesDir)
      .filter((name) => name.endsWith('.md'))
      .map((name) => parseArticle(name.replace(/\.md$/, ''), readFileSync(path.join(articlesDir, name), 'utf8')))
  );
const postPrerenderRoutes = readPublishedPosts().map((post) => `/blog/${post.id}`);

/**
 * Serves `virtual:post-summaries`: every published post without its text. Lists only need titles, dates
 * and read times, so the home page does not have to download all the articles.
 */
function postSummaries(): Plugin {
  const id = '\0virtual:post-summaries';
  return {
    name: 'post-summaries',
    resolveId: (source) => (source === 'virtual:post-summaries' ? id : undefined),
    load(loadId) {
      if (loadId !== id) return;
      const posts: PostSummary[] = readPublishedPosts().map(({ content, ...post }) => ({
        ...post,
        minutes: readMinutes({ content }),
        card: existsSync(path.resolve(__dirname, `public/images/cards/${post.id}.webp`)) ? `/images/cards/${post.id}.webp` : undefined,
      }));
      return `export default ${JSON.stringify(posts)}`;
    },
    // Dev only: pick up edited, added and deleted articles
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (!file.endsWith('.md') || path.dirname(path.resolve(file)) !== articlesDir) return;
        const mod = server.moduleGraph.getModuleById(id);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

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

/**
 * Puts the stylesheet inside every built page, so the first paint does not wait for a second download.
 * Runs after the prerender plugin has written its pages. The .css file is still emitted.
 */
function inlineCss(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const page of Object.values(bundle)) {
          if (page.type !== 'asset' || !page.fileName.endsWith('.html')) continue;
          let inlined = 0;
          page.source = String(page.source).replace(
            /<link rel="stylesheet"[^>]*? href="\/([^"]+\.css)"[^>]*>/g,
            (tag, fileName: string) => {
              const css = bundle[fileName];
              if (css?.type !== 'asset') return tag;
              inlined++;
              return `<style>${String(css.source).trim()}</style>`;
            }
          );
          if (!inlined) this.warn(`${page.fileName}: no stylesheet was inlined`);
        }
      },
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      postSummaries(),
      closePrerenderChannels(),
      vitePrerenderPlugin({
        renderTarget: '#root',
        prerenderScript: path.resolve(__dirname, 'src/prerender.tsx'),
        additionalPrerenderRoutes: ['/blog', '/writing', ...postPrerenderRoutes],
        previewMiddlewareFallback: '/index.html',
      }),
      inlineCss(),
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
            if (!id.includes('node_modules')) return;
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
