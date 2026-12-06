# Learning App

The first course is **Number Explorers · Grade 1 Maths**. It includes M01–M08, uses the lesson IDs from the blended curriculum workbook, and supports learning at home with optional grown-up accounts. GitHub holds the source, Vercel serves the app, and Supabase Auth and Postgres handle accounts and progress.

## Set up the first deployment

1. In Supabase, create a project. Apply the files in [supabase/migrations](supabase/migrations) in filename order using the SQL Editor or Supabase CLI. The first file creates the course catalogue and progress rows limited to the account that owns them. Subsequent files add lessons.
2. In Vercel, import the GitHub repository. Set the project root to the repository root. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the appropriate deployment environments. Use the project's HTTPS API URL and the key beginning with `sb_publishable_`. The build automatically outputs the site to `dist`.
3. In Supabase Authentication → URL Configuration, set the Site URL to the Vercel HTTPS address you will use for the pilot. Allow the app root and the password-reset return URL at `/?account=recover`. Add exact approved preview or localhost addresses when testing there. Leave email confirmation on.
4. Sign up as a project team member first. Open confirmation or password reset links in the browser you used to request them. [Configure custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) before offering email sign-up to families outside the project team.
5. Before sharing the link, check sign-up, password reset, sign-out, lesson unlocks on another device, and progress after a fresh deployment. Check two test accounts to verify each sees only its own progress.

The build uses only the Supabase publishable key. Keep secret keys, mail credentials, and database dumps outside Git.

## Bring progress from localhost

The local Python accounts use usernames, while the hosted app uses a grown-up’s email address. Create a hosted account, then use **Progress or Account → Transfer progress from another copy → Export progress** in the old app and **Import progress** in the hosted app after signing in. The transfer includes lesson IDs and quiz best scores. The local passwords and SQLite database stay on your machine.

## Develop locally

Use Node.js 22.

```sh
npm ci
cp .env.example .env.local
# Enter the Supabase project URL and publishable key in .env.local.
npm run dev
```

Open [localhost:4173](http://localhost:4173). For a guest-only preview, leave the environment file absent or leave both values blank. Use a separate Supabase project for testing if the pilot already has real users. The service worker supports offline lessons and queues completions locally for an account that has already signed in.

Run `npm test` for the unit tests. Run `npm run build` to validate the curriculum and build the app. For the mobile browser checks, run `npx playwright install chromium`, then `npm run test:browser` after building. These checks cover completing a lesson, confirming a quiz exit, and reloading saved progress. The GitHub workflow runs all three checks on pull requests and pushes to `main`.

## Where to make changes

- [Curriculum](src/curriculum) groups units, lessons and quiz content by course. Each Grade 1 Maths unit has its own file. The build rejects duplicate lesson IDs, unregistered activities and quizzes that reference the wrong units.
- [Lesson runner](src/features/lesson) handles navigation and the activity stages. Each activity in [the registry](src/features/lesson/activities/index.js) owns its round state and handles its prompt, board, answers and hints.
- [Quiz](src/features/quiz) owns question selection, attempt rules and the quiz dialog. [Progress](src/features/progress) owns completions, quiz best scores and the sync queue. The [account dialog](src/features/account/dialog.js) reads and updates progress through that module.
- [Integrations](src/integrations) handle Supabase, the local preview’s account API, storage and narration. The hosted app and localhost preview use the same curriculum and learning features.

For a new lesson, add the content to the unit file, reuse a registered activity where it fits, and add the lesson ID to the Supabase catalogue in a migration. Keep existing IDs stable so saved progress still points to the same lessons. A new course needs its own course ID and database catalogue. Grade 1 Maths keeps its existing progress keys, and new courses get their own storage keys.

Open a pull request with the content change or feature change and its tests. For changes that affect gameplay, describe the learner flow and include a mobile preview when it helps the reviewer.

M08 includes o’clock and half-past practice from [England’s Year 1 maths programme](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study). The pretend shop uses the whole-unit 1 and 2 denominations from the [Central Bank of Nigeria](https://www.cbn.gov.ng/currency/legaltender.html) and [The Royal Mint](https://www.royalmint.com/collect/collector-resources/uk-coin-mintage-figures/).

Every pair of units has an optional ten-question quiz in **All units** and on the final activity’s completion screen. Each attempt draws a new set of questions. An unfinished attempt is discarded when the learner leaves the quiz. The best completed score for each quiz is stored with learning progress.
