param(
    [string]$SdkRoot = $env:ANDROID_HOME,
    [string]$JavaHome = $env:JAVA_HOME,
    [string]$BuildToolsVersion = "34.0.0",
    [string]$PlatformVersion = "android-34",
    [string]$KeystorePath = "$PSScriptRoot\ignes.keystore",
    [string]$KeyAlias = "ignes",
    [string]$KeystorePass = $env:IGNES_KEYSTORE_PASS,
    [string]$OutApk = (Join-Path (Split-Path $PSScriptRoot -Parent) "Ignes.apk"),
    [switch]$SkipIcons
)

$ErrorActionPreference = "Stop"

if (-not $SdkRoot) { throw "Set -SdkRoot or ANDROID_HOME to your Android SDK directory." }
if (-not $JavaHome) { throw "Set -JavaHome or JAVA_HOME to your JDK directory (JDK 11 or 17)." }
if (-not $KeystorePass) {
    $sec = Read-Host "Enter keystore password (at least 6 chars)" -AsSecureString
    $KeystorePass = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    )
}
if ($KeystorePass.Length -lt 6) { throw "Keystore password must be at least 6 characters." }

$repoRoot   = Split-Path $PSScriptRoot -Parent
$webSrc     = Join-Path $repoRoot "web"
$androidDir = $PSScriptRoot
$buildDir   = Join-Path $androidDir "build"
$jdkBin     = Join-Path $JavaHome "bin"
$bt         = Join-Path $SdkRoot "build-tools\$BuildToolsVersion"
$androidJar = Join-Path $SdkRoot "platforms\$PlatformVersion\android.jar"

if (-not $SkipIcons) {
    Write-Host "1) Generating Z logo mipmap icons..."
    python (Join-Path $androidDir "make_icons.py")
    if ($LASTEXITCODE -ne 0) { throw "make_icons.py failed" }
} else {
    Write-Host "1) Reusing existing Z logo mipmap icons..."
}

Write-Host "2) Bundling web/ into assets/www/..."
if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
New-Item -ItemType Directory -Force -Path "$buildDir\gen", "$buildDir\classes", "$buildDir\dex" | Out-Null
$wwwDir = Join-Path $androidDir "assets\www"
if (Test-Path $wwwDir) { Remove-Item -Recurse -Force $wwwDir }
New-Item -ItemType Directory -Force -Path $wwwDir | Out-Null

Copy-Item "$webSrc\index.html" "$wwwDir\index.html"
Copy-Item "$webSrc\styles.css" "$wwwDir\styles.css"
Copy-Item -Recurse "$webSrc\js" "$wwwDir\js"
Copy-Item -Recurse "$webSrc\data" "$wwwDir\data"
Copy-Item -Recurse "$webSrc\assets" "$wwwDir\assets"

Write-Host "3) Compiling Android resources with aapt2..."
& "$bt\aapt2.exe" compile --dir "$androidDir\res" -o "$buildDir\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

& "$bt\aapt2.exe" link `
    -o "$buildDir\unsigned.apk" `
    -I $androidJar `
    --manifest "$androidDir\AndroidManifest.xml" `
    --java "$buildDir\gen" `
    "$buildDir\res.zip" `
    --auto-add-overlay
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "4) Compiling Java sources (target Java 8 bytecode)..."
$javaFiles = @(
    "$androidDir\src\app\ignes\panel\MainActivity.java",
    "$androidDir\src\app\ignes\panel\AssetServer.java",
    "$androidDir\src\app\ignes\panel\BootReceiver.java"
) + (Get-ChildItem -Recurse "$buildDir\gen" -Filter "*.java" | Select-Object -ExpandProperty FullName)

& "$jdkBin\javac.exe" --release 8 -cp $androidJar -d "$buildDir\classes" @javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "5) Converting bytecode to classes.dex with d8 (min-api 23)..."
$classFiles = Get-ChildItem -Recurse "$buildDir\classes" -Filter "*.class" | Select-Object -ExpandProperty FullName
$env:JAVA_HOME = $JavaHome
& "$bt\d8.bat" --release --min-api 23 --lib $androidJar --output "$buildDir\dex" @classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "6) Packaging classes.dex and assets/www/ into APK..."
Copy-Item "$buildDir\unsigned.apk" "$buildDir\with-dex.apk"
& "$jdkBin\jar.exe" -uf "$buildDir\with-dex.apk" -C "$buildDir\dex" classes.dex
if ($LASTEXITCODE -ne 0) { throw "jar -uf classes.dex failed" }
& "$jdkBin\jar.exe" -uf "$buildDir\with-dex.apk" -C "$androidDir" assets
if ($LASTEXITCODE -ne 0) { throw "jar -uf assets failed" }

Write-Host "7) Aligning APK with zipalign..."
& "$bt\zipalign.exe" -p -f 4 "$buildDir\with-dex.apk" "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

Write-Host "8) Signing APK with apksigner..."
if (-not (Test-Path $KeystorePath)) {
    & "$jdkBin\keytool.exe" -genkeypair -v -keystore $KeystorePath -alias $KeyAlias `
        -keyalg RSA -keysize 2048 -validity 10000 `
        -storepass $KeystorePass -keypass $KeystorePass `
        -dname "CN=Ignes,O=Ignes,C=PK"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

& "$bt\apksigner.bat" sign --ks $KeystorePath --ks-key-alias $KeyAlias `
    --ks-pass "pass:$KeystorePass" --key-pass "pass:$KeystorePass" `
    --v1-signing-enabled true --v2-signing-enabled true `
    --out $OutApk "$buildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

Write-Host "9) Verifying APK signature..."
& "$bt\apksigner.bat" verify --verbose $OutApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$sizeMb = [Math]::Round((Get-Item $OutApk).Length / 1MB, 2)
Write-Host "SUCCESS: $OutApk ($sizeMb MB)"
