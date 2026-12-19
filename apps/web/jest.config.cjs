/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests'],
  moduleFileExtensions: ['ts', 'js', 'json', 'vue', 'mjs'],
  transform: {
    '^.+\\.vue$': ['@vue/vue3-jest', { tsConfig: 'tsconfig.test.json' }],
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }],
    // Pacotes ESM (Pinia 4, PrimeVue v4 e utilitários) viram CJS para o Jest.
    '^.+\\.m?js$': [
      'babel-jest',
      { presets: [['@babel/preset-env', { targets: { node: 'current' } }]] },
    ],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(primevue|@primevue|@primeuix|pinia|nostics|perfect-debounce)/)',
  ],
  setupFiles: ['<rootDir>/tests/setup.ts'],
  moduleNameMapper: {
    // @primevue/themes só publica ESM (condição "import"); aponta direto para os arquivos.
    '^@primevue/themes$': '<rootDir>/node_modules/@primevue/themes/index.mjs',
    '^@primevue/themes/(.*)$': '<rootDir>/node_modules/@primevue/themes/$1/index.mjs',
    '^@/config/env$': '<rootDir>/tests/stubs/ambiente.ts',
    '\\.(css|less|sass|scss)$': '<rootDir>/tests/stubs/vazio.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  clearMocks: true,
}
