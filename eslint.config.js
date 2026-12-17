// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "example/**"],
    // rules: {
    //   "max-lines": [
    //     "warn",
    //     { max: 250, skipBlankLines: true, skipComments: true },
    //   ],
    //   "max-lines-per-function": [
    //     "warn",
    //     { max: 100, skipBlankLines: true, skipComments: true },
    //   ],
    // },
  },
]);
