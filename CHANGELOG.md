# Changelog

[\[BOTTOM\]](#029---2021-03-02) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [4.0.2] - \<date\>

### Changed

- `README.md`, `AI.md` and `CHANGELOG.md` no longer link to `AGENTS.md`, which
  is no longer part of the repository (#264)

### Fixed

- `set`, `merge` and `update` treat a key `__proto__` like any other key and
  never change a prototype. Grunt does not pass such a key on to the task, so
  the written files stay the same (#255)

## [4.0.1] - 2026-12-28

### Changed

- The README, section "versioning", classifies bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before as a minor change (#218)

### Fixed

- With `--stack`, a failed task prints the stack trace of its error. The
  message of the error is now part of Grunt's warning, instead of a line of
  its own in front of `Task "..." failed` (#215)

## [4.0.0] - 2026-12-26

### Changed

- The README says which values templates, `set`, `merge` and `update` may
  contain: the values that JSON knows and, as the only exception, `Date` (#131)
- **Breaking:** the task fails for values that JSON does not know, before it
  reads or writes a file, with an error that names the place of the value.
  Convert such values in the `Gruntfile.js`. These values were accepted
  before (#121):
  - `NaN`, `Infinity` and invalid dates were written as `null`
  - regular expressions were written as `{}`, a `Buffer` as an object with its
    bytes, and `String` objects as strings
  - functions in an array that `merge` appends to were written as `null`.
    Elsewhere functions already failed the task, with an error that did not
    name the place
  - unsupported values in named templates went unnoticed if no target used
    them
- **Breaking:** every line break of a written file uses the line ending of
  the platform. On Windows, the lines ended with LF and only the end of line
  added by `EOF: true` with CRLF (#136)
- **Breaking:** `set`, `merge` and `update` follow one rule for the keys of
  objects and the indexes of arrays; the README describes it in "changing
  template values" (#134):
  - `update` changes only what the template has and ignores other
    properties and indexes, as up to 1.2.1. Since 1.3.0 it added them
  - `merge` changes arrays by index. Before, it appended the values that
    the array of the template did not contain
  - `null` in `merge` and `update` keeps the value of the template. Before,
    `null` was written
  - `undefined` in an array of `update` removes the element without moving
    the following elements; the position is written as `null`. Before, the
    following elements moved up, and `update` also removed elements of the
    template that were `undefined`
  - `merge` and `update` apply the rules to objects and arrays in arrays.
    Before, `update` replaced them
  - `set` removes a property that is `undefined`, so that `merge` and
    `update` no longer see it
- The message for an invalid option value starts with
  `Invalid value for option '<option>'` instead of
  `Invalid option '<option>'`: the option is valid, its value is not (#150)
- With `--verbose`, the task names the properties of a target that it does
  not know, e.g. a typo such as `temlpate`, and also `src` and `files`, which
  it does not use (#137)
- The README says where Grunt template strings such as `<%= pkg.version %>`
  are expanded: in the `Gruntfile.js`, not in template files (#139)
- **Breaking:** requires Grunt 1.3.0 or later (peer dependency
  `grunt >=1.3.0`, before: `>=1.0.0`). On Node.js 24, older versions report
  `nodeUtil.isError is not a function` instead of the reason, e.g. for a
  template file that is not valid JSON (#135)
- `lib/index.js` is no longer minified and no longer contains an inline
  source map: the code in `node_modules` is readable, with its doc comments,
  and the file is smaller (#152)
- `homepage` in `package.json` is
  `https://www.slashlib.org/grunt-jsonfile`, as in all db-developer Grunt
  plugins (#143)
- The README, section "versioning", states that a breaking change is
  announced as deprecated in a minor release before the major release that
  makes it, and that its issue carries the label `breaking` (#160). The rule
  applies to breaking changes after 4.0.0; the breaking changes of this
  version were not announced before (#196)

### Fixed

- A template that cannot be found fails with an error that names it,
  instead of the error of Grunt about a file (#138):
  - a name that is neither a named template nor a file:
    `Target '<target>': template '<name>' is neither a named template nor a file (named templates: <names>)`
  - a named template whose file does not exist:
    `Target '<target>': named template '<name>' names a file that does not exist: '<path>'`

  The task no longer reads a file that does not exist, so Grunt versions
  with an old `grunt-legacy-util` no longer report
  `nodeUtil.isError is not a function` for it. The README says that
  `options.templates` of a target replaces the templates of the task level

## [3.0.1] - 2026-12-20

### Fixed

- `merge` no longer removes duplicates that an array of the template
  contains. The README describes how `merge` treats arrays (#110)
- Misleading errors for template files that do not contain an object (#114):
  - a named template whose file contains `null` is written as `null`. Before,
    the task tried to read a file with the name of the template
  - if `set`, `merge` or `update` is set for a file that contains e.g. an
    array or `null`, the error names the target, the template and the value

## [3.0.0] - 2026-12-19

### Changed

- **Breaking:** an invalid value of an option or a target property fails the
  task before it reads or writes a file, with an error that names the option
  and the value. The README lists the valid values. These values were
  accepted before (#101):
  - `EOF`: every value except booleans was interpreted, e.g. the string
    `"false"` appended the end of line. The README shows how to convert a
    value from the environment
  - `template`: a value that is neither a string nor a plain object, or an
    empty string, silently wrote `{}`
  - `set`, `merge`, `update`: `0` and `""` were ignored. `false` still skips
    the step and is documented now
  - `dest`: `false`, `0` and `""` wrote to `<target>.json`, an empty array
    wrote nothing
  - `templates` and its entries: invalid values went unnoticed if no target
    used them
  - a target that is not an object wrote `{}` to `<target>.json`
- Objects without a prototype (`Object.create( null )`) are accepted like
  other plain objects (#101)
- A named template that is `null` counts as not set (#101)
- `grunt` is declared as a peer dependency, open upwards (`>=1.0.0`). Your
  project chooses its version; npm installs it if it is missing. Newer
  versions, also new major versions, are allowed but not tested (#74)
- `AI.md` follows the current template: it lists GitHub Copilot and Ollama
  among the AI tools and plugins used (#54)
- `CHANGELOG.md` follows the current template: its introduction says which
  changes are recorded and which are not (#52)

### Removed

- The package no longer contains `docs/`: the guides address contributors,
  and the API pages document internal modules that the package ships only
  as a bundle. The links from `README.md` lead to the repository (#80)
- The package no longer contains `AGENTS.md`: it addresses coding agents
  that work on the repository (#83)
- Removed the field `engineStrict` from `package.json`; npm has ignored it
  since npm 3. `engines.node` stays at `>=24` (#75)

### Fixed

- A target that names a JSON file in `template` works again without
  `options.templates`. Since 1.3.0 the task failed with `No templates
  defined in options` (#102)
- A file path such as `toString` or `constructor` in `template` is no longer
  mistaken for a named template (#101)
- A named template whose file contains an array or another value than an
  object is used; before, the task tried to read a file with the name of the
  template (#101)

## [2.0.0] - 2026-12-11

### Changed

- Moved the configuration folder from `.conf/` to `.config/`
- Removed the Travis CI configuration (`.travis.yml`)
- Removed the generated HTML API documentation (`docs/api.html/`) and the
  obsolete API page `docs/api.md/lib.md`
- `README.md`, `CHANGELOG.md`, `LICENSE` and `AI.md` follow the templates of
  the documentation conventions (order of title, badges and navigation;
  complete navigation lines)
- Removed the dependencies badge: its data source, Libraries.io, was shut
  down (#9)
- `AI.md` describes the CommonJS code base instead of TypeScript
- Removed the unused JSHint configuration (`.jshintrc`)
- **Breaking:** requires Node.js 24 or later (`engines.node` is now `>=24`)
- Updated all devDependencies to their latest versions, among them
  `@babel/core` 8, `grunt-eslint` 27 (ESLint 10), `grunt-nyc-mocha` 2 and
  `mocha` 12
- Added `@eslint/js` and `globals` as devDependencies (required by the ESLint
  configuration since ESLint 10)
- The CI and release workflows run on Node.js 24 with current actions and
  `npx grunt`, as in grunt-nyc-mocha. The release workflow checks that the
  version matches the release tag and is not yet on npm, packs `build/` with
  `grunt dist` and publishes that `.tgz`; it no longer runs the default task
  with `deploy`
- Moved the GitLab CI configuration from `.gitlab-ci.yml` to
  `.gitlab/workflows/ci.yml` and set its image to `node:24-alpine`
- The task function is created by `createTaskFunction` and covered by tests;
  it is no longer excluded from coverage. It finishes the task with Grunt's
  `this.async()` callback: a failed run now fails the task with
  `done( false )` instead of aborting Grunt with `grunt.fail.fatal`, so
  `--force` applies (#10)
- Updated `grunt-jsdoc2md` to 2.0.0 and regenerated the API documentation
  with it; version 1.x wrote no files, so `docs/` was out of date (#13)
- Sorted the main navigation lines in `README.md`, `CHANGELOG.md` and
  `AI.md` alphabetically, `[API]` included (#15)
- ESLint lints the whole code base (`Gruntfile.js`, `.config/`, `src/`), not
  only `src/lib/`, with separate config sections for production code
  (`src/lib/`, `src/tasks/`; Node.js globals only), tests (mocha globals) and
  tool configuration; `ignores` is a global ignore now. Fixed the findings: an
  octal literal in `.config/grunt/mkdir.js`, unused bindings in the tests (#5)
- Updated the outdated devDependencies `@rollup/plugin-commonjs` 29.1.1,
  `grunt-call-npm` 2, `grunt-check-outdated` 2 and `grunt-jsdoc2md` 2.0.1;
  `grunt test` failed at `check_outdated` (#19)
- Moved the tests from `src/test/any/` to `src/test/lib/`, as in the other
  grunt plugins; `copy:test` copies the test templates from
  `src/test/templates/` (it pointed to the missing `src/test/template/`);
  added `AGENTS.md`, adapted to this plugin (#8)
- The build writes `build/package.json` from the root `package.json` with
  the build tool `.config/tools/manifest.js` (Grunt task `manifest`)
  instead of copying the hand-maintained `src/package.json`, which was
  removed. The package now declares `engines.node` `>=24` (1.3.0 declared
  `>=20`) and contains `AGENTS.md` and the trimmed `description` (#22)
- Corrected the JSDoc of `runTask` (it described running nyc and mocha, a
  leftover from grunt-nyc-mocha) and the Node.js version noted at
  `getTemplate`; regenerated the API documentation (#25)
- Removed the ten unused test templates in `src/test/templates/`; no test
  read them (#27)
- `README.md` documents the requirements (Node.js, Grunt) and the
  versioning: the public interface and how changes are classified (#29)
- The hand-written Markdown files are lint-clean (markdownlint):
  `.github/ISSUE_TEMPLATE/bug_report.md`, `docs/contributing.md`,
  `docs/frameworks.md` and `docs/grunt.md`, which allows `<code>` with a
  directive (#31)
- Updated the developer documentation in `docs/`: `contributing.md` names
  this project, `grunt.md` describes the current layout, tasks and npm
  scripts, `frameworks.md` no longer lists webpack; all three use ATX
  headings. The README links the anchor `#npm-integration` (#33)
- Text files are checked out with LF on every platform
  (`* text=auto eol=lf` in `.gitattributes`). The sources no longer have
  CRLF on Windows, so the generated API documentation no longer contains
  lone CRs: Git treats it as text again and shows its diffs (#36)

### Fixed

- The ESLint target names `Gruntfile.js` instead of `gruntfile.js`, so the
  Gruntfile is linted on case-sensitive file systems (#4)
- ESLint parses the CommonJS sources as `commonjs` instead of `module`:
  `ecmaVersion` and `sourceType` moved from `parserOptions` to
  `languageOptions`, where ESLint's flat config reads them (#6)
- `README.md` described `update` as changing only existing properties; it
  adds missing properties like `merge` and differs from it in how it
  updates arrays. A test pins this behavior (#29)

## [1.3.0] - 2026-03-06

- Added links to AI.md, CHANGELOG.md and LICENSE.md for better navigation and documentation.
- Updated package.json to reflect the latest version and dependencies.
- Complete code overhaul to improve performance and maintainability, including refactoring of core modules and optimization of algorithms.
- Added better and more documentation.

## [1.2.1] - 2024-07-01

### Fixed

- Fixed merging of arrays. Arrays will no longer be replaced. Arrays will be concatenated instead.

## [1.2.0] - 2024-07-01

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 18, see:
  <https://nodejs.org/en/about/releases/>
- Changed eslint config file to flat
- Added eslint settings for vscode (using older eslint version than grunt)
- Moved 'old' (conflicting) eslint config files for vscode to .conf/vscode

## [1.1.0] - 2022-02-09

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 12, see:
  <https://nodejs.org/en/about/releases/>
- Changed filename gruntfile.js to Gruntfile.js to satisfy build process on
  gitlabrunner 'image: node:latest' (linux) WTF?! (yes, really)

## [1.0.0] - 2021-07-27

Update to "stable" major version without breaking changes.

### Added

- Added CHANGELOG.md

### Changed

- Switched to "stable" version 1.x
- README.md set link to CHANGELOG.md
- package.json set to <https://www.slashlib.org/?page_id=504>

### Updates

- Updated various developer dependencies

## [0.2.9] - 2021-03-02

### Added

- Added CHANGELOG.md
- Added option EOF

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-17 21:44" } -->
