import js from '@eslint/js';
import globals from 'globals';

// ─── ESLINT ───────────────────────────────────────────────────
// Рекомендованные правила + проектные проверки, которые раньше были только текстом в CLAUDE.md
export default [
  { ignores: ['node_modules/'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          // Regex только в именованной константе: const ISO_DATE_REGEX = /.../
          selector: 'Literal[regex]:not(VariableDeclarator[id.name=/_REGEX$/] > Literal)',
          message: 'Regex — только в именованной константе *_REGEX, имя говорит, что она матчит',
        },
      ],
    },
  },
];
