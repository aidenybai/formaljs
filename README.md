# Formal JavaScript

An open index of formally verified JavaScript. This repo collects models of npm packages, and patches for the ones that break them. semver is the first.

[Read the manifesto](https://formaljs.com)

## Contribute

A formal patch has two parts:

- A model in `packages/formalized/[package]/[behavior].tla.ts`, which imports the published package and states what must always be true
- A patch in `patches/`, which pnpm applies when it installs the package

To do this with a coding agent, tell it: `Read https://formaljs.com/llms.txt and follow it.`

To suggest a package, [open an issue](https://github.com/aidenybai/formaljs/issues/new/choose). To formalize one, send a pull request:

1. Add the package to `packages/formalized/package.json` at an exact version, and run `pnpm install`.
2. Write the model. [`semver/min-version.tla.ts`](packages/formalized/semver/min-version.tla.ts) is an example, and the [TLA-ts docs](https://www.tla-ts.com/docs/quickstart) explain the rules.
3. Run `pnpm verify`. The model should fail, and print the steps that break it. Copy them into your pull request.
4. Run `pnpm patch [package]@[version]`, fix the bug in the folder it prints, then run the `pnpm patch-commit` command it prints.
5. Run `pnpm verify` again. Every model must pass.
6. Add an entry to `packages/formalized/index.json`. It appears on [formaljs.com](https://formaljs.com).

CI runs `pnpm verify` on every pull request. Send the fix to the package's own repository too, and link to it.

## Development

```shell
pnpm install
pnpm dev
```

Run `pnpm check`, `pnpm typecheck` and `pnpm build` before you push. Every push to `main` deploys to [formaljs.com](https://formaljs.com).
