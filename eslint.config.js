import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

export default defineConfig([
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,js,mjs,jsx,ts,mts}'],
  },

  // Generated output and local editor tooling, none of it is project source.
  globalIgnores([
    '**/dist/**',
    '**/dist-ssr/**',
    '**/coverage/**',
    '**/.nuxt/**',
    '**/.output/**',
    '**/.nitro/**',
    '**/.data/**',
    '.github/modernize/**',
  ]),

  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },

  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.{ts,mts,vue}'],
    extends: [tseslint.configs.recommended],
  },
  {
    name: 'app/vue-typescript',
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    // Nuxt auto-imports are not visible to ESLint. Undefined names are reported by
    // `npm run typecheck`, which reads the generated declarations.
    name: 'app/nuxt-auto-imports',
    files: ['**/*.{ts,mts,vue}'],
    rules: { 'no-undef': 'off' },
  },
  {
    // In these folders Nuxt derives the route or layout name from the file name.
    name: 'app/nuxt-file-names',
    files: ['pages/**/*.vue', 'layouts/**/*.vue', 'error.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  skipFormatting,
])
