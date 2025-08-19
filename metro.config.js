// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Make sure "ass" is not treated as source but as asset
config.resolver.assetExts = [...config.resolver.assetExts, "ass"];

module.exports = config;
