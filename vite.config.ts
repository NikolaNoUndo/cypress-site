import { defineConfig, type Plugin } from 'vite';

/** Folds the built script and styles into the page, so it opens by double-click. */
function singleFile(pageName: string): Plugin {
  return {
    name: 'single-file',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle[pageName];
      if (page?.type !== 'asset') throw new Error(`${pageName} missing from the bundle`);
      let html = String(page.source);

      const inline = (name: string, pattern: RegExp, replacement: string) => {
        const tag = html.match(pattern)?.find((match) => match.includes(name));
        if (!tag) throw new Error(`No tag in ${pageName} loads ${name}`);
        html = html.replace(tag, () => replacement);
        delete bundle[name];
      };

      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk') {
          const code = file.code.replaceAll('</script', '<\\/script');
          inline(name, /<script[^>]*><\/script>/g, `<script type="module">${code}</script>`);
        } else if (name.endsWith('.css')) {
          inline(name, /<link[^>]*>/g, `<style>${file.source}</style>`);
        }
      }
      page.source = html;
    },
  };
}

/** Single-file builds into dist-<mode>: `html` folds index.html, `site` the landing page, `soon` the coming-soon page, `footer` the footer study. */
const singlePages: Record<string, string> = { html: 'index.html', site: 'dark-grid.html', soon: 'coming-soon.html', footer: 'footer.html' };

/**
 * Names the landing page index.html in the plain build, and loads its script and styles as plain
 * files (a deferred classic script, no crossorigin), so it also runs when opened by double-click.
 */
function asIndex(pageName: string): Plugin {
  return {
    name: 'as-index',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle[pageName];
      if (page?.type !== 'asset') throw new Error(`${pageName} missing from the bundle`);
      page.fileName = 'index.html';
      page.source = String(page.source)
        .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>')
        .replace(/ crossorigin(?=[ >])/g, '');
    },
  };
}

export default defineConfig(({ mode }) => {
  // The plain build (dist-plain, pushed to the `site` branch): the landing page as plain files anyone can
  // read and host, index.html, style.css, script.js and assets/, unminified.
  if (mode === 'plain') {
    return {
      base: './',
      build: {
        outDir: 'dist-plain',
        assetsInlineLimit: 0,
        modulePreload: false,
        minify: false,
        cssMinify: false,
        cssCodeSplit: false,
        rollupOptions: {
          input: 'dark-grid.html',
          output: {
            format: 'iife',
            entryFileNames: 'script.js',
            assetFileNames: (asset) => (asset.names.some((n) => n.endsWith('.css')) ? 'style.css' : 'assets/[name][extname]'),
          },
        },
      },
      plugins: [asIndex('dark-grid.html')],
    };
  }

  const singlePage = singlePages[mode];
  if (!singlePage) {
    return {
      server: { port: 5190, strictPort: true },
      build: { rollupOptions: { input: { main: 'index.html', darkGrid: 'dark-grid.html', comingSoon: 'coming-soon.html', footer: 'footer.html', banner: 'banner.html' } } },
    };
  }
  return {
    server: { port: 5190, strictPort: true },
    base: './',
    build: {
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      modulePreload: false,
      outDir: `dist-${mode}`,
      rollupOptions: { input: singlePage },
    },
    plugins: [singleFile(singlePage)],
  };
});
