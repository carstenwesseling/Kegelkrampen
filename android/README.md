# Android-App Kegelkrampen

Die App ist eine **Trusted Web Activity (TWA)**: Sie öffnet https://kegelkrampen.de im Vollbild über Chrome.
Änderungen an der Seite sind sofort in der App, eine neue APK ist nur für Änderungen an der App selbst
(Name, Symbol, Adresse) nötig. Ohne Chrome öffnet die App die Seite in einer WebView.

- Paketname: `de.kegelkrampen.app`
- Verknüpfung mit der Seite: `public/.well-known/assetlinks.json` (wird mit `npm start` nach `dist/.well-known/` kopiert)
  enthält den SHA-256-Fingerabdruck des Signierschlüssels. Nur wenn die Datei unter
  https://kegelkrampen.de/.well-known/assetlinks.json erreichbar ist, zeigt die App keine Adressleiste.
- Offline: Die Seite hat einen Service Worker (`public/sw.js`) und den Offline-Speicher von Firestore;
  die App startet dadurch auch ohne Netz, Eingaben werden später übertragen.

## Bauen

Voraussetzungen: JDK 17+, Android SDK (Plattform 36, Build-Tools 36). Mindestens Android 7.0 (API 24).

1. `android/local.properties` mit `sdk.dir=/pfad/zum/android-sdk` anlegen (oder `ANDROID_HOME` setzen).
2. `android/keystore.properties` nach dem Muster `keystore.properties.example` anlegen
   (Signierschlüssel `kegelkrampen-release.jks`, nicht im Repository – gut aufbewahren!).
3. `cd android && ./gradlew assembleRelease`
4. APK: `android/app/build/outputs/apk/release/app-release.apk`

Für ein Update der App `versionCode` (und `versionName`) in `app/build.gradle` erhöhen und mit **demselben**
Schlüssel signieren – sonst lässt Android das Update nicht über die alte App installieren.
