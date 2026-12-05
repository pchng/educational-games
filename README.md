# Wonder Patch

> [!WARNING]
> **This entire repository is public.** Anyone can view the files and commit history on GitHub, including files outside the GitHub Pages publishing folder.
>
> **DO NOT commit sensitive or private information, including personally identifiable information (PII).** Keep passwords, API keys, private documents, and identifying details about children out of the repository.

Wonder Patch is a collection of browser games for early learners. **Story Math** and the optional beginner rounds in **Addition Adventure** start with three questions within 5. Children earn a star for each answer, then choose another round within 5, within 10, or with bigger numbers. Story Math asks children to build the whole equation. Its optional hints include tappable pictures and read-aloud clues.

Choose **Play column addition** on the game picker to open these Addition Adventure levels. Each column round has five questions.

| Level | Addends | Carrying |
| --- | --- | --- |
| Easy | 1–9 | Single-digit practice with sums up to 18 |
| Medium | 10–99 | A mix of problems with and without carrying |
| Hard | 100–999 | A mix of problems with and without carrying, including across several columns |

Players can type or tap the on-screen number buttons, starting with the ones on the right. Optional carry boxes sit above the columns. Hints let players trade ten pieces for one in the next column, and retries highlight the first column to check.

Choose **Practice steps** under a difficulty to focus on a skill, such as making 10 or carrying from the ones. Each new round ends with an illustrated Fox story challenge. Read-aloud buttons speak stories, problems, hint steps, and retry clues using an on-device English voice when available. Fox stories also have bundled recordings as a fallback.

The browser saves the sound setting, stars, in-progress rounds, and current work for each practice step. Progress is specific to the browser and site address.

## Back up or restore

Open **Back up or restore game progress** in the footer. **Download backup file** saves a portable JSON snapshot. **Create backup link** encodes the same data in the URL fragment and shows the link length. Keep the file if a message truncates long links, or if you play from a local file address that another device cannot open.

On the destination device, open the link or select the JSON file in the backup screen. Review both progress summaries, then choose **Replace this browser’s save** to confirm. Exporting, previewing, or cancelling leaves the saved game intact. After a restore, **Preview pre-restore save** lets you recover the previous local profile.

Backups include saved rounds and drafts, settings, stars, coins, collectibles, garden layout, achievements, and gemstones. Unopened chests are calculated from the restored answers and gems. Keep a fresh snapshot after further play. Anyone with a backup can read and restore its contents.

## Coins and collectibles

Each correct answer earns one star and one coin. On the first visit after this update, an existing player's coin balance starts at their saved star count. The Collectibles shop has 20 Season 1 friends priced from 10 to 100 coins and 20 Season 2 axolotls, cats, dogs, and dumplings priced from 75 to 250 coins. Purchases spend coins and appear in My collection. Open a collected figure to see its portrait and story. In My collection, choose a friend and tap a garden patch, or drag a placed friend to another patch. Returning a friend to the shelf keeps it in the collection. The garden layout is saved separately in the same browser as the existing balance, collection, and game progress.

## Play locally

Open `index.html` in a browser, or run this from the repository root and visit `http://localhost:8000`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Browsers vary in how they handle local storage on `file:` URLs. The local server gives the game a consistent address for testing saved progress.

All code, illustrations, and fonts are served with the site. The app uses no accounts, analytics, API keys, or external services.

## Achievements

Open **Achievements** on the game picker to see daily goals and a lifetime badge for each game. Daily goals refresh at local midnight. Bonuses are awarded automatically when a correct answer reaches a goal, along with the usual star and coin. Per-game tracking begins with this update because earlier saves did not record complete per-game answer totals.

## Treasure Chests

Every five correct answers across games earn a chest. Open it on the Treasure Chests tab to find one of six equally likely gemstones. Repeat finds add to that gem’s count. Chests include the correct answers already recorded by lifetime achievements. Gemstones are saved separately from games and purchases.

## Hands-on math

**Array Garden** lets players choose factors on a 10×10 multiplication table, count equal rows of flowers, and turn the array. Correct products fill the table and travel with the player's backup. **Build-a-Number Workshop** asks players to build two-digit numbers, untie a ten, and regroup loose sticks. **Mystery Number Hops** uses a movable frog and a number line to explore missing distances, landing numbers, and starting numbers. Each game offers three-challenge rounds, hints, read-aloud, and the shared rewards.
