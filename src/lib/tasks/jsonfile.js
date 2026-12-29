/**
 *	lib/tasks/jsonfile.js: grunt-jsonfile/tasks
 *
 *  Internal implementation of the tasks handling logic for
 *  grunt-jsonfile.
 *
 *  ⚠ This module is NOT part of the public API surface.
 *  It may change at any time without semver guarantees.
 *
 *  @module grunt-jsonfile/tasks/jsonfile
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const util    = require( "node:util"  );
const options = require( "../options" );
const utils   = require( "../utils"   );

/**
 *  Resolve the effective JSON template for a grunt-jsonfile target.
 *
 *  Resolution strategy:
 *
 *  1. If no template is defined for the target, an empty object literal
 *     is returned.
 *
 *  2. If `targetconfig.template` is a plain object, a deep clone of that
 *     object is returned.
 *
 *  3. If `targetconfig.template` is a string:
 *     a) It is resolved against `options.templates`; a deep clone of the
 *        named template, or the content of its file, is returned.
 *     b) If no template with that name exists, or if `options.templates`
 *        is not set, the string is treated as a file path.
 *     c) If that file does not exist either, an error names the target,
 *        the template and the named templates (#138). A file that exists
 *        but cannot be read keeps the error of `grunt.file.readJSON`.
 *
 *  Returned objects are deep-cloned using `structuredClone` in order to
 *  guarantee target isolation and prevent cross-target side effects.
 *
 *  Note:
 *    - Node.js >= 24 is required, as set in package.json engines field.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.getTemplate
 *  @param   {grunt}      grunt
 *  @param   {grunt.task} task
 *  @param   {Object}     targetconfig - The validated configuration of the target (see
 *                                       {@link module:grunt-jsonfile/options/jsonfile.getTargetConfig}).
 *  @returns {*} A JSON object template, or the JSON content of the file.
 *  @throws  {Error} If the template is neither a named template nor an
 *                   existing file (#138), or if a file cannot be read.
 */
module.exports.getTemplate = function getTemplate( grunt, task, targetconfig ) {
  const reference = targetconfig?.template ?? { };

  if ( utils.isPlainObject( reference )) {
       return structuredClone( reference );
  }

  const resolved = options.getTemplateReferenceFromOptions( grunt, task, reference );

  if ( resolved !== undefined ) { return structuredClone( resolved ); }
  if ( ! grunt.file.exists( reference )) {
       const names = Object.entries( options.getOptions( task ).templates )
                           .filter(([ , template ]) => template !== undefined && template !== null )
                           .map(([ name ]) => name );
       const known = ( names.length > 0 ) ? `named templates: ${ names.join( ", " )}` : "no named templates";
       throw new Error( `Target '${ task.target }': template '${ reference }' is neither a named template nor a file (${ known })` );
  }
  return grunt.file.readJSON( reference );
};
/**
 *  Assigns all enumerable own properties from `source` to `destination`.
 *
 *  This function mutates the `destination` object in place and returns it.
 *  `set` overwrites without going deeper (#134):
 *
 *    - A value replaces the value of the key as a whole, also a plain
 *      object or an array. The value is copied with `structuredClone`, so
 *      `source` stays unmodified.
 *    - `null` is set as a value.
 *    - `undefined` removes the key from `destination`.
 *    - `__proto__` is a key like any other; no prototype is changed (#255).
 *
 *  Important considerations:
 *    - Only enumerable own properties of `source` are copied.
 *    - The prototype of `source` is ignored.
 *    - Non-clonable values (e.g., functions, DOM elements) will throw errors
 *      from `structuredClone`. This is expected, as the function assumes JSON-like
 *      structures typical for Grunt plugin configurations and JSON files.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.setValues
 *  @param    {Object} destination - The target object that will be mutated by receiving new key/value pairs.
 *  @param    {Object} source      - The object containing key/value pairs to set on `destination`.
 *  @returns  {Object} The mutated `destination` object.
 */
module.exports.setValues = function setValues( destination, source ) {
  if ( ! utils.isPlainObject( destination )) {
        throw new TypeError( "set values: Destination must be a plain object." );
  }
  if ( ! source ) {
       return destination; // No changes if source is not a plain object
  }
  else if ( ! utils.isPlainObject( source )) {
       throw new TypeError( "set values: Source must be a plain object." );
  }
  Object.entries( structuredClone( source )).forEach(([ key, value ]) => {
    if ( value === undefined ) { delete destination[ key ]; }
    else utils.setOwnValue( destination, key, value );
  });
  return destination;
}

/**
 *  Applies the keys of `source` to `destination`, in place; the rules of
 *  `merge` and `update` (#134). The keys of a plain object and the indexes
 *  of an array follow the same rules:
 *
 *    - A value replaces the value of the key. If both values are plain
 *      objects or both are arrays, the rules apply one level deeper.
 *      Otherwise the value is copied with `structuredClone`.
 *    - `null`: the value of `destination` stays.
 *    - `undefined`: the key is removed. In an array the following elements
 *      do not move up; the position becomes a hole.
 *    - A key that `source` does not have, also a hole of an array: the
 *      value of `destination` stays.
 *    - A key that only `source` has is added if `add` is true (`merge`),
 *      and ignored otherwise (`update`).
 *    - Only own keys of `destination` count. `__proto__` is a key like any
 *      other; no prototype is changed (#255).
 *
 *  @param   {Object|Array} destination - The object or array that is changed.
 *  @param   {Object|Array} source      - The object or array with the changes.
 *  @param   {boolean}      add         - Whether keys that only `source` has are added.
 *  @returns {Object|Array} `destination`.
 *  @ignore
 */
function applyValues( destination, source, add ) {
  Object.keys( source ).forEach(( key ) => {
    const value   = source[ key ];
    const exists  = Object.hasOwn( destination, key );
    const current = exists ? destination[ key ] : undefined; // never an inherited value, e.g. of "__proto__" (#255)

    if ( value === null || ( ! add && ! exists )) { return; }

    if ( value === undefined ) {
         delete destination[ key ];
    }
    else if (( utils.isPlainObject( current ) && utils.isPlainObject( value )) ||
             ( Array.isArray( current )       && Array.isArray( value ))) {
         applyValues( current, value, add );
    }
    else utils.setOwnValue( destination, key, structuredClone( value ));
  });
  return destination;
}

/**
 *  Merges the values of `source` into `destination`, in place, and
 *  returns `destination`.
 *
 *  The keys of a plain object and the indexes of an array follow the same
 *  rules (#134):
 *
 *    - A value replaces the value of the key. If both values are plain
 *      objects or both are arrays, the rules apply one level deeper.
 *      Otherwise the value replaces the value of `destination`.
 *    - `null` keeps the value of `destination`.
 *    - `undefined` removes the key. In an array the following elements do
 *      not move up; the position is written as `null`.
 *    - A key that `source` does not have, also a hole of an array, keeps
 *      the value of `destination`.
 *    - A key that only `source` has is added; an index beyond the end of
 *      an array as well.
 *
 *  Values are copied with `structuredClone`, so `source` stays unmodified;
 *  values that cannot be cloned throw a `DataCloneError`.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.mergeValues
 *  @param   {Object} destination - The target object that will receive merged values.
 *  @param   {Object} source      - The object containing values that will be merged
 *                                  into `destination`.
 *  @returns {Object} The mutated `destination` object.
 *  @throws  {TypeError} If `destination` or `source` is not a plain object.
 */
module.exports.mergeValues = function mergeValues( destination, source ) {
  if ( ! utils.isPlainObject( destination )) {
       throw new TypeError( "mergeValues: destination must be a plain object." );
  }
  if ( ! utils.isPlainObject( source )) {
       throw new TypeError( "mergeValues: source must be a plain object." );
  }
  return applyValues( destination, source, true );
}

/**
 *  Updates the values of `destination` with the values of `source`, in
 *  place, and returns `destination`.
 *
 *  `update` follows the rules of `mergeValues`, but changes only the keys
 *  that `destination` already has, at every level (#134, as up to
 *  version 1.2.1): a key that only `source` has is ignored, and so is an
 *  index beyond the end of an array or at a hole of it.
 *
 *  Values are copied with `structuredClone`, so `source` stays unmodified;
 *  values that cannot be cloned throw a `DataCloneError`.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.updateValues
 *  @param   {Object} destination - The target object that will receive updated values.
 *  @param   {Object} source      - The object containing values that will be applied
 *                                  to `destination`.
 *  @returns {Object} The mutated `destination` object.
 *  @throws  {TypeError} If `destination` or `source` is not a plain object.
 */
module.exports.updateValues = function updateValues( destination, source ) {
  if ( ! utils.isPlainObject( destination )) {
       throw new TypeError( "updateValues: destination must be a plain object." );
  }
  if ( ! utils.isPlainObject( source )) {
       throw new TypeError( "updateValues: source must be a plain object." );
  }
  return applyValues( destination, source, false );
}

/**
 *  Run the `jsonfile` task for the current target.
 *
 *  Steps:
 *
 *  1. Validate the configuration of the target (see `getTargetConfig`) and
 *     the task options (see `getOptions`), before any file is read or
 *     written. With `--verbose`, name the properties of the target that
 *     the task does not know (see `getUnknownTargetKeys`, #137).
 *  2. Resolve the JSON template of the target (see `getTemplate`). A file
 *     may contain any JSON value, but the steps `set`, `merge` and `update`
 *     need a plain object.
 *  3. Apply the values of the target in this order: `set` (see
 *     `setValues`), `merge` (see `mergeValues`), `update` (see
 *     `updateValues`).
 *  4. Write the result, indented with 2 spaces and followed by the EOF of
 *     the task options (see `getEOF`), to every path in `dest` (a single
 *     path or an array of paths; default: `<target>.json`). Every line
 *     break is the line ending of the platform (`grunt.util.normalizelf`,
 *     #136).
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.runTask
 *  @param   {grunt}      grunt - The Grunt runtime instance.
 *  @param   {grunt.task} task  - The current Grunt task instance.
 *  @returns {undefined}
 *  @throws  {TypeError} If an option or a property of the target has an
 *                       invalid value (#101), or if a step is set and the
 *                       template is not a plain object (#114).
 */
module.exports.runTask = function runTask( grunt, task ) {
  const targetconfig = options.getTargetConfig( task );
  const eof          = options.getEOF( task );
  const unknown      = options.getUnknownTargetKeys( task.data );

  if ( unknown.length > 0 ) {
       grunt.verbose.writeln( `Target '${ task.target }': unknown properties are ignored: ${ unknown.join( ", " )}` );
  }

  const jsontemplate = module.exports.getTemplate( grunt, task, targetconfig );
  const step         = [ "set", "merge", "update" ].find(( name ) => targetconfig[ name ]);

  if ( step && ! utils.isPlainObject( jsontemplate )) {
       throw new TypeError( `Target '${ task.target }': '${ step }' needs a plain object, ` +
         `but template '${ targetconfig.template }' contains ${ util.inspect( jsontemplate )}` );
  }

  if ( targetconfig.set    ) { module.exports.setValues(    jsontemplate, targetconfig.set    ); }
  if ( targetconfig.merge  ) { module.exports.mergeValues(  jsontemplate, targetconfig.merge  ); }
  if ( targetconfig.update ) { module.exports.updateValues( jsontemplate, targetconfig.update ); }

  targetconfig.dest.forEach(( destfile ) => {
    grunt.file.write( destfile, grunt.util.normalizelf( JSON.stringify( jsontemplate, null, 2 ) + eof ));
  });
}
