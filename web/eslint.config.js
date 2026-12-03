const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const jsdoc = require('eslint-plugin-jsdoc');

const exportedDeclarationContexts = [
  'ExportNamedDeclaration > ClassDeclaration',
  'ExportNamedDeclaration > FunctionDeclaration',
  'ExportNamedDeclaration > VariableDeclaration',
  'ExportNamedDeclaration > TSInterfaceDeclaration',
  'ExportNamedDeclaration > TSTypeAliasDeclaration',
  'ExportNamedDeclaration > TSEnumDeclaration',
  'ExportDefaultDeclaration',
];

const componentApiContexts = [
  'PropertyDefinition[value.callee.name=/^(input|output|model)$/]',
  'PropertyDefinition[value.callee.object.name=/^(input|model)$/]',
];

const requireDocumentation = (contexts) => [
  'error',
  {
    require: {
      ClassDeclaration: false,
      FunctionDeclaration: false,
      MethodDefinition: false,
      ArrowFunctionExpression: false,
      FunctionExpression: false,
    },
    contexts,
  },
];

module.exports = defineConfig([
  {
    ignores: [
      'dist/**',
      '.angular/**',
      'node_modules/**',
      'coverage/**',
      'src/app/core/api/api-types.ts',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    plugins: { jsdoc },
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'jsdoc/require-jsdoc': requireDocumentation(exportedDeclarationContexts),
      'jsdoc/no-blank-blocks': 'error',
      'jsdoc/no-blank-block-descriptions': 'error',
      'jsdoc/check-tag-names': ['error', { definedTags: ['remarks', 'typeParam'] }],
    },
  },
  {
    files: ['src/app/shared/ui/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': requireDocumentation([
        ...exportedDeclarationContexts,
        ...componentApiContexts,
      ]),
    },
  },
  {
    files: ['src/app/shared/ui/button/button.component.ts'],
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', 'src/testing/**/*.ts', 'e2e/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-ngsrc': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
]);
