# Contributing to Mockaa

Thanks for helping out.

## Report a bug or suggest an idea

Open an issue. For a bug, include your operating system, the steps to repeat it, and what you expected to happen. A screenshot helps.

Found a security problem? Please email zaane.co@gmail.com instead of opening a public issue.

## Send a change

1. For anything large, open an issue first so we can agree on the approach.
2. Fork the repo and create a branch.
3. Run `npm install`, then `npm run app`.
4. Make your change. Keep each pull request to one topic and match the style of the code around it.
5. Run `npm run build`. It type-checks the project and must pass. There is no automated test suite yet, so try your change in the app too.
6. Open a pull request that says what changed and how you checked it. Add before and after screenshots for visual changes.

Adding a device? Models live in `src/models.ts`. Use published body dimensions, and do not add manufacturer logos.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
