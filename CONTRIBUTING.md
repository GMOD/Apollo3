# Contributing to Apollo

This guide covers what we expect from contributions. To set up a local
development environment, see [DEVELOPMENT.md](./DEVELOPMENT.md).

Everyone participating in the project is expected to follow our
[Code of Conduct](./CODE_OF_CONDUCT.md).

## Asking questions and reporting issues

- Ask questions in
  [GitHub Discussions](https://github.com/GMOD/Apollo3/discussions/new/choose).
- Report bugs and request features with the
  [issue templates](https://github.com/GMOD/Apollo3/issues/new/choose).

## Pull requests

- If your pull request is addressing an open issue, please comment on the issue
  first stating that you'd like to create a PR for it. There is often additional
  context that you'll need beyond the initial issue description.
- Keep PRs focused on a single change.
- If your PR changes the UI in a noticeable way, include screenshots of before
  and after the change.
- Give your PR a short, simple title describing the problem or feature it
  addresses, not the change that was made to the code. PRs are squash-merged, so
  this will become the commit title on `main`.

### Checks

Pull requests must pass CI, which runs:

- `yarn eslint --max-warnings 0` (lint and formatting)
- `yarn typecheck:node` (type checks for config files and scripts)
- the unit tests for each package (`yarn test`)
- a build of the website

A pre-commit hook formats staged files and regenerates the `apollo-cli`
documentation if needed.

## Commit messages

Give each commit a short, simple title and put a description in the body if
necessary.

## Use of AI tools

- Disclose AI assistance with an `Assisted-by` commit trailer.
- Do not use `Co-authored-by` commit trailers for AI agents.

Agent-facing instructions live in [AGENTS.md](./AGENTS.md).

## License

By contributing, you agree that your contributions will be licensed under the
project's [Apache License 2.0](./LICENSE).
