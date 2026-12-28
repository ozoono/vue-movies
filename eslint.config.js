import js from '@eslint/js'
import globals from 'globals'
import vue from 'eslint-plugin-vue'
import ts from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default ts.config(
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs['flat/recommended'],
  {
    files: ['**/*.{js,ts,vue}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { parser: ts.parser },
    },
  },
  prettier,
  {
    files: ['**/*.{js,ts,vue}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex:
                '^(?:\\.{1,2}/|@/)(?!.*\\.(?:[cm]?[jt]sx?|vue|css|svg|png|jpe?g|webp|gif|avif|ico|json)(?:\\?.*)?$)',
              message: 'Include the file extension in local imports.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-macros-order': [
        'error',
        { order: ['defineEmits', 'defineProps'] },
      ],
      'vue/max-attributes-per-line': ['error', { singleline: 1, multiline: 1 }],
      'vue/first-attribute-linebreak': [
        'error',
        {
          singleline: 'ignore',
          multiline: 'below',
        },
      ],
      'vue/no-template-target-blank': 'error',
      'vue/no-use-v-if-with-v-for': 'error',
      'vue/no-setup-props-reactivity-loss': 'error',
      'vue/no-undef-components': 'error',
      'vue/no-restricted-syntax': [
        'error',
        {
          selector:
            'VExpressionContainer :matches(ConditionalExpression, LogicalExpression, BinaryExpression, ArrowFunctionExpression, AssignmentExpression, UpdateExpression, UnaryExpression)',
          message:
            'Move template logic to a computed value or a named function.',
        },
      ],
    },
  },
)
