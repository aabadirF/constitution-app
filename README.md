# Ethiopian Constitution – Reader (Android)

An offline Android app for reading the **Constitution of the Federal Democratic Republic of Ethiopia – First Amendment (2026)**.

* A library scene: each language edition stands on a wooden shelf as a real book.
  Tap a book, or drag it onto the spotlit lectern; the old book flies back to its place on the shelf.
* On launch the **Amharic & English** edition stands on the lectern, showing its real cover.
* A tiny language chooser in the top-right corner (flags of Oromia, Amhara, Tigray, Afar, Somali).
  The Afar book is wrapped in paper and marked *Coming soon*.
* Open a book and swipe through the actual pages of the PDF with a 3D page turn
  (also tap the left/right side, use the arrows, or drag the page slider).
* Contents list for every book (preamble, chapters, all 103 articles) jumps to the right page.
  Switching language while reading opens the other book at the same article.
* Zoom: double-tap a page (or the magnifier) to read the Amharic column or the translation column at full width,
  and keep turning pages in that view.
* Remembers the page you were on in each book. Works fully offline and asks for **no permissions**.

The pages are the four PDFs (Amharic + Afaan Oromoo / Tigrinya / Af-Somali / English), rendered as images at 1240 px wide.
The Amharic version is the one with final legal authority; the other languages are unofficial translations.

## Build the APK

### Option A – Android Studio (easiest)
1. Install Android Studio (Ladybug 2024.2 or newer).
2. *File → Open* and choose this folder. Let Gradle sync (it downloads Gradle 8.9, AGP 8.7.3, SDK 35).
3. *Build → Build App Bundle(s) / APK(s) → Build APK(s)*.
4. The APK is at `app/build/outputs/apk/debug/app-debug.apk`. Copy it to the phone and install it
   (allow "Install unknown apps" for your file manager).

### Option B – GitHub (no Android Studio needed)
1. Create a new GitHub repository and upload the contents of this folder.
2. Open the **Actions** tab. The *Build APK* workflow runs on every push (or press *Run workflow*).
3. When it finishes, download **ethiopia-constitution-apk** from the run's *Artifacts* section.
   It contains `app-debug.apk` and `app-release.apk`.

### Option C – command line
Requires JDK 17 and the Android SDK (`ANDROID_HOME` set or a `local.properties` with `sdk.dir=...`).

```bash
./gradlew assembleDebug
```

## Publishing to Google Play
The release build is currently signed with the debug key so it installs for testing.
Before publishing, create your own keystore and replace `signingConfig` in `app/build.gradle.kts`,
then build an App Bundle with `./gradlew bundleRelease`.

## Project layout
```
app/src/main/java/et/constitution/reader/MainActivity.kt   WebView host (offline, edge-to-edge, back button)
app/src/main/assets/www/index.html                         library + reader page
app/src/main/assets/www/book.js                            shelf, drag & drop, flying books, page turning, contents, zoom
app/src/main/assets/www/book.css                           room, shelf, lectern and book styling
app/src/main/assets/www/flags.js                           regional flags drawn as SVG
app/src/main/assets/www/books-data.js                      page counts and article -> page index for each book
app/src/main/assets/www/pages/{am,om,ti,so}/N.webp         the PDF pages
app/src/main/assets/www/fonts/                             Noto Serif/Sans Ethiopic + Latin (SIL Open Font License)
```

## Adding the Afar book later
1. Render the Afar PDF pages to `app/src/main/assets/www/pages/aa/1.webp, 2.webp, ...` (same size as the others).
2. Add an `aa` entry to `books-data.js` (page count, preamble page, chapter and article pages).
3. In `book.js`, remove `soon: true` from the `aa` entry in `LANGS`, and add `aa` to `OPEN`, `TOC`, `RIGHTCOL`
   and to the two `(om|am|ti|so)` patterns.
4. Increase `versionCode` / `versionName` in `app/build.gradle.kts` and rebuild.

## Changing the interface wording
The few labels (Open, Contents) are in `OPEN`, `TOC` and `RIGHTCOL` at the top of `book.js`.

## Fonts
Noto Serif Ethiopic, Noto Sans Ethiopic, Noto Serif and Noto Sans, © The Noto Project Authors,
licensed under the SIL Open Font License 1.1 (https://openfontlicense.org).
