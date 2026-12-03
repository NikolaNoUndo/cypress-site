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

export default defineConfig(({ mode }) => {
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
