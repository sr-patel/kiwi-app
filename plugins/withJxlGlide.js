const { withAppBuildGradle } = require('@expo/config-plugins');

const JXL_GLIDE_DEP = "    implementation 'io.github.awxkee:jxl-coder-glide:2.2.0'";

function addJxlGlideDependency(buildGradle) {
  if (buildGradle.includes('jxl-coder-glide')) {
    return buildGradle;
  }
  return buildGradle.replace(
    /dependencies\s*\{/,
    `dependencies {\n${JXL_GLIDE_DEP}`,
  );
}

module.exports = function withJxlGlide(config) {
  return withAppBuildGradle(config, (config) => {
    config.modResults.contents = addJxlGlideDependency(config.modResults.contents);
    return config;
  });
};
