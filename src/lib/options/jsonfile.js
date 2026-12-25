/**
 *	lib/options/jsonfile.js: grunt-jsonfile/options
 *
 *  Internal implementation of the options handling logic for
 *  grunt-jsonfile.
 *
 *  ⚠ This module is NOT part of the public API surface.
 *  It may change at any time without semver guarantees.
 *
 *  @module grunt-jsonfile/options/jsonfile
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const os    = require( "node:os"   );
const util  = require( "node:util" );
const utils = require( "../utils"  );

/**
 * An empty string constant used for EOF when options.EOF is false.
 * @ignore
 */
const EMPTY = "";

/**
 *  Default options
 *  @ignore
 */
const OPTIONS = { EOF: false }

/**
 *  The properties of a target that the task knows: its own and `options`,
 *  which Grunt reads.
 *  @ignore
 */
const TARGETKEYS = [ "template", "set", "merge", "update", "dest", "options" ];

/**
 *  Creates the error for an invalid value of an option or a target property.
 *
 *  The message reads
 *  `Invalid value for option '<path>': expected <expected>, got <value>`:
 *  the option is valid, its value is not (#150).
 *
 *  @function module:grunt-jsonfile/options/jsonfile.createOptionError
 *  @param    {string} path     - Name of the option, with dots for properties (`templates.name`).
 *  @param    {string} expected - Description of the valid values.
 *  @param    {*}      value    - The invalid value.
 *  @returns  {TypeError} The error; the caller throws it.
 */
module.exports.createOptionError = function createOptionError( path, expected, value ) {
  return new TypeError( `Invalid value for option '${ path }': expected ${ expected }, got ${ util.inspect( value )}` );
}

/**
 *  Validates a value that is written to a JSON file, with all values nested
 *  in it (#121).
 *
 *  Valid are the values that JSON knows: strings, finite numbers, booleans,
 *  `null`, plain objects and arrays. There are two additions:
 *
 *    - A valid `Date` is the only exception; it is written as an ISO 8601
 *      string.
 *    - `undefined` is accepted, because it removes values from a template.
 *
 *  Grunt copies the configuration before the task sees it. It turns e.g.
 *  symbols and a `Map` into `{}`, and class instances into plain objects;
 *  in a running task this function cannot recognize them.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.validateJSONValue
 *  @param    {string} path  - Name of the option for the error message; the
 *                             place of a nested value is added (`set.a[0].b`).
 *  @param    {*}      value - The value to validate.
 *  @returns  {undefined}
 *  @throws   {TypeError} If `value` or a nested value is not valid.
 */
module.exports.validateJSONValue = function validateJSONValue( path, value ) {
  if ( Array.isArray( value )) {
       value.forEach(( item, index ) => module.exports.validateJSONValue( `${ path }[${ index }]`, item ));
  }
  else if ( utils.isPlainObject( value )) {
       Object.entries( value ).forEach(([ key, item ]) => module.exports.validateJSONValue( `${ path }.${ key }`, item ));
  }
  else if ( ! utils.isJSONPrimitive( value ) && ! utils.isValidDate( value ) && value !== undefined ) {
       throw module.exports.createOptionError( path, "a JSON value or a valid Date", value );
  }
}

/**
 *  Returns the validated options of the current `jsonfile` Grunt task
 *  invocation.
 *
 *  `task.options()` already merges the options of the task and of the
 *  target. This function applies the defaults and validates the values:
 *
 *    - `EOF`: `true` or `false`. Not set, `undefined` or `null`: `false`.
 *    - `templates`: a plain object. Not set, `undefined` or `null`: a new
 *      empty object. Each named template is a plain object or a non-empty
 *      string (file path); `undefined` or `null` means that there is no
 *      template with this name.
 *    - Unknown keys have no effect; they are copied to the result.
 *
 *  A new object is returned on every call. It is a shallow copy:
 *  `templates` is the object of the task, not a clone. Neither the input
 *  nor the defaults are changed.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.getOptions
 *  @param    {grunt.task} task - The Grunt task context providing `task.options()`.
 *  @returns  {Object}     A new object containing the validated options.
 *  @throws   {TypeError}  If `EOF`, `templates` or a named template has an
 *                         invalid value (#101), or if `task` is missing or
 *                         does not provide a callable `options()`.
 */
module.exports.getOptions = function getOptions( task ) {
  const options = Object.assign({ }, OPTIONS, task.options());

  options.EOF       = options.EOF       ?? OPTIONS.EOF;
  options.templates = options.templates ?? { };

  if ( typeof options.EOF !== "boolean" ) {
       throw module.exports.createOptionError( "EOF", "true, false, null or undefined", options.EOF );
  }
  if ( ! utils.isPlainObject( options.templates )) {
       throw module.exports.createOptionError( "templates", "null, undefined or a plain object", options.templates );
  }
  Object.entries( options.templates ).forEach(([ name, template ]) => {
    module.exports.validateTemplate( `templates.${ name }`, template );
  });

  return options;
}

/**
 *  Validates a template: the property `template` of a target or an entry of
 *  the option `templates`.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.validateTemplate
 *  @param    {string} path     - Name of the option for the error message.
 *  @param    {*}      template - The value to validate.
 *  @returns  {Object|string|undefined} The template; `undefined` if it is
 *                              `undefined` or `null` (not set).
 *  @throws   {TypeError} If `template` is neither `undefined`, `null`, a
 *                        non-empty string nor a plain object, or if the
 *                        object contains an unsupported value (see
 *                        {@link module:grunt-jsonfile/options/jsonfile.validateJSONValue}).
 */
module.exports.validateTemplate = function validateTemplate( path, template ) {
  if ( template === undefined || template === null ) { return undefined; }
  if ( ! utils.isNonEmptyString( template ) && ! utils.isPlainObject( template )) {
       throw module.exports.createOptionError( path, "null, undefined, a non-empty string or a plain object", template );
  }
  module.exports.validateJSONValue( path, template );
  return template;
}

/**
 *  Validates the values of one of the steps `set`, `merge` and `update`.
 *
 *  `false` skips the step, so that a condition can switch it off:
 *  `set: isRelease && { version: "1.0.0" }`.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.validateValues
 *  @param    {string} path   - Name of the property for the error message.
 *  @param    {*}      values - The value to validate.
 *  @returns  {Object|undefined} The values; `undefined` if the step is skipped
 *                            (`undefined`, `null` or `false`).
 *  @throws   {TypeError} If `values` is neither `undefined`, `null`, `false`
 *                        nor a plain object, or if the object contains an
 *                        unsupported value (see
 *                        {@link module:grunt-jsonfile/options/jsonfile.validateJSONValue}).
 */
module.exports.validateValues = function validateValues( path, values ) {
  if ( values === undefined || values === null || values === false ) { return undefined; }
  if ( ! utils.isPlainObject( values )) {
       throw module.exports.createOptionError( path, "false, null, undefined or a plain object", values );
  }
  module.exports.validateJSONValue( path, values );
  return values;
}

/**
 *  Returns the validated configuration of the current target (`task.data`).
 *
 *    - `template`: a plain object or a non-empty string (name of a template
 *      or file path); `undefined` if it is not set or `null`.
 *    - `set`, `merge`, `update`: a plain object; `undefined` if the step is
 *      not set, `null` or `false`.
 *    - `dest`: always an array of paths. Not set, `undefined` or `null`:
 *      `<target>.json`.
 *    - Unknown keys are ignored and not part of the result (see
 *      {@link module:grunt-jsonfile/options/jsonfile.getUnknownTargetKeys}).
 *
 *  A new object is returned on every call; the input is not changed.
 *  `template`, `set`, `merge` and `update` are the objects of the target,
 *  not clones.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.getTargetConfig
 *  @param    {grunt.task} task - The Grunt task context providing `task.data` and `task.target`.
 *  @returns  {Object}     A new object with the keys `template`, `set`, `merge`,
 *                         `update` and `dest`.
 *  @throws   {TypeError}  If the target or one of these properties has an
 *                         invalid value (#101), or if `task` is missing.
 */
module.exports.getTargetConfig = function getTargetConfig( task ) {
  const data = task.data ?? { };

  if ( ! utils.isPlainObject( data )) {
       throw module.exports.createOptionError( task.target, "a plain object", data );
  }

  const dest         = data.dest ?? `${ task.target }.json`;
  const destinations = Array.isArray( dest ) ? [ ...dest ] : [ dest ];

  if ( destinations.length === 0 || ! destinations.every( utils.isNonEmptyString )) {
       throw module.exports.createOptionError( "dest",
         "null, undefined, a non-empty string or a non-empty array of non-empty strings", dest );
  }

  return {
    template: module.exports.validateTemplate( "template", data.template ),
    set:      module.exports.validateValues(   "set",      data.set      ),
    merge:    module.exports.validateValues(   "merge",    data.merge    ),
    update:   module.exports.validateValues(   "update",   data.update   ),
    dest:     destinations
  };
}

/**
 *  Returns the names of the properties of a target that the task does not
 *  know (#137).
 *
 *  Known are `template`, `set`, `merge`, `update`, `dest` and `options`.
 *  The file properties that Grunt reads (`files`, `src`, `expand`, ...) are
 *  unknown: the task does not use them, so they have no effect.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.getUnknownTargetKeys
 *  @param    {*} data - The configuration of the target (`task.data`).
 *  @returns  {Array<string>} The unknown keys, in the order of the target;
 *                            an empty array if `data` is not a plain object
 *                            (see {@link module:grunt-jsonfile/options/jsonfile.getTargetConfig}).
 */
module.exports.getUnknownTargetKeys = function getUnknownTargetKeys( data ) {
  if ( ! utils.isPlainObject( data )) { return [ ]; }
  return Object.keys( data ).filter(( key ) => ! TARGETKEYS.includes( key ));
}
/**
 *  Resolves the effective end-of-file (EOF) sequence for the current
 *  `jsonfile` task invocation.
 *
 *  The returned value depends on the merged task options obtained via
 *  {@link module:grunt-jsonfile/options/jsonfile.getOptions}.
 *
 *  Behavior:
 *
 *    - If `options.EOF === true`, the platform-specific line terminator
 *      (`os.EOL`) is returned.
 *    - If `options.EOF === false` (default), an empty string is returned.
 *
 *  This function does not mutate any state. It strictly derives the
 *  EOF suffix from the effective task configuration.
 *
 *  Error behavior:
 *
 *    - Throws if `task` is `undefined` or `null`, does not expose a
 *      callable `options()` function, or if an option has an invalid value
 *      (propagated from `getOptions`).
 *
 *  @function module:grunt-jsonfile/options/jsonfile.getEOF
 *  @param    {grunt.task} task - The Grunt task context providing `task.options()`.
 *  @returns  {string}     The platform-specific end-of-line sequence (`os.EOL`)
 *                         if enabled; otherwise an empty string.
 */
module.exports.getEOF = function getEOF( task ) {
  const options = module.exports.getOptions( task );
  return options.EOF ? os.EOL : EMPTY;
}

/**
 *  Resolves and returns a JSON template reference by its logical name
 *  from the task configuration. A template reference must be cloned,
 *  before being modified, to avoid mutating the original template.
 *
 *  The template lookup is performed against the `templates` property
 *  of the validated task options (see
 *  {@link module:grunt-jsonfile/options/jsonfile.getOptions}).
 *
 *  Resolution behavior:
 *
 *    1. The given `templatename` is used as key in `options.templates`.
 *       Only own properties count, not those of `Object.prototype`.
 *    2. If no template with that name exists, or if `options.templates`
 *       or the named template is not set, `undefined` or `null`,
 *       `undefined` is returned. The caller then treats the name as a file
 *       path (#102).
 *    3. If the template is a string, it is interpreted as a file path and
 *       loaded via `grunt.file.readJSON(...)`. The result is `null` if the
 *       file contains `null` (#114). If the file does not exist, an error
 *       names the target, the template and the file (#138).
 *    4. If the template is a plain object, it is returned as-is.
 *
 *  No deep cloning is performed. Objects stored in `options.templates`
 *  are returned by reference.
 *
 *  @function module:grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions
 *  @param    {grunt}       grunt        - The active Grunt runtime instance.
 *  @param    {grunt.task}  task         - The Grunt task context providing `task.options()`.
 *  @param    {string}      templatename - The logical template key to resolve.
 *  @returns  {*} The resolved template: an object, the JSON content of the
 *                file, or `undefined` if there is no template with the given name.
 *  @throws   {TypeError} If an option has an invalid value (propagated from `getOptions`).
 *  @throws   {Error}     If the file of the named template does not exist
 *                        (#138), or if `grunt.file.readJSON` fails (e.g.
 *                        invalid JSON content).
 */
module.exports.getTemplateReferenceFromOptions = function getTemplateReferenceFromOptions( grunt, task, templatename ) {
  const { templates } = module.exports.getOptions( task );

  if ( ! Object.hasOwn( templates, templatename )) { return undefined; }

  const template = templates[ templatename ] ?? undefined;

  if ( ! utils.isString( template )) { return template; }
  if ( ! grunt.file.exists( template )) {
       throw new Error( `Target '${ task.target }': named template '${ templatename }' names a file that does not exist: '${ template }'` );
  }
  return grunt.file.readJSON( template );
}
