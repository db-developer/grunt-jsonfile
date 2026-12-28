# grunt-jsonfile

Use objects or JSON files as templates to create, modify, and distribute
JSON configuration files during a build process.

[![npm version](https://img.shields.io/npm/v/grunt-jsonfile?color=blue)](https://www.npmjs.com/package/grunt-jsonfile)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![jsdoc](https://img.shields.io/static/v1?label=jsdoc&message=%20api%20&color=blue)](https://jsdoc.app/)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/grunt-jsonfile/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/grunt-jsonfile/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/grunt-jsonfile)

[\[BOTTOM\]](#versioning) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

`grunt-jsonfile` is a Grunt plugin designed for projects that need to
generate multiple JSON configuration files from shared templates. This
is particularly useful when building for multiple environments
(e.g. `test`, `staging`, `production`) or different targets
(e.g. operating systems or deployment platforms) where configuration
values differ slightly.

Instead of maintaining many almost-identical JSON files,
`grunt-jsonfile` allows you to define templates and then derive
environment‑specific variants through controlled modifications.

Typical use cases include:

- Generating environment-specific configuration files
- Deriving build artifacts from a common template
- Injecting build-time values into JSON configuration
- Removing or overriding properties for specific targets
- Distributing generated JSON files into build directories

Main capabilities:

- Provide JSON templates from files or objects
- Merge additional values into templates
- Update existing template values
- Remove values from templates
- Generate one or multiple JSON files from a template
- Use `package.json` or other project JSON files as templates

------------------------------------------------------------------------

## content

- Usage (see further down this page)
  - [Requirements](#requirements)
  - [Getting started guide](#getting-started)
  - [Usage and examples](#usage)
  - [Versioning](#versioning)
- Developers
  - [Testing grunt-jsonfile](docs/grunt.md#testing)
  - [Code coverage of tests for
    grunt-jsonfile](docs/grunt.md#one-test-run-with-lint-and-coverage)
  - [Build grunt-jsonfile from scratch](docs/grunt.md#the-build-bundles-the-entry-module-with-rollup)
  - [NPM integration of
    grunt-jsonfile](docs/grunt.md#tasks)
  - [Frameworks used for testing, building,
    etc.](docs/frameworks.md)
  - [Obsidian vault and its plugins](docs/obsidian.md)
  - [Design decisions and why the project deviates from common
    practice](docs/design-decisions.md)
  - [Roadmap: goal, planned releases, known limits and ideas](docs/roadmap.md)
  - [API of package grunt-jsonfile](docs/api.index.md)

[Changelog](CHANGELOG.md)\
[Details on AI assistance during development](AI.md)

------------------------------------------------------------------------

## requirements

- Node.js \>= 24
- Grunt \>= 1.3.0

Grunt is a peer dependency: your project chooses its version, and npm
installs it if it is missing. Newer versions, also new major versions, are
allowed but not tested; you use them at your own risk.

If Grunt reports `nodeUtil.isError is not a function`, e.g. for a template
file that is not valid JSON or for a target that does not exist, your
lockfile contains an old version of Grunt's package `grunt-legacy-util`.
Run `npm update grunt-legacy-util` to get at least version 2.0.2, which
supports the current Node.js.

------------------------------------------------------------------------

## getting started

This guide assumes familiarity with:

- [npm](https://npmjs.com)\
- [Grunt](https://gruntjs.com)

### Installation

Install the plugin as a development dependency:

``` bash
npm install grunt-jsonfile --save-dev
```

npm also installs the peer dependency Grunt if your project does not have
it yet (see [requirements](#requirements)).

### Loading the plugin

After installation, load the plugin in your `Gruntfile.js`:

``` javascript
grunt.loadNpmTasks("grunt-jsonfile");
```

### Running the task

Once the task configuration has been defined (see below), run it with:

``` bash
grunt jsonfile
```

The task can be integrated into larger build pipelines or chained with
other Grunt tasks.

If the task fails, Grunt shows the message of the error. To see where the
error occurred, run the task with the Grunt option `--stack`: it prints the
stack trace of the error.

------------------------------------------------------------------------

## usage

### defining an EOF

If `options.EOF` is `true`, generated JSON files will end with an
operating‑system‑specific end‑of‑line character. Every line break of a
generated file uses the same end of line (CRLF on Windows, LF elsewhere),
with or without `options.EOF`.

``` javascript
const jsonfile = {
  options: {
    EOF: true
  }
};
```

This is useful for tools that expect files to end with a newline.

| `options.EOF` | Result |
| --- | --- |
| not set, `undefined`, `null`, `false` | no end‑of‑line character |
| `true` | end‑of‑line character appended |
| any other value | the task fails |

The task does not interpret strings. A value that comes from outside,
for example from the environment, where every value is a string, has to
be converted to a boolean in the `Gruntfile.js`:

``` javascript
const jsonfile = {
  options: {
    EOF: process.env.JSON_EOF !== "false"   // only "false" switches it off
  }
};
```

`Boolean( process.env.JSON_EOF )` does not work: `Boolean( "false" )` is
`true`. A string such as `"false"` fails the task with an error that
names the option and the value.

------------------------------------------------------------------------

### defining templates

Templates can be defined globally inside `options.templates` or locally
inside individual targets.

Templates may be:

- a **path to a JSON file**
- a **JavaScript object used directly as a template**

Example defining two templates globally:

``` javascript
const jsonfile = {
  options:{
    templates: {
      tmpl1: "config/template.json",
      tmpl2: {
        pname1: 5,
        pname2: true,
        pname3: "value",
        aproperty: "this property may later be removed"
      }
    }
  }
};
```

| `options.templates` | Result |
| --- | --- |
| not set, `undefined`, `null` | no named templates |
| a plain object | its keys are the names of the templates |
| any other value | the task fails |

| `options.templates.<name>` | Result |
| --- | --- |
| `undefined`, `null` | no template with this name |
| a non-empty string | path to a JSON file |
| a plain object | the template itself |
| any other value | the task fails, even if no target uses the template |

A target may set `options.templates` itself. Grunt then replaces the
templates of the task level with those of the target, it does not combine
them: the target finds only its own named templates.

If the file of a named template does not exist, the task fails with an
error that names the target, the template and the file.

#### Grunt template strings

Grunt expands template strings such as `<%= pkg.version %>` in the
`Gruntfile.js` only: in a template object, in `set`, `merge` and
`update`. The task reads a template file as plain JSON and writes its
template strings unchanged. To put a value of the build into a file
based on a template file, set it with `set`, `merge` or `update`:

``` javascript
const jsonfile = {
  target1: {
    template: { version: "<%= pkg.version %>" },
    dest: "build/file.json"
  },
  target2: {
    template: "config/template.json",
    dest: "build/file.json",
    set: { version: "<%= pkg.version %>" }
  }
};
```

Both targets write the version of `pkg`, even if
`config/template.json` contains `"version": "<%= pkg.version %>"`.

------------------------------------------------------------------------

### defining templates inside a target

A target may define its template directly instead of referencing
`options.templates`.

| `template` | Result |
| --- | --- |
| not set, `undefined`, `null` | the target starts with an empty object |
| a non-empty string | the [named template](#referencing-templates), or the path to a JSON file if there is no template with this name; if the file does not exist either, the task fails with an error that lists the named templates |
| a plain object | the template itself |
| any other value | the task fails |

#### Template from file

``` javascript
const BUILD = "...some path";

const jsonfile = {
  target1: {
    template: "config/template.json",
    dest: `${BUILD}/file.json`
  }
};
```

If the `template` value is a string that does not reference a named
template, it is interpreted as a file path and loaded as JSON.

#### Template from object

``` javascript
const BUILD = "...some path";

const jsonfile = {
  target1: {
    template: {
      pname1: 5,
      pname2: true,
      pname3: "value",
      aproperty: "this property may later be removed"
    },
    dest: `${BUILD}/file.json`
  }
};
```

------------------------------------------------------------------------

### referencing templates

Targets can reference templates defined in `options.templates`.

``` javascript
const BUILD = "...some path";

const jsonfile = {
  options:{
    templates: {
      tmpl1: "config/template.json"
    }
  },

  target1: {
    template: "tmpl1",
    dest: [
      `${BUILD}/1/file.json`,
      `${BUILD}/2/file.json`,
      `${BUILD}/3/file.json`
    ]
  }
};
```

If `dest` is an array, the generated JSON file will be written to each
path.

| `dest` | Result |
| --- | --- |
| not set, `undefined`, `null` | written to `<target>.json` in the working directory of Grunt |
| a non-empty string | written to this path |
| a non-empty array of non-empty strings | written to each path |
| any other value, also an empty array | the task fails |

------------------------------------------------------------------------

### supported values

`grunt-jsonfile` writes JSON. Templates that are objects, `set`, `merge` and
`update` may contain the values that JSON knows, nested as deep as you like:

| Value | Result |
| --- | --- |
| strings, finite numbers, booleans, `null` | written as they are |
| plain objects, arrays | written with their values |
| `Date` | written as an ISO 8601 string, the only exception to the rule |
| property that is `undefined` | not written; `set`, `merge` and `update` remove it from the template |
| element of an array that is `undefined` | written as `null` |
| `null` in `merge` and `update` | keeps the value of the template, see [changing template values](#changing-template-values) |
| any other value | not supported, the task fails if it recognizes the value |

Not supported are for example functions, symbols, `URL`, `Map`, instances of
your own classes, `BigInt`, `NaN` and invalid dates. Convert such values in
the `Gruntfile.js`:

``` javascript
const homepage = new URL( "https://example.org/docs" );

const jsonfile = {
  target1: {
    dest: "build/file.json",
    set: {
      released: new Date( "2026-12-20" ),   // result: "2026-12-20T00:00:00.000Z"
      homepage: homepage.href               // result: "https://example.org/docs"
    }
  }
};
```

The task checks the values before it reads or writes a file. An error names
the place of the value, for example `Invalid value for option 'set.files[2]':
expected a JSON value or a valid Date, got NaN`.

The task cannot recognize every unsupported value, because Grunt copies the
configuration first: it turns symbols, `BigInt` and a `Map` into `{}`, and
instances of your own classes into plain objects. A `URL` becomes an object
with functions, so the error names one of them, e.g. `set.homepage.toString`.

------------------------------------------------------------------------

### changing template values

A target changes its template with `set`, `merge` and `update`, in this
order. The following sections describe each of them. All three accept the
same values:

| `set`, `merge`, `update` | Result |
| --- | --- |
| not set, `undefined`, `null`, `false` | the step is skipped |
| a plain object | its values are applied to the template |
| any other value | the task fails |

`false` allows a condition in the `Gruntfile.js`:

``` javascript
const jsonfile = {
  target1: {
    template: "config/template.json",
    dest:     "build/file.json",
    set:      isRelease && { version: "1.0.0" }
  }
};
```

The task checks all options and the target before it reads or writes a
file. An error names the option and the value, for example
`Invalid value for option 'set': expected false, null, undefined or a plain
object, got 1`. Unknown options and target properties are ignored. To find a typo,
run the task with `--verbose`: Grunt shows the options, and the task names
the target properties it does not know, for example
`Target 'target1': unknown properties are ignored: temlpate`. The file
properties of Grunt, such as `src` and `files`, are among them: the task
does not use them.

`set`, `merge` and `update` need a template that is an object. If a template
file contains another JSON value, e.g. an array or `null`, the task fails as
soon as one of them is set, and writes nothing. Without them, the value is
written as it is.

The keys of an object and the indexes of an array follow the same rules.
This is the short form; [docs/operands.md](docs/operands.md) explains them
in detail. In `merge` and `update`, a key of the operand means:

| Key of `merge` or `update` | Result in the template |
| --- | --- |
| a value | replaces the value; if both values are objects or both are arrays, the rules apply one level deeper |
| `null` | the value stays |
| `undefined` | the key is removed; in an array the following elements do not move up |
| not present, or a hole of an array | the value stays |

`update` changes only keys that the template has, `merge` also adds the
others. `set` replaces values as a whole. JSON has no holes: a removed
position of an array is written as `null`.

------------------------------------------------------------------------

### setting template values

`set` assigns values directly to template properties.

Behavior:

- Creates the property if it does not exist
- Overwrites the value if it exists, as a whole: objects and arrays are
  replaced, not merged
- Sets `null` as a value and removes properties that are `undefined`

``` javascript
const BUILD = "...some path";

const jsonfile = {
  target1: {
    template: {
      pname1: 5,
      pname2: true,
      pname3: { key: "value" },
      aproperty: "this property will be replaced"
    },

    dest: `${BUILD}/file.json`,

    set: {
      pname1: "value replaced",
      pname2: undefined,
      pname3: { other: "instance" },
      aproperty: null
    }
  }
};
```

------------------------------------------------------------------------

### merging template values

`merge` recursively merges values into the template, following the rules
in [changing template values](#changing-template-values).

Behavior:

- Adds properties that do not yet exist
- Updates values of existing properties
- Keeps values if the merged value is `null`
- Removes properties if the merged value is `undefined`
- Recursively traverses nested objects and arrays

``` javascript
const BUILD = "...some path";

const jsonfile = {
  target1: {
    template: {
      pname1: 5,
      pname2: true,
      pname3: { key: "value" },
      aproperty: "this property may be removed"
    },

    dest: `${BUILD}/file.json`,

    merge: {
      pname3: { key: { test: "fun" }},
      aproperty: undefined
    }
  }
};
```

If the template and `merge` both have an array for a property, `merge`
changes it by index: a value replaces the element at the same index, `null`
keeps it, and indexes beyond the end are added. To add an element, keep the
existing ones with `null`:

``` javascript
const jsonfile = {
  target1: {
    template: {
      keywords: [ "grunt", "json" ],
      objects:  [{ id: 1, name: "a" }]
    },

    dest: "build/file.json",

    merge: {
      keywords: [ null, null, "build" ],  // result: [ "grunt", "json", "build" ]
      objects:  [{ name: "b" }]           // result: [{ id: 1, name: "b" }]
    }
  }
};
```

------------------------------------------------------------------------

### updating template values

`update` works like `merge`, but changes only what the template already
has: properties and indexes that the template does not have are ignored.

Behavior:

- Updates properties that exist and ignores properties that do not exist
- Keeps values if the updated value is `null`
- Removes properties if the updated value is `undefined`
- Recursively traverses nested objects and arrays
- Updates arrays by index: a value replaces the element at the same index,
  `null` keeps it, `undefined` removes it without moving the following
  elements, and indexes beyond the end are ignored

``` javascript
const BUILD = "...some path";

const jsonfile = {
  target1: {
    template: {
      pname1: 5,
      pname2: true,
      pname3: { key: "value" },
      aproperty: "this property may be removed"
    },

    dest: `${BUILD}/file.json`,

    update: {
      pname1: "fun",
      xproperty: "ignored"
    }
  }
};
```

With arrays and `null`:

``` javascript
const jsonfile = {
  target1: {
    template: {
      version:  "1.0.0",
      keywords: [ "grunt", "json", "old" ]
    },

    dest: "build/file.json",

    update: {
      version:  null,                        // keeps "1.0.0"
      keywords: [ null, "build", undefined ], // result: [ "grunt", "build", null ]
      private:  true                         // ignored, the template has no 'private'
    }
  }
};
```

------------------------------------------------------------------------

## versioning

`grunt-jsonfile` follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the task name `jsonfile` and its registration with
  `grunt.loadNpmTasks( "grunt-jsonfile" )`
- the task options `EOF` and `templates`, and the target properties
  `template`, `set`, `merge`, `update` and `dest` documented in section
  [usage](#usage), together with their defaults
- the documented behavior: how templates are resolved, how `set`, `merge`
  and `update` change them and in which order, and that the result is
  written as JSON indented with 2 spaces to every path in `dest`
- the supported Node.js version (`engines` in `package.json`) and the
  lowest supported version of Grunt (`peerDependencies` in
  `package.json`), see [requirements](#requirements)

Not part of the public interface:

- the modules in `src/lib/` and the API documentation generated from them
- the log messages of the task

Changes are classified as follows:

- **Major:** removing or renaming the task, an option or a target
  property; changing a documented default or the documented behavior of
  `set`, `merge` or `update`; changing the format of the written files;
  raising the minimum Node.js or Grunt version (the lower bound of the
  peer dependency).
- **Minor:** new options or target properties, additional accepted values
  for an option; marking an option as deprecated without removing it; bug
  fixes that restore documented behavior but can make a run fail that
  succeeded by mistake before; the CHANGELOG names them.
- **Patch:** bug fixes that restore documented behavior, unless they can
  make a passing run fail (see Minor); documentation; internal changes in
  `src/lib/` and changes to build and tests that leave the public
  interface unchanged; updates of `devDependencies`.
- In doubt, a change is major.

Breaking changes are announced: before a major release removes or changes a
part of the public interface, a minor release marks it as deprecated, in
this README and in the section "Deprecated" of the [CHANGELOG](CHANGELOG.md).
Issues for a breaking change carry the label `breaking`.

[\[TOP\]](#grunt-jsonfile) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)
