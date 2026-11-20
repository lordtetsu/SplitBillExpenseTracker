module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation and its native deps ship untranspiled ESM.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
};
