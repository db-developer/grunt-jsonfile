
<br><a name="module_grunt-jsonfile/options/jsonfile"></a>

## grunt-jsonfile/options/jsonfile
> lib/options/jsonfile.js: grunt-jsonfile/options
> 
>  Internal implementation of the options handling logic for
>  grunt-jsonfile.
> 
>  ⚠ This module is NOT part of the public API surface.
>  It may change at any time without semver guarantees.


* [grunt-jsonfile/options/jsonfile](#module_grunt-jsonfile/options/jsonfile)
    * [.createOptionError(path, expected, value)](#module_grunt-jsonfile/options/jsonfile.createOptionError) ⇒ <code>TypeError</code>
    * [.validateJSONValue(path, value)](#module_grunt-jsonfile/options/jsonfile.validateJSONValue) ⇒ <code>undefined</code>
    * [.getOptions(task)](#module_grunt-jsonfile/options/jsonfile.getOptions) ⇒ <code>Object</code>
    * [.validateTemplate(path, template)](#module_grunt-jsonfile/options/jsonfile.validateTemplate) ⇒ <code>Object</code> \| <code>string</code> \| <code>undefined</code>
    * [.validateValues(path, values)](#module_grunt-jsonfile/options/jsonfile.validateValues) ⇒ <code>Object</code> \| <code>undefined</code>
    * [.getTargetConfig(task)](#module_grunt-jsonfile/options/jsonfile.getTargetConfig) ⇒ <code>Object</code>
    * [.getUnknownTargetKeys(data)](#module_grunt-jsonfile/options/jsonfile.getUnknownTargetKeys) ⇒ <code>Array.&lt;string&gt;</code>
    * [.getEOF(task)](#module_grunt-jsonfile/options/jsonfile.getEOF) ⇒ <code>string</code>
    * [.getTemplateReferenceFromOptions(grunt, task, templatename)](#module_grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions) ⇒ <code>\*</code>


<br><a name="module_grunt-jsonfile/options/jsonfile.createOptionError"></a>

### grunt-jsonfile/options/jsonfile.createOptionError(path, expected, value) ⇒ <code>TypeError</code>
> Creates the error for an invalid value of an option or a target property.
> 
>  The message reads
>  `Invalid value for option '<path>': expected <expected>, got <value>`:
>  the option is valid, its value is not (#150).

**Returns**: <code>TypeError</code> - The error; the caller throws it.  

| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | Name of the option, with dots for properties (`templates.name`). |
| expected | <code>string</code> | Description of the valid values. |
| value | <code>\*</code> | The invalid value. |


<br><a name="module_grunt-jsonfile/options/jsonfile.validateJSONValue"></a>

### grunt-jsonfile/options/jsonfile.validateJSONValue(path, value) ⇒ <code>undefined</code>
> Validates a value that is written to a JSON file, with all values nested
>  in it (#121).
> 
>  Valid are the values that JSON knows: strings, finite numbers, booleans,
>  `null`, plain objects and arrays. There are two additions:
> 
>    - A valid `Date` is the only exception; it is written as an ISO 8601
>      string.
>    - `undefined` is accepted, because it removes values from a template.
> 
>  Grunt copies the configuration before the task sees it. It turns e.g.
>  symbols and a `Map` into `{}`, and class instances into plain objects;
>  in a running task this function cannot recognize them.

**Throws**:

- <code>TypeError</code> If `value` or a nested value is not valid.


| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | Name of the option for the error message; the                             place of a nested value is added (`set.a[0].b`). |
| value | <code>\*</code> | The value to validate. |


<br><a name="module_grunt-jsonfile/options/jsonfile.getOptions"></a>

### grunt-jsonfile/options/jsonfile.getOptions(task) ⇒ <code>Object</code>
> Returns the validated options of the current `jsonfile` Grunt task
>  invocation.
> 
>  `task.options()` already merges the options of the task and of the
>  target. This function applies the defaults and validates the values:
> 
>    - `EOF`: `true` or `false`. Not set, `undefined` or `null`: `false`.
>    - `templates`: a plain object. Not set, `undefined` or `null`: a new
>      empty object. Each named template is a plain object or a non-empty
>      string (file path); `undefined` or `null` means that there is no
>      template with this name.
>    - Unknown keys have no effect; they are copied to the result.
> 
>  A new object is returned on every call. It is a shallow copy:
>  `templates` is the object of the task, not a clone. Neither the input
>  nor the defaults are changed.

**Returns**: <code>Object</code> - A new object containing the validated options.  
**Throws**:

- <code>TypeError</code> If `EOF`, `templates` or a named template has an
                        invalid value (#101), or if `task` is missing or
                        does not provide a callable `options()`.


| Param | Type | Description |
| --- | --- | --- |
| task | <code>grunt.task</code> | The Grunt task context providing `task.options()`. |


<br><a name="module_grunt-jsonfile/options/jsonfile.validateTemplate"></a>

### grunt-jsonfile/options/jsonfile.validateTemplate(path, template) ⇒ <code>Object</code> \| <code>string</code> \| <code>undefined</code>
> Validates a template: the property `template` of a target or an entry of
>  the option `templates`.

**Returns**: <code>Object</code> \| <code>string</code> \| <code>undefined</code> - The template; `undefined` if it is
                             `undefined` or `null` (not set).  
**Throws**:

- <code>TypeError</code> If `template` is neither `undefined`, `null`, a
                       non-empty string nor a plain object, or if the
                       object contains an unsupported value (see
                       [validateJSONValue](#module_grunt-jsonfile/options/jsonfile.validateJSONValue)).


| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | Name of the option for the error message. |
| template | <code>\*</code> | The value to validate. |


<br><a name="module_grunt-jsonfile/options/jsonfile.validateValues"></a>

### grunt-jsonfile/options/jsonfile.validateValues(path, values) ⇒ <code>Object</code> \| <code>undefined</code>
> Validates the values of one of the steps `set`, `merge` and `update`.
> 
>  `false` skips the step, so that a condition can switch it off:
>  `set: isRelease && { version: "1.0.0" }`.

**Returns**: <code>Object</code> \| <code>undefined</code> - The values; `undefined` if the step is skipped
                           (`undefined`, `null` or `false`).  
**Throws**:

- <code>TypeError</code> If `values` is neither `undefined`, `null`, `false`
                       nor a plain object, or if the object contains an
                       unsupported value (see
                       [validateJSONValue](#module_grunt-jsonfile/options/jsonfile.validateJSONValue)).


| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | Name of the property for the error message. |
| values | <code>\*</code> | The value to validate. |


<br><a name="module_grunt-jsonfile/options/jsonfile.getTargetConfig"></a>

### grunt-jsonfile/options/jsonfile.getTargetConfig(task) ⇒ <code>Object</code>
> Returns the validated configuration of the current target (`task.data`).
> 
>    - `template`: a plain object or a non-empty string (name of a template
>      or file path); `undefined` if it is not set or `null`.
>    - `set`, `merge`, `update`: a plain object; `undefined` if the step is
>      not set, `null` or `false`.
>    - `dest`: always an array of paths. Not set, `undefined` or `null`:
>      `<target>.json`.
>    - Unknown keys are ignored and not part of the result (see
>      [getUnknownTargetKeys](#module_grunt-jsonfile/options/jsonfile.getUnknownTargetKeys)).
> 
>  A new object is returned on every call; the input is not changed.
>  `template`, `set`, `merge` and `update` are the objects of the target,
>  not clones.

**Returns**: <code>Object</code> - A new object with the keys `template`, `set`, `merge`,
                        `update` and `dest`.  
**Throws**:

- <code>TypeError</code> If the target or one of these properties has an
                        invalid value (#101), or if `task` is missing.


| Param | Type | Description |
| --- | --- | --- |
| task | <code>grunt.task</code> | The Grunt task context providing `task.data` and `task.target`. |


<br><a name="module_grunt-jsonfile/options/jsonfile.getUnknownTargetKeys"></a>

### grunt-jsonfile/options/jsonfile.getUnknownTargetKeys(data) ⇒ <code>Array.&lt;string&gt;</code>
> Returns the names of the properties of a target that the task does not
>  know (#137).
> 
>  Known are `template`, `set`, `merge`, `update`, `dest` and `options`.
>  The file properties that Grunt reads (`files`, `src`, `expand`, ...) are
>  unknown: the task does not use them, so they have no effect.

**Returns**: <code>Array.&lt;string&gt;</code> - The unknown keys, in the order of the target;
                           an empty array if `data` is not a plain object
                           (see [getTargetConfig](#module_grunt-jsonfile/options/jsonfile.getTargetConfig)).  

| Param | Type | Description |
| --- | --- | --- |
| data | <code>\*</code> | The configuration of the target (`task.data`). |


<br><a name="module_grunt-jsonfile/options/jsonfile.getEOF"></a>

### grunt-jsonfile/options/jsonfile.getEOF(task) ⇒ <code>string</code>
> Resolves the effective end-of-file (EOF) sequence for the current
>  `jsonfile` task invocation.
> 
>  The returned value depends on the merged task options obtained via
>  [getOptions](#module_grunt-jsonfile/options/jsonfile.getOptions).
> 
>  Behavior:
> 
>    - If `options.EOF === true`, the platform-specific line terminator
>      (`os.EOL`) is returned.
>    - If `options.EOF === false` (default), an empty string is returned.
> 
>  This function does not mutate any state. It strictly derives the
>  EOF suffix from the effective task configuration.
> 
>  Error behavior:
> 
>    - Throws if `task` is `undefined` or `null`, does not expose a
>      callable `options()` function, or if an option has an invalid value
>      (propagated from `getOptions`).

**Returns**: <code>string</code> - The platform-specific end-of-line sequence (`os.EOL`)
                        if enabled; otherwise an empty string.  

| Param | Type | Description |
| --- | --- | --- |
| task | <code>grunt.task</code> | The Grunt task context providing `task.options()`. |


<br><a name="module_grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions"></a>

### grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions(grunt, task, templatename) ⇒ <code>\*</code>
> Resolves and returns a JSON template reference by its logical name
>  from the task configuration. A template reference must be cloned,
>  before being modified, to avoid mutating the original template.
> 
>  The template lookup is performed against the `templates` property
>  of the validated task options (see
>  [getOptions](#module_grunt-jsonfile/options/jsonfile.getOptions)).
> 
>  Resolution behavior:
> 
>    1. The given `templatename` is used as key in `options.templates`.
>       Only own properties count, not those of `Object.prototype`.
>    2. If no template with that name exists, or if `options.templates`
>       or the named template is not set, `undefined` or `null`,
>       `undefined` is returned. The caller then treats the name as a file
>       path (#102).
>    3. If the template is a string, it is interpreted as a file path and
>       loaded via `grunt.file.readJSON(...)`. The result is `null` if the
>       file contains `null` (#114). If the file does not exist, an error
>       names the target, the template and the file (#138).
>    4. If the template is a plain object, it is returned as-is.
> 
>  No deep cloning is performed. Objects stored in `options.templates`
>  are returned by reference.

**Returns**: <code>\*</code> - The resolved template: an object, the JSON content of the
               file, or `undefined` if there is no template with the given name.  
**Throws**:

- <code>TypeError</code> If an option has an invalid value (propagated from `getOptions`).
- <code>Error</code> If the file of the named template does not exist
                       (#138), or if `grunt.file.readJSON` fails (e.g.
                       invalid JSON content).


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The active Grunt runtime instance. |
| task | <code>grunt.task</code> | The Grunt task context providing `task.options()`. |
| templatename | <code>string</code> | The logical template key to resolve. |


<!-- markdownlint-disable-file -->
