# Contributing to Nari

Bug fixes and privacy-preserving feature improvements are welcome.

## What's in scope

- Bug fixes
- UX improvements that don't require a server
- New trackable symptoms, moods, or cycle phases
- Export format improvements
- Accessibility improvements
- i18n / localization

## What's out of scope

Features that require any of the following are out of scope for this repo:
- A server or cloud sync
- User accounts or authentication with a third party
- Any network request containing health data

## How to test

1. Fork and clone the repo
2. `npm install && npm run dev`
3. Test your change manually in the browser
4. Every PR needs a **before / after** description — what did the app do before, what does it do after
5. Run `npm run lint` — no TypeScript errors

## PR format

```
## What changed
[one sentence]

## Before
[what happened before your change]

## After
[what happens now]

## Privacy check
- [ ] No network requests added
- [ ] No new third-party dependencies that make network requests
```

## Good first issues

Check [issues labeled `good first issue`](https://github.com/Rishiidev/Nari/issues?q=is%3Aissue+label%3A%22good+first+issue%22) — these are scoped to be completable in under an hour without deep knowledge of the codebase.
