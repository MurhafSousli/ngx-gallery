import { defineMain } from '@storybook/angular-vite/node';
import remarkGfm from 'remark-gfm';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchForWorkspaceRoot } from 'vite';

// Fix generating a cache directory inside projects/ng-gallery/node_modules for Storybook when using Vite with a monorepo setup
process.env.CACHE_DIR ??= resolve(dirname(fileURLToPath(import.meta.url)), '../../../node_modules/.cache');

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-a11y',
    {
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } }
    }
  ],
  framework: { name: '@storybook/angular-vite', options: {} },
  viteFinal: async config => {
    // Extend server.fs.allow to include the workspace root node_modules
    config.server = config.server || {};
    config.server.fs = config.server.fs || {};
    config.server.fs.allow = [...(config.server.fs.allow || []), searchForWorkspaceRoot(process.cwd())];

    // Browsers with native light-dark(); older targets make Lightning CSS emit a broken fallback
    config.build = { ...config.build, cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] };

    // Preserve your existing custom plugin
    config.plugins = config.plugins || [];
    config.plugins.push({
      name: 'strip-mocker-entry-script',
      enforce: 'post',
      transformIndexHtml(html) {
        // Remove the hardcoded <script src="/vite-inject-mocker-entry.js"> tag
        return html.replace(/<script[^>]*src="\/vite-inject-mocker-entry\.js"[^>]*><\/script>/g, '');
      }
    });

    return config;
  },
  staticDirs: [
    './public' // 👈 serves mock versions.json for local testing
  ],
  storySorts: [
    {
      order: [
        'Documentations',
        [
          'Introduction',
          'Getting Started',
          'Defining Template',
          'Layout',
          'Alignment',
          'Item Templates',
          'Using Images',
          'Styling',
          'Smooth Scrolling',
          'Scroll-Driven Animations',
          'a11y',
          'i18n'
        ],
        'Addons',
        ['Autoplay', 'Autoheight'],
        '*'
      ]
    }
  ]
});
