import { defineMain } from '@storybook/angular-vite/node';
import remarkGfm from 'remark-gfm';
import { searchForWorkspaceRoot } from 'vite';

export default defineMain({
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(ts|tsx)'
  ],
  addons: [
    '@storybook/addon-a11y',
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          }
        }
      }
    }
  ],
  framework: {
    name: '@storybook/angular-vite',
    options: {}
  },
  viteFinal: async (config) => {
    // Extend server.fs.allow to include the workspace root node_modules
    config.server = config.server || {};
    config.server.fs = config.server.fs || {};
    config.server.fs.allow = [
      ...(config.server.fs.allow || []),
      searchForWorkspaceRoot(process.cwd()),
    ];

    // Preserve your existing custom plugin
    config.plugins = config.plugins || [];
    config.plugins.push({
      name: 'strip-mocker-entry-script',
      enforce: 'post',
      transformIndexHtml(html) {
        // Remove the hardcoded <script src="/vite-inject-mocker-entry.js"> tag
        return html.replace(
          /<script[^>]*src="\/vite-inject-mocker-entry\.js"[^>]*><\/script>/g,
          ''
        );
      },
    });

    return config;
  },
  staticDirs: [
    '../src',
    './public', // 👈 serves mock versions.json for local testing
  ],
  storySorts: [{ order: ['Documentations', ['Introduction', 'Getting Started', 'Defining Template', 'Layout', 'Alignment', 'Item Templates', 'Using Images', 'Styling', 'a11y', 'i18n'], 'Addons', ['Autoplay', 'Autoheight'], '*'] }],
});
