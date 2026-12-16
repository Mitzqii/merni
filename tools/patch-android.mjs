// Ajustes no projeto Android gerado pelo Capacitor:
// tela deitada (gira sozinha entre os dois lados) e tela cheia sem barra de status.
import { readFileSync, writeFileSync } from 'node:fs';

const manifest = 'android/app/src/main/AndroidManifest.xml';
let m = readFileSync(manifest, 'utf8');
if (!m.includes('screenOrientation')) {
  m = m.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="sensorLandscape"');
}
// Android 10 ou mais antigo precisa de permissão para gravar o backup em Documentos
if (!m.includes('WRITE_EXTERNAL_STORAGE')) {
  m = m.replace('<application', '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />\n\n    <application');
}
writeFileSync(manifest, m);

const styles = 'android/app/src/main/res/values/styles.xml';
let s = readFileSync(styles, 'utf8');
s = s.replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/, '$1\n        <item name="android:windowFullscreen">true</item>');
writeFileSync(styles, s);
// Assinatura fixa: toda versão usa a mesma chave (signing/debug.keystore),
// então o Android aceita instalar por cima e o save continua.
const gradle = 'android/app/build.gradle';
let g = readFileSync(gradle, 'utf8');
if (!g.includes('signing/debug.keystore')) {
  g = g.replace(/android\s*\{/, `android {
    signingConfigs {
        debug {
            storeFile file('../../signing/debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }`);
  writeFileSync(gradle, g);
}
console.log('Android ajustado: sensorLandscape + tela cheia + chave fixa');
