# AGENTS.md

This file contains only what is specific to this project. It extends the base
rules for projects in the `AGENTS.md` of the developer's workspace, which
apply to all Grunt projects; topics are matched by the name of their heading.

- **Working for the project owner:** if the base rules are not in your
  context, stop and say so before you change anything.
- **Contributing from outside:** you do not need the base rules. This file and
  [docs/contributing.md](docs/contributing.md) are sufficient.

## Project

`grunt-jsonfile` is a Grunt plugin written in CommonJS JavaScript. It
provides the multi-task `jsonfile`, which creates JSON files from
templates. The task options are `templates` (named templates: a path to a
JSON file or an object) and `EOF` (append `os.EOL`). A target names its
template (`template`, or an inline template), changes it with `set`,
`merge` and `update` (in this order; `setValues`, `mergeValues`,
`updateValues`) and writes the result to `dest` (one path or an array of
paths).

- It is published to npm as `grunt-jsonfile`. Consuming projects load it
  with `grunt.loadNpmTasks()`. The other db-developer grunt plugins use it
  to write their `build/package.json`.
- Sources live in `src/`:
  - `src/tasks/tasks.js`: the Grunt entry point. It delegates to `src/lib/`.
  - `src/lib/`: the internal implementation (task registration, options,
    reading templates and changing their values, utilities).
- Tests live in `src/test/lib/`; they define their templates inline in
  `src/test/lib/00.00.constants.js`. The task tests write their output
  files into `src/test/tmp/`. The tests of the packed plugin live in
  `src/test/package/`, with their empty project in
  `src/test/templates/package/` (one target per README example).
- `.config/grunt/jsonfile.js` is a test configuration: the test helper
  `src/test/lib/00.00.constants.js` registers its own `jsonfile` task and
  runs it with this configuration (target `target1`) to get a real Grunt
  task object. Do not change it.
- Rollup bundles `src/lib/index.js` into `build/lib/index.js` (CommonJS,
  not minified, no source map; `fs`, `os`, `path` and `util`, also with the
  `node:` prefix, stay external). The task `call_rollup` of
  `grunt-call-rollup` runs it with `.config/rollup/rollup.config.cjs`; the
  input and output file come from `.config/grunt/call_rollup.js`.
- `src/tasks/*.js` is copied into `build/tasks/`, together with the root
  documentation files and `LICENSE`.
- The task `manifest` writes `build/package.json` from the root
  `package.json` without `scripts` and `devDependencies`;
  `peerDependencies` stay. The plugin cannot write its own manifest with its
  own task, so the build tool `.config/tools/manifest.js` does it; the root
  `package.json` is the only manifest to maintain.
- There are no runtime dependencies. `grunt` (`>=1.3.0`) is a peer
  dependency, open upwards, and also a devDependency for the tests and the
  build.
- The root folder of this repository is an Obsidian vault (see
  [docs/obsidian.md](docs/obsidian.md)). Move and rename its notes through
  Obsidian, so that links stay intact.

## Commands

Node.js 24 or later is required.

- `npx grunt test`: `check_outdated`, ESLint, `clean` (removes `build/`,
  `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir` (`build/`,
  `dist/`, `src/test/tmp/`), `copy:test`, then
  `nyc_mocha:test_and_coverage` on `src/test/lib/**/*.spec.js`; the
  thresholds apply per file. It is the one test
  run, with lint and coverage (see `docs/grunt.md`, "One test run with lint
  and coverage").
- `npx grunt build`: ESLint, cleans `build/`, `mkdir`, copies, `manifest`
  writes `build/package.json`, then Rollup.
- `npx grunt docs`: ESLint, then jsdoc2md from `src/lib/` to `docs/api.md/`
  and `docs/api.index.md`.
- `npx grunt dist`: `clean:dist` removes `dist/*.tgz`, then `call_npm:pack`
  runs `npm pack ./build --pack-destination ./dist`. Run `build` first: it
  creates `dist/`, which `npm pack` does not create.
- `npx grunt test_package`: runs `dist`, installs the `.tgz` with the
  current and with the lowest supported `grunt` into
  `src/test/tmp/package/current/` and `.../lowest/`, and runs the tests in
  `src/test/package/` there (see `docs/grunt.md`, "Testing"). Run `build`
  first. It needs network access. Run it locally only to find the cause of a
  failure in the CI, or if a change concerns Windows in particular. The CI
  runs it before every merge of a change that can affect it, and the release
  workflow always runs it.

## Testing Guidelines

- Build tools in `.config/tools/` are tested in stage 00
  (`src/test/lib/00.10.config.tools.manifest.spec.js`), and so is the Rollup
  configuration (`src/test/lib/00.11.config.rollup.spec.js`). `.config/` is
  excluded from coverage, so these tests do not count towards the 100 %.
- The tests of `runTask` write real files into `src/test/tmp/` with
  `grunt.file.write`.

## Knowledge Expansion & Persistent Memory

- The task reads and writes files with the Grunt file API
  (`grunt.file.readJSON`, `grunt.file.write`) and copies values with
  `structuredClone`. Check them in `node_modules/grunt/lib/grunt/file.js`
  and in the Node.js documentation
  (`https://nodejs.org/docs/latest-v24.x/api/`).

## Security & Guardrails

The first three rules repeat base rules on purpose: they apply even if the
base rules are missing.

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents).
- Never run destructive commands (recursive or forced deletes, formatting or
  disk commands), `git push --force`, `git reset --hard` or `git clean`.
- Never commit to `main` or `master`.
- The plugin has no runtime dependencies; report vulnerabilities only if one
  is added.
