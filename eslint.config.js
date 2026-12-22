import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    ignores: ['src/**', 'fern/**', '.fern-output/**', 'dist/**'],
  },
];
