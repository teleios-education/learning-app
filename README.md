# Teleios Learning

**Grades & subjects** opens the course catalogue. Grade 1 and Grade 2 Maths each have 16 playable units and eight optional Unit Reviews. Each course follows the blended curriculum workbook and saves progress separately under the same grown-up account. GitHub holds the source, Vercel serves the app, and Supabase Auth and Postgres handle accounts and progress.

Guests can try the first activity of each course. A grown-up account unlocks all released units, and each unit opens its activities in order.

Grade 1 Maths offers Cedar and Marin for activity prompts and Unit Reviews. The app caches the M01 clips when it installs and caches the other recordings as they are played. The browser voice remains available if a recording cannot load.

## Set up the first deployment

1. In Supabase, create a project. Apply the files in [supabase/migrations](supabase/migrations) in filename order using the SQL Editor or Supabase CLI. The first file creates the course catalogue and progress rows limited to the account that owns them. Subsequent files add lessons.
2. In Vercel, import the GitHub repository. Set the project root to the repository root. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the appropriate deployment environments. Use the project's HTTPS API URL and the key beginning with `sb_publishable_`. The build automatically outputs the site to `dist`.
3. In Supabase Authentication → URL Configuration, set the Site URL to the Vercel HTTPS address you will use for the pilot. Allow the app root, the password-reset return URL at `/?account=recover`, and the confirmation return URL for each course (currently `/?course=grade-1-maths` and `/?course=grade-2-maths`). Add exact approved preview or localhost addresses when testing there. Leave email confirmation on.
4. Sign up as a project team member first. Open confirmation or password reset links in the browser you used to request them. [Configure custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before offering email sign-up to families outside the project team.
5. Before sharing the link, check sign-up, password reset, sign-out, lesson unlocks on another device, and progress after a fresh deployment. Check two test accounts to verify each sees only its own progress.

The build uses only the Supabase publishable key. Keep secret keys, mail credentials, and database dumps outside Git.

## Bring progress from localhost

The local Python accounts use usernames, while the hosted app uses a grown-up’s email address. Select the same course on both copies. Use **Progress or Account → Transfer progress from another copy → Export progress** in the local app and **Import progress** in the hosted app after signing in. Each file contains the selected course’s completed activities.

## Develop locally

Use Node.js 22.

```sh
npm ci
cp .env.example .env.local
# Enter the Supabase project URL and publishable key in .env.local.
npm run dev
```

Open [localhost:4173](http://localhost:4173). For a guest-only preview, leave the environment file absent or leave both values blank. Use a separate Supabase project for testing if the pilot already has real users. The service worker supports offline lessons and queues completions locally for an account that has already signed in.

To preview local username accounts, run `node scripts/build-preview.mjs /tmp/teleios-preview` and then `python3 /tmp/teleios-preview/server.py --database /tmp/teleios-preview.sqlite3`. Reuse the same database path across preview builds to retain local accounts and progress.

Run `npm test` for the unit tests. Run `npm run build` to validate the curriculum and build the app. For the mobile browser checks, install Python 3 and run `npx playwright install chromium`, then `npm run test:browser`. The suite starts a disposable local preview and account database. The checks cover activities and saved progress on reload. The GitHub workflow runs all three checks on pull requests and pushes to `main`.

## Where to make changes

- [Curriculum](src/curriculum) groups units and lessons by course. Each playable Grade 1 Maths unit has its own file. The build rejects duplicate lesson IDs and unregistered activities.
- [Lesson runner](src/features/lesson) handles navigation and the activity stages. Each activity in [the registry](src/features/lesson/activities/index.js) owns its round state and handles its prompt, board, answers and hints.
- [Progress](src/features/progress) owns completions and the sync queue. The [account dialog](src/features/account/dialog.js) reads and updates progress through that module.
- [Integrations](src/integrations) handle Supabase, the local preview’s account API, storage and narration. The hosted app and localhost preview use the same curriculum and learning features.

For a new lesson, add the content to the unit file, reuse a registered activity where it fits, and add the lesson ID to the Supabase catalogue in a migration. Keep existing IDs stable so saved progress still points to the same lessons. A new course needs its own course ID and database catalogue. Grade 1 Maths keeps its existing progress keys, and new courses get their own storage keys.

Open a pull request with the content change or feature change and its tests. For changes that affect gameplay, describe the learner flow and include a mobile preview when it helps the reviewer.

M08 includes o’clock and half-past practice from [England’s Year 1 maths programme](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study). The pretend shop uses the whole-unit 1 and 2 denominations from the [Central Bank of Nigeria](https://www.cbn.gov.ng/currency/legaltender.html) and [The Royal Mint](https://www.royalmint.com/collect/collector-resources/uk-coin-mintage-figures/).

M11 uses marked Nigerian coin models and historical kobo practice tokens. The CBN documents the historical 5k denomination in its [1973 currency issue](https://www.cbn.gov.ng/Currency/OldNotes/1973.html). M12 uses British coin models and plain teaching cards based on [Bank of England note denominations](https://www.bankofengland.co.uk/banknotes/current-banknotes).
