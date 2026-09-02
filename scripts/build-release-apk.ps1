# Release APK build script for Kiwi (Windows)
# Uses Expo prebuild + Gradle. Release is signed with the debug keystore
# (fine for sideloading; replace with a production keystore for Play Store).

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "==> Prebuilding Android native project (required after native dependency changes)..."
npx expo prebuild --platform android --clean --no-install
if ($LASTEXITCODE -ne 0) {
  Write-Host "Clean prebuild failed (android folder may be locked). Retrying without --clean..." -ForegroundColor Yellow
  npx expo prebuild --platform android --no-install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

$SdkPath = $env:ANDROID_HOME
if (-not $SdkPath) { $SdkPath = Join-Path $env:LOCALAPPDATA "Android\Sdk" }
if (-not (Test-Path $SdkPath)) {
  Write-Error "Android SDK not found. Install Android Studio or set ANDROID_HOME."
}
$LocalProps = Join-Path $Root "android\local.properties"
("sdk.dir=" + ($SdkPath -replace '\\', '/')) | Set-Content -Path $LocalProps -Encoding ASCII
Write-Host "==> Using Android SDK: $SdkPath"

# Default prebuild sets -Xmx2048m; large RN/Expo apps often OOM during mergeDexRelease.
$GradleProps = Join-Path $Root "android\gradle.properties"
if (Test-Path $GradleProps) {
  $JvmArgs = 'org.gradle.jvmargs=-Xmx6144m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8'
  $content = Get-Content $GradleProps -Raw
  if ($content -match '(?m)^org\.gradle\.jvmargs=') {
    $content = $content -replace '(?m)^org\.gradle\.jvmargs=.*', $JvmArgs
  } else {
    $content = "$JvmArgs`r`n$content"
  }
  Set-Content -Path $GradleProps -Value $content.TrimEnd() -Encoding UTF8
  Write-Host "==> Gradle JVM heap set to 6GB (avoids mergeDexRelease OutOfMemoryError)"
}

Write-Host "==> Building release APK..."
Set-Location (Join-Path $Root "android")
.\gradlew.bat assembleRelease --no-daemon

$ApkPath = Join-Path $Root "android\app\build\outputs\apk\release\app-release.apk"
$OutDir = Join-Path $Root "dist"
$AppConfig = Get-Content (Join-Path $Root "app.json") -Raw | ConvertFrom-Json
$AppVersion = $AppConfig.expo.version
$OutApk = Join-Path $OutDir "kiwi-$AppVersion.apk"

if (Test-Path $ApkPath) {
  New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
  Copy-Item $ApkPath $OutApk -Force
  Write-Host ""
  Write-Host "Release APK ready:" -ForegroundColor Green
  Write-Host $OutApk
} else {
  Write-Error "Build finished but APK not found at $ApkPath"
}
