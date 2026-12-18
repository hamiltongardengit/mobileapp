module.exports = {
  root: true,
  extends: ['expo'],
  ignorePatterns: ['node_modules', 'dist', '.expo'],
  rules: { 'no-console': ['warn', { allow: ['warn', 'error'] }] },
};
