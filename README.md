<h1>
  <img src="packages/website/public/favicon.svg" width="32" alt="" valign="middle" />
  Formal JavaScript
</h1>

[![CI](https://github.com/aidenybai/formaljs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/aidenybai/formaljs/actions/workflows/ci.yml)

An open index of formally verified JavaScript. This repo collects models of npm packages, and patches for the ones that break them.

[Read the manifesto](https://formaljs.com)

## Packages

| Package                                            | What must always be true                                                                                       | Checked with | Patch                             |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------- |
| [semver](https://github.com/npm/node-semver) 7.8.6 | [`minVersion` returns the lowest version that the range allows](packages/formalized/semver/min-version.tla.ts) | TLA-ts       | [Yes](patches/semver@7.8.6.patch) |

## Contribute

To do this with a coding agent, tell it: `Read https://formaljs.com/llms.txt and formalize a package with me.`

To suggest a package, [open an issue](https://github.com/aidenybai/formaljs/issues/new/choose).

Models go in `packages/formalized/[package]/`. You can write one in any of these:

| Language                                           | Files                                 | What `pnpm verify` runs                                           |
| -------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| [TLA-ts](https://www.tla-ts.com/docs/quickstart)   | `[behavior].tla.ts`                   | A model check of the published package                            |
| [TLA+](https://www.tla-ts.com/docs/checking-tla)   | `[Behavior].tla` and `[Behavior].cfg` | A model check of the spec                                         |
| [TLA+ proofs](https://www.tla-ts.com/docs/proving) | `[Behavior].tla`, extending `TLAPS`   | A check of every proof                                            |
| [Lean 4](https://lean-lang.org/install)            | `[Behavior].lean`                     | A check of every proof, with no `sorry` and no axioms of your own |

Only TLA-ts runs the package's own code. A TLA+ or Lean file describes that code, so start it with a comment that names the package, the version and the source file it describes.

To send a pull request:

1. Add the package to `packages/formalized/package.json` at an exact version, and run `pnpm install`.
2. Write the model. [`semver/min-version.tla.ts`](packages/formalized/semver/min-version.tla.ts) is an example.
3. Run `pnpm verify`. If the package has a bug, copy the failure into your pull request.
4. To patch the bug, run `pnpm patch [package]@[version]`, fix it in the folder that prints, then run the `pnpm patch-commit` command it prints.
5. Run `pnpm verify` again. Every model must pass.
6. Add the package to the table above.

CI runs `pnpm verify` on every pull request. Send the fix to the package's own repository too, and link to it.

## Development

```shell
pnpm install
pnpm dev
```

Run `pnpm check`, `pnpm typecheck` and `pnpm build` before you push. Every push to `main` deploys to [formaljs.com](https://formaljs.com).

## License

[MIT with added restrictions](LICENSE), including on using this repo to train AI models.
