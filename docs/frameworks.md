# Frameworks

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This page lists the frameworks and tools that `grunt-jsonfile` uses.
Grunt is a peer dependency (`>=1.3.0`): the project that loads the plugin
with `grunt.loadNpmTasks()` provides it, and this repository also lists it
as a devDependency. All other tools are devDependencies. The package has no
`dependencies`.

## Runtime

### [Grunt](https://gruntjs.com/)

Runs the task `jsonfile` in the project that uses the plugin. The task
reads templates and writes files with the file API of Grunt.

Grunt is also the task runner of this repository. It runs linting, tests,
coverage, build and packaging. This entry includes the Grunt plugins in the
`devDependencies` of `package.json`. The tasks and their order are
described in [Grunt tasks](grunt.md).

## Build and test

### [ESLint](https://eslint.org/)

Statically analyzes the sources and finds problems before the tests run.
This project uses the recommended rules only
(`.config/eslint/eslint.config.js`).

### [mocha](https://mochajs.org/)

The test framework. The tests in `src/test/lib/` run in a fixed order,
set by their file names.

### [expect.js](https://github.com/Automattic/expect.js)

The assertion library of the unit tests.

### [nyc](https://istanbul.js.org/)

Measures code coverage while mocha runs. The thresholds are 100 % for
lines, statements, functions and branches, per file.

### [rollup.js](https://rollupjs.org/)

Bundles the entry module `src/lib/index.js` into `build/lib/index.js`
(CommonJS).

### [@rollup/plugin-commonjs](https://github.com/rollup/plugins/tree/master/packages/commonjs)

Lets Rollup bundle the CommonJS sources.

### [grunt-call-rollup](https://github.com/db-developer/grunt-call-rollup)

Runs Rollup from Grunt (task `call_rollup`) with the configuration file
`.config/rollup/rollup.config.cjs`.

### [grunt-check-outdated](https://github.com/db-developer/grunt-check-outdated)

Fails if a dependency is outdated (task `check_outdated`). It is the first
step of `npx grunt test`, see
[Tests fail on outdated dependencies](grunt.md#tests-fail-on-outdated-dependencies).

### [grunt-jsdoc2md](https://github.com/db-developer/grunt-jsdoc2md)

Generates the API documentation in `docs/` from the JSDoc comments of
`src/lib/` (`npx grunt docs`).

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsonfile/issues).

[\[TOP\]](#frameworks) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-23 16:10 -->
