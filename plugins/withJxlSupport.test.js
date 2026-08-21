const assert = require('node:assert/strict');
const test = require('node:test');
const {
  addAndroidDependency,
  addIosRegistration,
} = require('./withJxlSupport');

test('adds and upgrades the Android JXL dependency idempotently', () => {
  const initial = 'android {}\n\ndependencies {\n    implementation("example:one:1")\n}\n';
  const added = addAndroidDependency(initial);

  assert.match(added, /jxl-coder-glide:2\.6\.0/);
  assert.equal(addAndroidDependency(added), added);
  assert.doesNotMatch(
    addAndroidDependency("dependencies {\n  implementation 'io.github.awxkee:jxl-coder-glide:2.2.0'\n}"),
    /2\.2\.0/,
  );
});

test('registers the iOS JXL coder idempotently', () => {
  const initial = `import Expo
import React

@main
class AppDelegate: ExpoAppDelegate {
  public override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}
`;
  const added = addIosRegistration(initial);

  assert.match(added, /import SDWebImageJPEGXLCoder/);
  assert.match(added, /SDImageCodersManager\.shared\.addCoder/);
  assert.equal(addIosRegistration(added), added);
});
