// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

module.exports = (async () => {
  const config = await getDefaultConfig(__dirname);
  // Enable support for "exports" maps (needed for firebase/auth/react-native)
  config.resolver.unstable_enablePackageExports = true;
  return config;
})();
