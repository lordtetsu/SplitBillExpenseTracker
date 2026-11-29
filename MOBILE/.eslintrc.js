module.exports = {
  root: true,
  // Gradle outputs (e.g. the JVM unit-test HTML report from :app:testDebugUnitTest) are not our code.
  ignorePatterns: ['android/**/build/'],
  extends: '@react-native',
  overrides: [
    {
      // ADR-MO-002 Decision 1: domain is pure TypeScript with no outward imports.
      files: ['src/domain/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              'react',
              'react-native',
              'react-native-*',
              '@react-native/*',
              '@react-navigation/*',
              '**/application/**',
              '**/infrastructure/**',
              '**/presentation/**',
              '**/app/**',
            ],
          },
        ],
        'no-restricted-properties': [
          'error',
          {object: 'Date', property: 'now', message: 'Inject a Clock (ADR-MO-002).'},
          {object: 'Math', property: 'random', message: 'Inject an IdGenerator (ADR-MO-002).'},
        ],
        'no-console': 'error',
      },
    },
  ],
};
