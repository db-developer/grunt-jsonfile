
<br><a name="module_grunt-jsonfile/tasks/jsonfile"></a>

## grunt-jsonfile/tasks/jsonfile
> lib/tasks/jsonfile.js: grunt-jsonfile/tasks
> 
>  Internal implementation of the tasks handling logic for
>  grunt-jsonfile.
> 
>  ⚠ This module is NOT part of the public API surface.
>  It may change at any time without semver guarantees.


* [grunt-jsonfile/tasks/jsonfile](#module_grunt-jsonfile/tasks/jsonfile)
    * [.getTemplate(grunt, task, targetconfig)](#module_grunt-jsonfile/tasks/jsonfile.getTemplate) ⇒ <code>\*</code>
    * [.setValues(destination, source)](#module_grunt-jsonfile/tasks/jsonfile.setValues) ⇒ <code>Object</code>
    * [.mergeValues(destination, source)](#module_grunt-jsonfile/tasks/jsonfile.mergeValues) ⇒ <code>Object</code>
    * [.updateValues(destination, source)](#module_grunt-jsonfile/tasks/jsonfile.updateValues) ⇒ <code>Object</code>
    * [.runTask(grunt, task)](#module_grunt-jsonfile/tasks/jsonfile.runTask) ⇒ <code>undefined</code>


<br><a name="module_grunt-jsonfile/tasks/jsonfile.getTemplate"></a>

### grunt-jsonfile/tasks/jsonfile.getTemplate(grunt, task, targetconfig) ⇒ <code>\*</code>
> Resolve the effective JSON template for a grunt-jsonfile target.
> 
>  Resolution strategy:
> 
>  1. If no template is defined for the target, an empty object literal
>     is returned.
> 
>  2. If `targetconfig.template` is a plain object, a deep clone of that
>     object is returned.
> 
>  3. If `targetconfig.template` is a string:
>     a) It is resolved against `options.templates`; a deep clone of the
>        named template, or the content of its file, is returned.
>     b) If no template with that name exists, or if `options.templates`
>        is not set, the string is treated as a file path.
>     c) If that file does not exist either, an error names the target,
>        the template and the named templates (#138). A file that exists
>        but cannot be read keeps the error of `grunt.file.readJSON`.
> 
>  Returned objects are deep-cloned using `structuredClone` in order to
>  guarantee target isolation and prevent cross-target side effects.
> 
>  Note:
>    - Node.js >= 24 is required, as set in package.json engines field.

**Returns**: <code>\*</code> - A JSON object template, or the JSON content of the file.  
**Throws**:

- <code>Error</code> If the template is neither a named template nor an
                  existing file (#138), or if a file cannot be read.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> |  |
| task | <code>grunt.task</code> |  |
| targetconfig | <code>Object</code> | The validated configuration of the target (see                                       [getTargetConfig](../options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getTargetConfig)). |


<br><a name="module_grunt-jsonfile/tasks/jsonfile.setValues"></a>

### grunt-jsonfile/tasks/jsonfile.setValues(destination, source) ⇒ <code>Object</code>
> Assigns all enumerable own properties from `source` to `destination`.
> 
>  This function mutates the `destination` object in place and returns it.
>  `set` overwrites without going deeper (#134):
> 
>    - A value replaces the value of the key as a whole, also a plain
>      object or an array. The value is copied with `structuredClone`, so
>      `source` stays unmodified.
>    - `null` is set as a value.
>    - `undefined` removes the key from `destination`.
>    - `__proto__` is a key like any other; no prototype is changed (#255).
> 
>  Important considerations:
>    - Only enumerable own properties of `source` are copied.
>    - The prototype of `source` is ignored.
>    - Non-clonable values (e.g., functions, DOM elements) will throw errors
>      from `structuredClone`. This is expected, as the function assumes JSON-like
>      structures typical for Grunt plugin configurations and JSON files.

**Returns**: <code>Object</code> - The mutated `destination` object.  

| Param | Type | Description |
| --- | --- | --- |
| destination | <code>Object</code> | The target object that will be mutated by receiving new key/value pairs. |
| source | <code>Object</code> | The object containing key/value pairs to set on `destination`. |


<br><a name="module_grunt-jsonfile/tasks/jsonfile.mergeValues"></a>

### grunt-jsonfile/tasks/jsonfile.mergeValues(destination, source) ⇒ <code>Object</code>
> Merges the values of `source` into `destination`, in place, and
>  returns `destination`.
> 
>  The keys of a plain object and the indexes of an array follow the same
>  rules (#134):
> 
>    - A value replaces the value of the key. If both values are plain
>      objects or both are arrays, the rules apply one level deeper.
>      Otherwise the value replaces the value of `destination`.
>    - `null` keeps the value of `destination`.
>    - `undefined` removes the key. In an array the following elements do
>      not move up; the position is written as `null`.
>    - A key that `source` does not have, also a hole of an array, keeps
>      the value of `destination`.
>    - A key that only `source` has is added; an index beyond the end of
>      an array as well.
> 
>  Values are copied with `structuredClone`, so `source` stays unmodified;
>  values that cannot be cloned throw a `DataCloneError`.

**Returns**: <code>Object</code> - The mutated `destination` object.  
**Throws**:

- <code>TypeError</code> If `destination` or `source` is not a plain object.


| Param | Type | Description |
| --- | --- | --- |
| destination | <code>Object</code> | The target object that will receive merged values. |
| source | <code>Object</code> | The object containing values that will be merged                                  into `destination`. |


<br><a name="module_grunt-jsonfile/tasks/jsonfile.updateValues"></a>

### grunt-jsonfile/tasks/jsonfile.updateValues(destination, source) ⇒ <code>Object</code>
> Updates the values of `destination` with the values of `source`, in
>  place, and returns `destination`.
> 
>  `update` follows the rules of `mergeValues`, but changes only the keys
>  that `destination` already has, at every level (#134, as up to
>  version 1.2.1): a key that only `source` has is ignored, and so is an
>  index beyond the end of an array or at a hole of it.
> 
>  Values are copied with `structuredClone`, so `source` stays unmodified;
>  values that cannot be cloned throw a `DataCloneError`.

**Returns**: <code>Object</code> - The mutated `destination` object.  
**Throws**:

- <code>TypeError</code> If `destination` or `source` is not a plain object.


| Param | Type | Description |
| --- | --- | --- |
| destination | <code>Object</code> | The target object that will receive updated values. |
| source | <code>Object</code> | The object containing values that will be applied                                  to `destination`. |


<br><a name="module_grunt-jsonfile/tasks/jsonfile.runTask"></a>

### grunt-jsonfile/tasks/jsonfile.runTask(grunt, task) ⇒ <code>undefined</code>
> Run the `jsonfile` task for the current target.
> 
>  Steps:
> 
>  1. Validate the configuration of the target (see `getTargetConfig`) and
>     the task options (see `getOptions`), before any file is read or
>     written. With `--verbose`, name the properties of the target that
>     the task does not know (see `getUnknownTargetKeys`, #137).
>  2. Resolve the JSON template of the target (see `getTemplate`). A file
>     may contain any JSON value, but the steps `set`, `merge` and `update`
>     need a plain object.
>  3. Apply the values of the target in this order: `set` (see
>     `setValues`), `merge` (see `mergeValues`), `update` (see
>     `updateValues`).
>  4. Write the result, indented with 2 spaces and followed by the EOF of
>     the task options (see `getEOF`), to every path in `dest` (a single
>     path or an array of paths; default: `<target>.json`). Every line
>     break is the line ending of the platform (`grunt.util.normalizelf`,
>     #136).

**Throws**:

- <code>TypeError</code> If an option or a property of the target has an
                      invalid value (#101), or if a step is set and the
                      template is not a plain object (#114).


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance. |
| task | <code>grunt.task</code> | The current Grunt task instance. |


<!-- markdownlint-disable-file -->
