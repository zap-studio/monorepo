---
name: zap-studio-release
description: 'How @zap-studio/* packages in this monorepo get versioned and published to npm and JSR with bumpy, including how a bump to one package cascades to the packages that depend on it. Use whenever the task involves releasing, publishing or deploying packages, cutting a version, choosing a bump level, the bumpy version PR, the Release workflow, jsr.json, npm staged publishing, a failed or partial publish, or changing a package that others depend on (validation, logger, store, webmcp), even if the user only says "ship this" or "why did fetch get a major".'
---

# Releasing @zap-studio packages (bumpy → npm + JSR)

Releases are fully driven by CI. Nobody publishes from a laptop in the normal flow: the Release workflow publishes to npm with provenance (OIDC) and to JSR with OIDC. Your job is usually to get the bump files and `jsr.json` files right in the PR, then let the pipeline run. Only publish by hand to recover from a failed run, and only when the user asks.

## The pipeline

1. **PR**: every PR that changes a package carries a bump file in `.bumpy/` (the `add-change` skill writes them). The `Bumpy` CI check fails without one. A PR that intentionally releases nothing gets an empty one: `pnpm exec bumpy add --empty --name <slug>`.
2. **Merge to `main`**: `.github/workflows/release.yml` runs `bumpy ci plan`. With pending bump files the mode is `version-pr`, and bumpy opens or updates the `bumpy/version-packages` PR, which bumps versions, writes CHANGELOGs and deletes the consumed bump files.
3. **Merge the version PR**: the plan now sees versions that npm doesn't have, so the mode is `publish`. The publish job builds everything, then:
   - `bumpy ci release` publishes to npm **in dependency order**. pnpm packs each tarball, which turns `workspace:^` into `^<new version>`.
   - `.github/scripts/publish-jsr.ts` publishes the same packages to JSR, also dependencies first, with `deno publish --set-version <version from package.json>`. Packages without a `jsr.json` (`oxlint`, `oxfmt`) are npm-only.
4. **Approve on npm**: `.bumpy/_config.json` sets `npmStaged: true`, so npm versions are only _staged_. A maintainer approves each one on npmjs.com with 2FA. Approve dependencies before dependents (`validation`, `logger`, `store`, `webmcp` first). Otherwise, for a few minutes, the npm `latest` of a dependent can point at a dependency version nobody can install yet.

## Dependency graph and how bumps cascade

The config (`updateInternalDependencies: "patch"`, plus the `dependencyBumpRules` in `.bumpy/_config.json`) gives these results. They come from `bumpy status` on the real repo:

| When this is bumped | `dependencies` dependents                                         | `peerDependencies` dependents                                                                                                                       |
| ------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| any level           | `validation` → `env`, `fetch`, `permit`, `webhooks` get **patch** | —                                                                                                                                                   |
| patch               | —                                                                 | nothing cascades                                                                                                                                    |
| minor               | —                                                                 | `logger` → `fetch`, `permit`, `retry`, `webhooks` get **patch**; `store` → `store-react` and `webmcp` → `webmcp-react` get **patch**                |
| major               | —                                                                 | dependents get **major** too: `logger@3` makes `fetch`, `permit`, `retry`, `webhooks` all major; `store` → `store-react`, `webmcp` → `webmcp-react` |

Why the major case matters: a peer range `^2` no longer admits `3.0.0`, so bumpy has to release the dependent with a new range, and for a peer dependency that is a breaking change for its users. So a major on `logger` is really a major on five packages. Raise it with the user before you write a `major` bump file for `validation`, `logger`, `store` or `webmcp`, and say which packages it drags along.

Always preview the cascade instead of reasoning it out by hand:

```bash
pnpm exec bumpy status            # what the next version PR will release
pnpm exec bumpy status --verbose  # which bump file caused each release
```

Don't list cascaded dependents in your own bump file just to make them release. bumpy adds them, marks them as dependency bumps, and gives them the right changelog entry. List a dependent yourself only when its own code changed.

## JSR needs one manual step bumpy doesn't do

npm gets internal dependency ranges for free from `workspace:^`. JSR doesn't: each package's `jsr.json` pins its internal imports by hand, for example in `packages/fetch/jsr.json`:

```json
"imports": {
  "@zap-studio/logger": "jsr:@zap-studio/logger@^2.0.0",
  "@zap-studio/validation": "jsr:@zap-studio/validation@^1.0.0"
}
```

bumpy never edits these. Update them in the same PR whenever:

- **a dependency goes major.** Without the update, JSR users of `fetch@3` would still get `logger@2`, while npm users get `logger@3`. Raise every dependent's range to the new major (`^3.0.0`).
- **a dependent starts using API that a dependency added in a minor.** Raise the floor to that minor (for example `^2.2.0`), or JSR users can resolve an older version that lacks it.
- **an `npm:` import's floor rises** (React, `@opentelemetry/api`, …) because the package's own `peerDependencies` floor rose.

To list every internal JSR range next to the current workspace version:

```bash
for f in packages/*/jsr.json; do grep -o '"jsr:@zap-studio/[^"]*"' "$f" | sed "s|^|$f |"; done
node -p "Object.fromEntries(require('fs').readdirSync('packages').map(p => [p, require('./packages/' + p + '/package.json').version]))"
```

A range that excludes the version being released is a bug. JSR also requires the dependency version to exist before the dependent can publish, which is why `publish-jsr.ts` publishes dependencies first. Keep that ordering if you edit the script.

## Checking a release before it happens

- `pnpm exec bumpy status` shows the plan. `pnpm exec bumpy check` shows that every changed package is covered.
- `pnpm run build`, then `node packages/oxlint/scripts/verify-presets.ts`, are the same build and preset check the publish job runs.
- With Deno installed, `deno publish --dry-run --allow-dirty` inside a package directory checks the JSR side, including that every `jsr:` import resolves.
- Don't run `bumpy version` or `bumpy publish` on a real branch. The version PR does the first, and CI does the second with provenance.

## A publish that failed halfway

Work out which registry is behind first. Compare `npm view @zap-studio/<name> version` and `https://jsr.io/@zap-studio/<name>` with the versions on `main`.

- **npm failed for some packages:** approve any staged versions first, then re-run the Release workflow (`workflow_dispatch`). The plan only lists packages npm doesn't have, so it publishes what's missing. The JSR step of a re-run only covers that same list.
- **npm succeeded but JSR failed, or JSR never ran:** a re-run won't help, because the plan sees nothing left to publish and skips the publish job. Publish the missing versions by hand, dependencies first, with the version from `package.json`:

  ```bash
  cd packages/<name> && deno publish --set-version <version> --allow-dirty
  ```

  `deno publish` asks the maintainer to authorize in the browser. It refuses a version that's already on JSR, so this is safe to repeat. Ask the user before you run it: it publishes for real.

## Adding a new package

- npm can't stage a package's first version. A maintainer publishes `0.0.0` or the first version by hand, then turns on trusted publishing for the repo on npmjs.com. After that, staged releases work.
- For JSR, create the package on jsr.io under `@zap-studio` and link it to `zap-studio/monorepo`, so the workflow's OIDC token can publish it. Then add a `jsr.json` (copy a sibling's) whose `imports` pin every internal dependency, as above.
- Add `skills` and the usual fields to `files` in `package.json`, and a bump file with the first release level.
