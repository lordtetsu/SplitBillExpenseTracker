module.exports = {
  preset: '@react-native/jest-preset',
  // Shared fakes, not suites.
  testPathIgnorePatterns: ['/node_modules/', '/__tests__/helpers/'],
  // React Navigation and its native deps ship untranspiled ESM.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
};
