# Roadmap

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `grunt-jsonfile` is meant to go: the goal of its further
development, the current state, the planned releases, known limits and
collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

A Grunt task that creates any number of JSON files from one template. One
rule applies to objects and arrays alike, and a value that JSON does not
know fails with a clear message instead of being written wrongly without
notice.

## Current state

- The multi-task `jsonfile` reads a template from a JSON file or an
  object, changes it with `set`, `merge` and `update`, and writes the
  result to one or several files.
- The keys of objects and the indexes of arrays follow the same rules (see
  [Operands](operands.md)).
- All options and values are checked before a file is read or written. An
  error names the option or the place of the value.
- With `--verbose`, the task names the target properties it does not know.
- There are no runtime dependencies; Grunt is a peer dependency. The
  packed plugin is tested with the current and with the lowest supported
  version of Grunt, including the examples of the README.

## Planned releases

None yet.

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

<!-- volatile end -->

## Known limits

- Grunt copies the configuration before the task sees it, and converts some
  values: symbols, `BigInt` and a `Map` become `{}`, instances of your
  own classes become plain objects. The task cannot recognize them (see
  [supported values](../README.md#supported-values)).
- Grunt expands template strings such as `<%= pkg.version %>` only in the
  `Gruntfile.js`, not in template files (see
  [Grunt template strings](../README.md#grunt-template-strings)).
- JSON has no holes in arrays. A removed position is written as `null`.
- Newer versions of Node.js and Grunt are allowed without an upper bound,
  but not tested.

## Ideas and open questions

None yet.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-28 08:38 -->
