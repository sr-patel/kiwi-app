# Kiwi App

Kiwi is an Expo client for browsing and playing media from a Kiwi server.

## Requirements

- Node.js 20.19 or newer
- npm
- Android Studio for Android native builds
- Xcode and CocoaPods for iOS native builds

## Development

```sh
npm install
npm start
```

The first launch asks for the Kiwi server URL. Local-network HTTP servers are supported by the native apps.

JXL decoding is included in development and production builds:

- Android uses `jxl-coder-glide` with the same Glide version as `expo-image`.
- iOS uses `SDWebImageJPEGXLCoder` and registers it during application launch.
- Web uses the server preview endpoint because browser JXL support is not consistent.

These are native dependencies, so JXL support is not available in Expo Go. After changing native configuration, regenerate and rebuild the relevant platform:

```sh
npm run prebuild:android
npm run android
```

On macOS, regenerate iOS with `npx expo prebuild --platform ios --clean`, then run `npm run ios`.

## Releases

Push a version tag such as `v1.1` to create a GitHub release automatically. The release workflow performs a clean Expo prebuild, builds the Android release variant, and attaches both `kiwi-<version>.apk` and its SHA-256 checksum to the release.

The APK currently uses Expo's generated debug signing key, so it is intended for direct sideloading rather than Play Store submission. Configure a private production keystore before publishing to an app store.

## Checks

```sh
npm run typecheck
npm test
npx expo-doctor
```

## SDK 56 constraint

Expo Doctor reports the known Hermes V1 memory regression for SDK 56. Expo's fix requires SDK 57, so the warning remains while this project is intentionally pinned to SDK 56.
