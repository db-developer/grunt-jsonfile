/**
 *	lib/utils.js: grunt-jsonfile
 *
 *  @module grunt-jsonfile/utils
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

/**
 *  Determines whether the given value is a plain object literal.
 *
 *  This function strictly detects plain object literals (e.g. `{ ... }`)
 *  and objects without a prototype (`Object.create(null)`, #101).
 *  It excludes arrays, dates, maps, sets, class instances, buffers,
 *  and all other non-plain object types.
 *
 *  @example
 *    isPlainObject({})                  // true
 *    isPlainObject(Object.create(null)) // true
 *    isPlainObject([])                  // false
 *    isPlainObject(new Date())          // false
 * 
 *  @function module:grunt-jsonfile/utils.isPlainObject
 *  @param    {*} value - The value to test.
 *  @returns  {boolean} Returns `true` if `value` is a non-null object whose
 *                      prototype is `Object.prototype` or `null`; otherwise `false`.
 */
module.exports.isPlainObject = function isPlainObject( value ) {
  if ( typeof value !== "object" || value === null ) {
       return false;
  }
  const prototype = Object.getPrototypeOf( value );
  return ( prototype === Object.prototype ) || ( prototype === null );
}

/**
 *  Determines whether a given value represents a JavaScript string.
 *
 *  This function returns `true` for:
 *    - String primitives (`typeof value === "string"`)
 *    - Boxed String objects created via `new String(...)`
 *
 *  The helper is intentionally tolerant in order to support both:
 *
 *    1. Validation of existing JSON data structures.
 *    2. Validation of values that are not yet serialized but are
 *       intended to be written into JSON output.
 *
 *  While boxed String objects are not valid JSON values themselves,
 *  they may occur in pre-serialization processing pipelines. This
 *  function therefore treats them as strings to ensure consistent
 *  handling before JSON conversion.
 *
 *  Note:
 *    - JSON itself only supports string primitives.
 *    - `new String("x")` is considered an object in JavaScript,
 *      but will serialize to a string when passed to `JSON.stringify`.
 *
 *  @function module:grunt-jsonfile/utils.isString
 *  @param    {*} value - The value to test.
 *  @returns  {boolean} Returns `true` if the value is a string primitive
 *                      or a boxed `String` instance; otherwise `false`.
 */
module.exports.isString = function isString( value ) {
  return ( typeof value === 'string' ) || ( value instanceof String );
}

/**
 *  Determines whether a given value is a non-empty string primitive.
 *
 *  Task options accept no other strings: an empty string and boxed `String`
 *  objects return `false`. For JSON values see `isString`.
 *
 *  @function module:grunt-jsonfile/utils.isNonEmptyString
 *  @param    {*} value - The value to test.
 *  @returns  {boolean} Returns `true` if the value is a string primitive
 *                      with at least one character; otherwise `false`.
 */
module.exports.isNonEmptyString = function isNonEmptyString( value ) {
  return ( typeof value === "string" ) && ( value.length > 0 );
}

/**
 *  Determines whether a given value is a primitive value that JSON knows.
 *
 *  @function module:grunt-jsonfile/utils.isJSONPrimitive
 *  @param    {*} value - The value to test.
 *  @returns  {boolean} Returns `true` if the value is `null`, a string
 *                      primitive, a boolean or a finite number; otherwise `false`.
 */
module.exports.isJSONPrimitive = function isJSONPrimitive( value ) {
  return ( value === null ) || ( typeof value === "string" ) || ( typeof value === "boolean" ) || Number.isFinite( value );
}

/**
 *  Determines whether a given value is a `Date` with a valid time.
 *
 *  @function module:grunt-jsonfile/utils.isValidDate
 *  @param    {*} value - The value to test.
 *  @returns  {boolean} Returns `true` if the value is a `Date` and not an
 *                      `Invalid Date`; otherwise `false`.
 */
module.exports.isValidDate = function isValidDate( value ) {
  return ( value instanceof Date ) && Number.isFinite( value.getTime());
}

/**
 *  Sets an own property of an object, or an element of an array.
 *
 *  The result is the same as with `target[ key ] = value`, except for the key
 *  `__proto__`: an assignment would change the prototype of `target`, here
 *  it becomes a property like any other (#255). `JSON.parse` does the same.
 *
 *  @function module:grunt-jsonfile/utils.setOwnValue
 *  @param    {Object|Array} target - The object or array that is changed.
 *  @param    {string}       key    - The key or index.
 *  @param    {*}            value  - The value; it is not copied.
 *  @returns  {undefined}
 *  @throws   {TypeError} If `target` is `null`, `undefined` or no object.
 */
module.exports.setOwnValue = function setOwnValue( target, key, value ) {
  Object.defineProperty( target, key, { value, writable: true, enumerable: true, configurable: true });
}
