# Operands

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

A target of `jsonfile` starts with a **template** and changes it with up
to three steps: `set`, `merge` and `update`, in this order. The value of
each step is its **operand**. This page explains, step by step, what an
operand does to a template. The short form is in the README, section
[changing template values](../README.md#changing-template-values).

## Everything has keys

Objects and arrays look different, but `jsonfile` treats them alike:

- An object has **keys**: `{ a: 1, b: 2 }` has the keys `a` and `b`.
- An array has **indexes**: `[ "x", "y" ]` has the indexes `0` and `1`.

An index is simply the key of an array. Everything below applies to both,
so this page says *key* for both.

A key can be missing. In an object, `{ a: 1 }` has no key `b`. In an array,
`[ 1, 2 ]` has no index `5`, and an array with a hole, such as one built
with `new Array( 3 )`, has no index at the hole. Reading a missing key gives
`undefined`, but JavaScript can tell the difference: `"b" in { b: undefined }`
is `true`, `"b" in { }` is `false`. `jsonfile` uses this difference.

## What a key of the operand says

Each key of the operand gives an instruction for the same key of the
template:

| The operand has at this key | The template at this key |
| --- | --- |
| a value | gets this value |
| `null` | stays as it is: "leave it alone" |
| `undefined` | loses the key: "remove it" |
| nothing (the key is missing, or a hole of an array) | stays as it is |

So there are two ways to leave a value alone: say nothing, or say `null`.
For an array, `null` is the way to skip a position and still reach the
ones after it.

## The three operators

### `set`: overwrite, no questions asked

`set` takes each key of the operand and puts its value into the template,
as a whole. It does not look inside objects or arrays, and `null` is just
a value here:

```text
template { a: 1, b: 2 }             set { a: null }                  →  { a: null, b: 2 }
template { a: [ 1, 3 ] }            set { a: [ 5 ] }                 →  { a: [ 5 ] }
template { o: { x: 1, y: 2 } }      set { o: { x: 5 } }              →  { o: { x: 5 } }
```

`undefined` removes the key, as everywhere.

### `update`: change what is there

`update` follows the table above, but only for keys that the **template
already has**. A key that only the operand has is ignored. After an
`update`, the template has no key that it did not have before.

```text
template { a: 1 }                   update { a: 5, c: 7 }            →  { a: 5 }
template { a: 1, b: 2 }             update { a: null }               →  { a: 1, b: 2 }
template { a: 1, b: 2 }             update { b: undefined }          →  { a: 1 }
template [ 1, 2, 3 ]                update [ 5 ]                     →  [ 5, 2, 3 ]
template [ 1, 2, 3 ]                update [ null, 9, null ]         →  [ 1, 9, 3 ]
template [ 1 ]                      update [ null, 2 ]               →  [ 1 ]
```

In the last example, the template has no index `1`, so `update` ignores the
`2`.

### `merge`: change what is there, and add what is new

`merge` does the same as `update`, and in addition it **adds** the keys
that only the operand has. After a `merge`, the template can have keys
that it did not have before.

```text
template { a: 1 }                   merge { a: 5, c: 7 }             →  { a: 5, c: 7 }
template { a: 1, b: 2 }             merge { a: null }                →  { a: 1, b: 2 }
template [ 1 ]                      merge [ null, 2 ]                →  [ 1, 2 ]
template [ { id: 1 } ]              merge [ { id: 2 } ]              →  [ { id: 2 } ]
```

To add an element at the end of an array, keep the existing ones with
`null`: `merge [ null, null, "build" ]` turns `[ "grunt", "json" ]` into
`[ "grunt", "json", "build" ]`.

## Going deeper

If the template and the operand both have an object at a key, or both an
array, `merge` and `update` apply the same rules one level deeper, and so
on, as deep as the values go:

```text
template [ 1, { a: 1 }, 3 ]         merge [ 5, { a: null, b: 2 }, null ]  →  [ 5, { a: 1, b: 2 }, 3 ]
template { o: { x: 1, y: 2, z: 3 } }  update { o: { x: null, y: 9, z: undefined, w: 5 } }  →  { o: { x: 1, y: 9 } }
```

If the two values are of different kinds (an array and an object, or a
plain value and an object), there is nothing to go into: the value of the
operand replaces the value of the template, with all three operators.

```text
template { a: [ 1, 2 ] }            merge { a: { 1: 5, x: 3 } }      →  { a: { 1: 5, x: 3 } }
template { a: { x: 1 } }            merge { a: [ 5 ] }               →  { a: [ 5 ] }
```

`set` never goes deeper; it always replaces.

## Removing elements of an array

`undefined` removes an element, but the elements after it **do not move
up**: every element keeps its index, and the removed position becomes a
hole.

```text
template [ 1, 2, 3 ]                update [ 5, undefined, null ]    →  [ 5, <hole>, 3 ]
```

JSON has no holes. `jsonfile` writes a hole, like any `undefined` in an
array, as `null`, so the file contains `[ 5, null, 3 ]`. In the file, `null`
is just a value; the meaning "leave it alone" applies only to operands.

## Holes in the `Gruntfile.js`

A hole in an array literal of the operand, such as `[ , 9 ]`, means "leave
index `0` alone". Linters often refuse such literals (ESLint:
`no-sparse-arrays`). `null` does the same and is easier to read:
`[ null, 9 ]`.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/grunt-jsonfile/issues).

[\[TOP\]](#operands) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)
