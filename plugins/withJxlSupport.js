const { withAppBuildGradle, withAppDelegate } = require('expo/config-plugins');

// jxl-coder-glide 2.6.0 targets the same Glide 5.0.5 release as Expo Image 56.
const ANDROID_DEPENDENCY = 'io.github.awxkee:jxl-coder-glide:2.6.0';
const IOS_IMPORTS = ['import SDWebImage', 'import SDWebImageJPEGXLCoder'];
const IOS_REGISTRATION =
  'SDImageCodersManager.shared.addCoder(SDImageJPEGXLCoder.shared)';

function addAndroidDependency(buildGradle) {
  const dependencyPattern = /io\.github\.awxkee:jxl-coder-glide:[^'"\s)]+/;

  if (dependencyPattern.test(buildGradle)) {
    return buildGradle.replace(dependencyPattern, ANDROID_DEPENDENCY);
  }

  const dependenciesBlock = /dependencies\s*\{/;
  if (!dependenciesBlock.test(buildGradle)) {
    throw new Error('Unable to find the Android dependencies block for JXL support.');
  }

  return buildGradle.replace(
    dependenciesBlock,
    `dependencies {\n    implementation '${ANDROID_DEPENDENCY}'`,
  );
}

function addIosRegistration(appDelegate) {
  let contents = appDelegate;

  const missingImports = IOS_IMPORTS.filter((item) => !contents.includes(item));
  if (missingImports.length > 0) {
    const mainIndex = contents.indexOf('@main');
    if (mainIndex < 0) {
      throw new Error('Unable to find @main in the iOS AppDelegate for JXL support.');
    }
    contents = `${contents.slice(0, mainIndex)}${missingImports.join('\n')}\n\n${contents.slice(mainIndex)}`;
  }

  if (contents.includes(IOS_REGISTRATION)) {
    return contents;
  }

  const launchMethodIndex = contents.indexOf('didFinishLaunchingWithOptions');
  if (launchMethodIndex < 0) {
    throw new Error('Unable to find didFinishLaunchingWithOptions in the iOS AppDelegate.');
  }

  const methodBodyIndex = contents.indexOf(') -> Bool {', launchMethodIndex);
  if (methodBodyIndex < 0) {
    throw new Error('Unable to find the iOS launch method body for JXL support.');
  }

  const insertionIndex = methodBodyIndex + ') -> Bool {'.length;
  return `${contents.slice(0, insertionIndex)}\n    ${IOS_REGISTRATION}${contents.slice(insertionIndex)}`;
}

function withJxlSupport(config) {
  config = withAppBuildGradle(config, (gradleConfig) => {
    gradleConfig.modResults.contents = addAndroidDependency(
      gradleConfig.modResults.contents,
    );
    return gradleConfig;
  });

  return withAppDelegate(config, (appDelegateConfig) => {
    if (appDelegateConfig.modResults.language !== 'swift') {
      throw new Error('Kiwi JXL support requires a Swift AppDelegate.');
    }
    appDelegateConfig.modResults.contents = addIosRegistration(
      appDelegateConfig.modResults.contents,
    );
    return appDelegateConfig;
  });
}

module.exports = withJxlSupport;
module.exports.addAndroidDependency = addAndroidDependency;
module.exports.addIosRegistration = addIosRegistration;
