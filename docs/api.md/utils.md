
<br><a name="module_grunt-jsonfile/utils"></a>

## grunt-jsonfile/utils
> lib/utils.js: grunt-jsonfile


* [grunt-jsonfile/utils](#module_grunt-jsonfile/utils)
    * [.isPlainObject(value)](#module_grunt-jsonfile/utils.isPlainObject) ⇒ <code>boolean</code>
    * [.isString(value)](#module_grunt-jsonfile/utils.isString) ⇒ <code>boolean</code>
    * [.isNonEmptyString(value)](#module_grunt-jsonfile/utils.isNonEmptyString) ⇒ <code>boolean</code>
    * [.isJSONPrimitive(value)](#module_grunt-jsonfile/utils.isJSONPrimitive) ⇒ <code>boolean</code>
    * [.isValidDate(value)](#module_grunt-jsonfile/utils.isValidDate) ⇒ <code>boolean</code>
    * [.setOwnValue(target, key, value)](#module_grunt-jsonfile/utils.setOwnValue) ⇒ <code>undefined</code>


<br><a name="module_grunt-jsonfile/utils.isPlainObject"></a>

### grunt-jsonfile/utils.isPlainObject(value) ⇒ <code>boolean</code>
> Determines whether the given value is a plain object literal.
> 
>  This function strictly detects plain object literals (e.g. `{ ... }`)
>  and objects without a prototype (`Object.create(null)`, #101).
>  It excludes arrays, dates, maps, sets, class instances, buffers,
>  and all other non-plain object types.

**Returns**: <code>boolean</code> - Returns `true` if `value` is a non-null object whose
                     prototype is `Object.prototype` or `null`; otherwise `false`.  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test. |

**Example**  
```js
isPlainObject({})                  // true
   isPlainObject(Object.create(null)) // true
   isPlainObject([])                  // false
   isPlainObject(new Date())          // false

 
```

<br><a name="module_grunt-jsonfile/utils.isString"></a>

### grunt-jsonfile/utils.isString(value) ⇒ <code>boolean</code>
> Determines whether a given value represents a JavaScript string.
> 
>  This function returns `true` for:
>    - String primitives (`typeof value === "string"`)
>    - Boxed String objects created via `new String(...)`
> 
>  The helper is intentionally tolerant in order to support both:
> 
>    1. Validation of existing JSON data structures.
>    2. Validation of values that are not yet serialized but are
>       intended to be written into JSON output.
> 
>  While boxed String objects are not valid JSON values themselves,
>  they may occur in pre-serialization processing pipelines. This
>  function therefore treats them as strings to ensure consistent
>  handling before JSON conversion.
> 
>  Note:
>    - JSON itself only supports string primitives.
>    - `new String("x")` is considered an object in JavaScript,
>      but will serialize to a string when passed to `JSON.stringify`.

**Returns**: <code>boolean</code> - Returns `true` if the value is a string primitive
                     or a boxed `String` instance; otherwise `false`.  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test. |


<br><a name="module_grunt-jsonfile/utils.isNonEmptyString"></a>

### grunt-jsonfile/utils.isNonEmptyString(value) ⇒ <code>boolean</code>
> Determines whether a given value is a non-empty string primitive.
> 
>  Task options accept no other strings: an empty string and boxed `String`
>  objects return `false`. For JSON values see `isString`.

**Returns**: <code>boolean</code> - Returns `true` if the value is a string primitive
                     with at least one character; otherwise `false`.  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test. |


<br><a name="module_grunt-jsonfile/utils.isJSONPrimitive"></a>

### grunt-jsonfile/utils.isJSONPrimitive(value) ⇒ <code>boolean</code>
> Determines whether a given value is a primitive value that JSON knows.

**Returns**: <code>boolean</code> - Returns `true` if the value is `null`, a string
                     primitive, a boolean or a finite number; otherwise `false`.  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test. |


<br><a name="module_grunt-jsonfile/utils.isValidDate"></a>

### grunt-jsonfile/utils.isValidDate(value) ⇒ <code>boolean</code>
> Determines whether a given value is a `Date` with a valid time.

**Returns**: <code>boolean</code> - Returns `true` if the value is a `Date` and not an
                     `Invalid Date`; otherwise `false`.  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test. |


<br><a name="module_grunt-jsonfile/utils.setOwnValue"></a>

### grunt-jsonfile/utils.setOwnValue(target, key, value) ⇒ <code>undefined</code>
> Sets an own property of an object, or an element of an array.
> 
>  The result is the same as with `target[ key ] = value`, except for the key
>  `__proto__`: an assignment would change the prototype of `target`, here
>  it becomes a property like any other (#255). `JSON.parse` does the same.

**Throws**:

- <code>TypeError</code> If `target` is `null`, `undefined` or no object.


| Param | Type | Description |
| --- | --- | --- |
| target | <code>Object</code>, <code>Array</code> | The object or array that is changed. |
| key | <code>string</code> | The key or index. |
| value | <code>\*</code> | The value; it is not copied. |


<!-- markdownlint-disable-file -->
