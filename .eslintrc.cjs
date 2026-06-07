module.exports = {
  root: true,
  env: {
    es2022: true,
  },
  extends: ['eslint:recommended'],
  ignorePatterns: ['node_modules/', 'dist/', 'coverage/'],
  overrides: [
    {
      files: ['server/**/*.js'],
      env: {
        node: true,
        jest: true,
      },
      parserOptions: {
        ecmaVersion: 'latest',
      },
    },
    {
      files: ['client/**/*.{js,jsx}'],
      env: {
        browser: true,
        node: true,
      },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
      settings: {
        react: {
          version: 'detect',
        },
      },
      extends: ['eslint:recommended', 'plugin:react/recommended', 'plugin:react-hooks/recommended'],
      rules: {
        'react/react-in-jsx-scope': 'off',
        'react/prop-types': 'off',
      },
    },
  ],
};
