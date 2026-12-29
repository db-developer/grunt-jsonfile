# Grunt tasks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This guide describes how to test and build `grunt-jsonfile` from its
sources. It assumes that you are familiar with [git](https://git-scm.com/),
[npm](https://www.npmjs.com/) and [Grunt](https://gruntjs.com/).

## Getting started

1. Fork or clone the repository
   <https://github.com/db-developer/grunt-jsonfile>.
2. Open a shell in the project root.
3. Make sure that a Node.js version that satisfies `engines.node` in
   `package.json` is on the `PATH`.
4. Run `npm install`. It installs the versions locked in
   `package-lock.json`.

Grunt is a devDependency of this project. Run its tasks with
`npx grunt <task>`. The npm scripts `test`, `build`, `docs` and `all` call
the Grunt tasks of the same name.

## Tasks

| Task | Steps | Result |
| --- | --- | --- |
| `test` | `check_outdated`, `eslint`, `clean`, `mkdir`, `copy:test`, `nyc_mocha:test_and_coverage` | Fails on an outdated dependency, a lint error, a failing test or a coverage below 100 %; coverage report in `dist/coverage/` |
| `docs` | `eslint`, `jsdoc2md` | API documentation of `src/lib/` in `docs/api.md/`, with the index `docs/api.index.md` |
| `build` | `eslint`, `clean:build`, `mkdir`, `copy:build`, `manifest`, `rollup_build` | Package root `build/`: bundled entry module, `tasks/`, `AI.md`, `CHANGELOG.md`, `LICENSE`, `README.md` and a `package.json` without `scripts` and `devDependencies` |
| `dist` | `clean:dist`, `call_npm:pack` | `dist/grunt-jsonfile-<version>.tgz`; run `build` first |
| `test_package` | `dist`, `clean:package`, `call_npm:current`, `call_npm:lowest`, `nyc_mocha:package` | Packs `build/` and tests the packed plugin in an empty project, with the current and with the lowest supported version of `grunt` (see [Testing](#testing)); run `build` first |
| `all` | `test`, `docs`, `build`, `test_package` | Everything above; also the default task (`npx grunt`) |

## Testing

The code is tested with [mocha](https://mochajs.org/) and
[expect.js](https://github.com/Automattic/expect.js);
[nyc](https://istanbul.js.org/) measures the code coverage in the same run.
The tests are located in `src/test/lib/` and run in the order of their
file names. The tests of the task write real files into `src/test/tmp/`.
Run them with `npx grunt test`. The coverage thresholds are 100 % for
lines, statements, functions and branches, per file. The report is written
to `dist/coverage/`.

The tests run in a fixed order, from the most basic checks to the
behavior: preconditions, loading of the modules, their exports, parameter
checks, then the functions themselves. A failing test thus shows whether
a precondition is missing or the code under test is wrong. mocha finds
the test files with the glob `src/test/lib/**/*.spec.js` and runs them in
the alphabetical order of their names, so the name sets the place of a
file:

```text
<NN>.<MM>.<module>[.<function>].spec.js
```

| Number | Content |
| --- | --- |
| `00.<MM>` | Shared test helpers (files without `.spec`, e.g. `00.00.constants.js`) and preconditions (e.g. `00.01.initial.spec.js`) |
| `01` to `09` | Modules directly in `src/lib/` |
| `20` to `29`, `30` to `39`, … | The modules of one folder, e.g. `src/lib/options/` and `src/lib/tasks/`; `<N>9.00` tests the `index.js` of the folder |
| `<NN>.00` | A module: it loads, and its exports exist |
| `<NN>.01` and up | One function or constant of the module each |
| `90.00` | The entry point of the package |

Within a file, every parameter of a function is tested with `null` and
`undefined` first, then the normal cases, edge cases and errors. A new
test file gets the number of the module it belongs to; a file that does
not match the glob never runs.

The tests load `src/`, not the packed package. `npx grunt test_package`
(after `npx grunt build`) tests the package that npm gets: it packs
`build/` into `dist/` and installs the `.tgz` twice into an empty project
below `src/test/tmp/package/`:

- `current`: with the version of `grunt` that this project installs
  (`package-lock.json`);
- `lowest`: with the lowest version that `peerDependencies` allows.

The tests in `src/test/package/` first check that the plugin is installed
with `tasks/tasks.js` and `lib/index.js`, and that `grunt` resolves inside
the empty project in the expected version. Then they run the plugin there
through Grunt, with the targets of `src/test/templates/package/Gruntfile.js`:

- every example of the README, section "usage", with the file it writes;
- a target with an invalid value and a target that does not exist.

The targets that must fail also check the message. The CI and the release
workflow run `test_package` after the build; a release publishes exactly
the tested `.tgz`. The CI skips all tests if a change cannot affect them (see
[design decisions](design-decisions.md#the-ci-skips-the-tests-if-a-change-cannot-affect-them)).

### Deviations

This project numbers its test files in part differently from the scheme
above; the files are not renamed:

- `00.10` and `00.11`: the build tool `.config/tools/manifest.js` and the
  Rollup configuration `.config/rollup/rollup.config.cjs`; `.config/` is
  excluded from coverage;
- `03.xx`: `src/lib/options/jsonfile.js`, with `04.00` for the `index.js`
  of the folder, instead of `20` to `29`;
- `05.xx`: `src/lib/tasks/jsonfile.js`, with `05.10` for its function
  `runTask` and `06.00` for the `index.js` of the folder, instead of `30`
  to `39`;
- `10.00`: the entry module `src/lib/index.js`, instead of `90.00`;
  `10.01`: the examples of the README; `10.02`: compares them with the
  README;
- `90.01`: the packed plugin, in `src/test/package/`; it runs only with
  `npx grunt test_package`.

### Examples in the README

All tests live in `src/test/`, the tests of the README examples as well
(`src/test/lib/10.01.readme.examples.spec.js`, and for the packed plugin
`src/test/package/90.01.package.spec.js`):

- An example starts as a test. The README takes over only examples whose
  test passes.
- To change an example, change its test first, then the README.
- The test runs the example with nothing but the options it shows, so a
  missing default is noticed. If the example leaves out something it needs
  (e.g. a target), the test adds it and says so in a comment.
- `src/test/lib/10.02.readme.spec.js` compares every code block of the
  README with these tested copies. It fails if only one side was changed,
  and if a new block has neither a copy nor an exception with a reason.

There is no tool that reads the examples from the README and runs them: it
would have to be tested itself.

## API documentation

`npx grunt docs` generates the API documentation from the JSDoc comments
in `src/lib/` with [jsdoc2md](https://www.npmjs.com/package/grunt-jsdoc2md)
into `docs/api.md/`, with the index `docs/api.index.md`. Run it after
changing JSDoc comments and commit `docs/` together with the code.

## One test run with lint and coverage

`npx grunt test` is the only test run. It lints the sources, runs the
tests and measures their coverage in one run. There is no task that runs
the tests without lint or without coverage.

### Why

A test run shows whether a change is done. A change is not done while the
code has lint errors, while a part of it is not covered by a test, or
while a dependency is outdated (see
[Tests fail on outdated dependencies](#tests-fail-on-outdated-dependencies)).
A run that leaves out one of these checks can pass where `npx grunt test`
fails, and a separate coverage run would only execute the same tests a
second time.

### Consequences

- An outdated dependency is updated first, not bypassed with a shorter run.
- `npx grunt eslint` lints the sources on its own, as a quick check while
  you work. It does not replace `npx grunt test`.

## Tests fail on outdated dependencies

`npx grunt test` starts with `check_outdated`, which needs network access.
It fails as soon as a single dependency is behind its latest version,
before any test runs. This is intended.

### Why

A test run must fail for every reason that makes a release questionable,
not only for defects in the code. External reasons count as well:

- building with an outdated tool (e.g. Rollup, ESLint, mocha)
- depending on an outdated library

A failing test reports this early, in the pull request, and not after a
version was built with outdated tools. The release workflow runs
`npx grunt test` as well, so no version is published while a dependency is
outdated.

### Consequences

- CI can fail without a change to the code, when a dependency publishes a
  new version.
- `package-lock.json` is committed, so `npm install` installs the locked
  versions. A new patch or minor release of a devDependency is enough to
  make `check_outdated` fail until the lockfile is updated.

### How to resolve it

1. Run `npx grunt check_outdated`. It lists the outdated packages with
   their current, wanted and latest versions.
2. Open an issue and a branch for the update.
3. Update every listed package with `npm install <package>@latest --save-dev`.
   This changes `package.json` and `package-lock.json`. Read the changelog
   of a package before you update it to a new major version.
4. Run `npx grunt test` and `npx grunt build`, and fix what the new
   versions break.
5. Commit `package.json` and `package-lock.json` together and merge the pull
   request. Updates of devDependencies are not recorded in `CHANGELOG.md`;
   updates of runtime dependencies are.

### When the latest version cannot be used

If the latest version of a package is broken or incompatible and cannot be
adopted yet, exclude the package temporarily in
`.config/grunt/check_outdated.js`:

```js
checkoutdated: {
  ignore: {
    packages: [ "<package>" ]     // temporary, see issue #<number>
  },
  columns:    [ "name", "current", "wanted", "latest" ]
}
```

- Name the issue that tracks the problem in the comment.
- Remove the entry as soon as a usable version is available.
- Do not use `ignore.devdependencies`: it turns the check off for all
  devDependencies at once.

## The build bundles the entry module with Rollup

`npx grunt build` bundles the entry module `src/lib/index.js` with Rollup
into `build/lib/index.js` (CommonJS). The
other files of the package are copied unchanged.

### Why

All Grunt packages of db-developer are built and packed by the same
process:

1. `eslint` lints the sources.
2. `clean` and `mkdir` prepare an empty `build/`.
3. `copy` copies the files of the package into `build/`.
4. A `package.json` without `scripts` and `devDependencies` is written
   into `build/`.
5. Rollup bundles the entry module `lib/index.js` (CommonJS).
6. `dist` packs `build/` with `npm pack`.

The process is kept simple and general; a package deviates from it only
for a reason.

npm lists the packages:
[Grunt packages of db-developer](https://www.npmjs.com/search?q=keywords%3Agrunt%20maintainer%3Adb-developer).

### Deviations

- The task `manifest` writes `build/package.json`, not the task `jsonfile`
  of the other packages. That task is this plugin, and a plugin does not
  run itself in its own build (see
  [design decisions](design-decisions.md#grunt-packages-a-plugin-does-not-run-itself-in-its-own-build)).
  `manifest` is defined in `Gruntfile.js` and uses the build tool
  `.config/tools/manifest.js`.

### Consequences

- The published entry module is one file that holds all modules of
  `src/lib/`, readable and with their doc comments. The module structure
  is found in `src/lib/` of the repository.
- Rollup and its plugins are devDependencies, and `check_outdated` checks
  them like every other tool.

## Tested platforms

The package is developed on Windows, and `npx grunt test` passes there
before every commit that changes code. The CI runs the tests again on
Linux. It has no Windows job, because such a change reaches the repository
only after its tests passed on Windows. Other platforms are not tested.

The CI runs the tests of the packed plugin (`npx grunt test_package`) before
the merge. They run on Windows only to find the cause of a failure in the CI,
or if a change concerns Windows in particular. An error that shows only in the
packed plugin and only on Windows can therefore be found later.

## System-neutral paths

The tests run on Windows and on Linux (see
[Tested platforms](#tested-platforms)). Paths are therefore kept
system-neutral:

- File system paths that come from outside (task options, the current
  working directory, Grunt) are built with `path.join` or `path.resolve`,
  never with a hand-written separator.
- Paths that the plugin or its build composes from fixed relative segments,
  and that may become part of a glob pattern, are built with
  `path.posix.join`, for example the directories in `Gruntfile.js`.
- Glob patterns and paths in generated output (Markdown links, the API
  index) always use `/`.
- Code that splits input paths accepts `/` and `\`, and its tests cover
  both forms.

Why `path.posix.join`: `path.join` joins with the separator of the platform
it runs on, whatever separators it gets. On Windows,
`path.join("src", "tasks") + "/*.js"` becomes `src\tasks/*.js`, on Linux
`src/tasks/*.js`. In a glob pattern, `\` does not separate directories but
escapes the next character. Grunt still matches such a pattern, because its
glob library turns every `\` into `/` on Windows; newer glob libraries do
not, and the CI on Linux never sees the difference. `path.posix.join`
always joins with `/`, which Node.js accepts in file system paths on every
platform, so the result works as a path and as the start of a glob pattern.
It does not understand Windows paths with drive letters or backslashes, so
it is used only for segments the project defines itself.

## Supported Node.js versions

`engines.node` in `package.json` sets the minimum Node.js version. It
follows two rules:

- It matches the minimum of the other Grunt packages of db-developer,
  which run this plugin in their builds. A lower minimum would not reach
  any additional user among them.
- It promises only what is tested. CI runs the tests on the Node.js
  versions of its matrix, and the minimum does not go below them.

Newer Node.js versions are allowed, but not tested by the CI: for packages
of this size, maintaining further versions costs
[one developer](design-decisions.md#one-developer-many-projects) more than
it brings.

As with outdated dependencies, the project does not build on outdated
tools: when a Node.js version reaches its end of life, the minimum may
be raised.

npm only warns when your Node.js version does not satisfy `engines.node`.
Set `engine-strict=true` in your npm configuration to turn the warning
into an error.

## Feedback

Do you feel this guide is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsonfile/issues).

[\[TOP\]](#grunt-tasks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-24 17:28" } -->
