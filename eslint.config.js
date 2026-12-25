// @ts-check
const eslint = require('@eslint/js');
const { defineConfig, globalIgnores } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const globals = require('globals');
const eslintConfigPrettier = require('eslint-config-prettier/flat');
const unusedImports = require('eslint-plugin-unused-imports');
const importX = require('eslint-plugin-import-x');

module.exports = defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/coverage/**',
    '**/dist/**',
    '**/.angular/**',
    '**/out-tsc/**',
    '**/storybook-static/**'
  ]),
  { files: ['**/*.{js,mjs,cjs}'], extends: [eslint.configs.recommended], languageOptions: { globals: globals.node } },
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    plugins: { 'unused-imports': unusedImports, 'import-x': importX },
    rules: {
      'unused-imports/no-unused-imports': 'error',
      'import-x/order': [
        'error',
        {
          groups: [['builtin', 'external', 'internal', 'unknown'], ['parent', 'sibling', 'index'], 'object', 'type'],
          pathGroups: [{ pattern: '#**', group: 'sibling' }],
          pathGroupsExcludedImportTypes: ['builtin']
        }
      ]
    }
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended
    ],
    processor: angular.processInlineTemplates,
    rules: {}
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {}
  },
  eslintConfigPrettier
]);
