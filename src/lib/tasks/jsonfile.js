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
 */
module.exports.getTemplate = function getTemplate( grunt, task, targetconfig ) {
  const reference = targetconfig?.template ?? { };

  if ( utils.isPlainObject( reference )) {
       return structuredClone( reference );
  }

  const resolved = options.getTemplateReferenceFromOptions( grunt, task, reference );
  return ( resolved === undefined ) ? grunt.file.readJSON( reference ) : structuredClone( resolved );
};
/**
 *  Assigns all enumerable own properties from `source` to `destination`.
 *
 *  This function mutates the `destination` object in place and returns it.
 *  It performs a deep copy of the `source` object via `structuredClone`, meaning that 
 *  nested objects or arrays are cloned, ensuring that the original `source` remains
 *  unmodified under all circumstances.
 *
 *  Use this function to apply a set of key/value pairs to an existing
 *  object. It is intended for cases where you want to merge configuration
 *  objects, patch existing data structures, or apply updates without
 *  creating side-effects between Grunt targets.
 *
 *  Important considerations:
 *    - Only enumerable own properties of `source` are copied.
 *    - The prototype of `source` is ignored.
 *    - Nested objects and arrays are deep-cloned; modifying them in `destination`
 *      will not affect `source`.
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
  else return Object.assign( destination, structuredClone( source ));
}

/**
 *  Deeply merges properties from `source` into `destination`.
 *
 *  This function mutates `destination` in place and returns it.
 *  It performs a recursive merge for plain objects and applies
 *  special handling for arrays and deletion semantics.
 *
 *  Merge rules:
 *
 *  1. If a property in `source` is `undefined`, the corresponding
 *     property is deleted from `destination`.
 *
 *  2. If both `destination[key]` and `source[key]` are plain objects,
 *     they are recursively merged.
 *
 *  3. If both values are arrays, the arrays are merged by appending
 *     values from `source` that are not already present in the
 *     `destination` array. Equality is determined using JavaScript's
 *     `SameValueZero` comparison semantics (the same behavior as
 *     `Array.prototype.includes`). As a result:
 *
 *        - The elements of the destination array stay unchanged and in
 *          their order, including duplicates.
 *        - Primitive values already present in the destination array
 *          are not inserted again.
 *        - A value that `source` repeats is appended only once.
 *        - Object values are considered identical only if they refer
 *          to the same object reference.
 *        - Structurally equal but different object instances are
 *          treated as distinct values and will be appended.
 *        - Appended values are cloned, after the comparison (#121).
 *
 *  4. In all other cases, the value from `source` replaces the value
 *     in `destination`. Replacement values are copied using
 *     `structuredClone` to prevent accidental mutation of the
 *     original source data.
 *
 *  This function is intended for merging JSON-like data structures
 *  used in the `grunt-jsonfile` task system.
 *
 *  Important considerations:
 *
 *  - Only enumerable own properties of `source` are processed.
 *  - `destination` must be a plain object.
 *  - `source` must be a plain object.
 *  - Nested objects are merged recursively.
 *  - Arrays are merged by appending missing values rather than by
 *    simple concatenation.
 *  - Replacement values and values appended to arrays are cloned using
 *    `structuredClone`.
 *
 *  The merge implementation is designed to behave predictably for
 *  JSON-compatible data structures and has explicit handling for
 *  common edge cases such as nested merges, deletion semantics,
 *  appending to arrays, and structured cloning constraints.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.mergeValues
 *  @param   {Object} destination - The target object that will receive merged values.
 *  @param   {Object} source      - The object containing values that will be merged
 *                                  into `destination`.
 *  @returns {Object} The mutated `destination` object.
 *  @throws  {TypeError} If `destination` or `source` is not a plain object.
 */
module.exports.mergeValues = function mergeValues( destination, source ) {
  if (!utils.isPlainObject(destination)) {
    throw new TypeError("mergeValues: destination must be a plain object.");
  }

  if (!utils.isPlainObject(source)) {
    throw new TypeError("mergeValues: source must be a plain object.");
  }

  Object.keys(source).forEach((key) => {

    const srcVal = source[key];
    const dstVal = destination[key];

    if ( srcVal === undefined ) {
         delete destination[key];
    }
    else if (utils.isPlainObject(dstVal) && utils.isPlainObject(srcVal)) {
         module.exports.mergeValues(dstVal, srcVal);
    }
    else if (Array.isArray(dstVal) && Array.isArray(srcVal)) {
         // compare by reference first: clones never equal their originals
         const missing = new Set(srcVal).difference(new Set(dstVal));
         destination[key] = [...dstVal, ...structuredClone([...missing])];
    }
    else destination[key] = structuredClone(srcVal);
  });

  return destination;
}

/**
 *  Updates properties in `destination` using values from `source`.
 *
 *  This function mutates `destination` in place and returns it.
 *  It is intended for applying updates to JSON-like data structures
 *  used in the `grunt-jsonfile` task system.
 *
 *  Unlike `mergeValues`, this function does **not concatenate arrays**
 *  and does not attempt structural merges beyond plain objects.
 *  Values from `source` replace values in `destination`, except when
 *  both values are plain objects, in which case the update is applied
 *  recursively.
 *
 *  Update rules:
 *
 *  1. If a property in `source` is `undefined`, the corresponding
 *     property is deleted from `destination`.
 *
 *  2. If both `destination[key]` and `source[key]` are plain objects,
 *     the objects are updated recursively.
 *
 *  3. If both `destination[key]` and `source[key]` are arrays,
 *     the update is applied element-wise:
 *       - `undefined` in `source` deletes the corresponding element
 *         in `destination`.
 *       - Existing elements are replaced by the corresponding `source`
 *         element.
 *       - New elements are appended if the index does not exist in
 *         `destination`.
 *
 *  4. In all other cases, the value from `source` replaces the value
 *     in `destination`.
 *
 *  To avoid reference sharing between different task executions,
 *  assigned values are copied using `structuredClone`. This ensures
 *  that `source` remains unmodified and that no references from
 *  `source` are reused in `destination`.
 *
 *  If `structuredClone` encounters values that cannot be cloned
 *  (e.g. functions, certain host objects, or unsupported structures),
 *  the underlying cloning operation will throw an exception.
 *
 *  Important considerations:
 *
 *  - Only enumerable own properties of `source` are processed.
 *  - `destination` must be a plain object.
 *  - `source` must be a plain object.
 *  - Nested plain objects are updated recursively.
 *  - Arrays are updated element-wise according to the rules above.
 *  - `destination` is mutated and returned.
 *
 *  @function module:grunt-jsonfile/tasks/jsonfile.updateValues
 *  @param   {Object} destination - The target object that will receive updated values.
 *  @param   {Object} source      - The object containing values that will be applied
 *                                  to `destination`.
 *  @returns {Object} The mutated `destination` object.
 *  @throws  {TypeError} If `destination` or `source` is not a plain object.
 */
module.exports.updateValues = function updateValues( destination, source ) {
  if (!utils.isPlainObject(destination)) {
    throw new TypeError("updateValues: destination must be a plain object.");
  }

  if (!utils.isPlainObject(source)) {
    throw new TypeError("updateValues: source must be a plain object.");
  }

  Object.keys(source).forEach((key) => {
    const srcVal = source[key];
    const dstVal = destination[key];

    if (srcVal === undefined) {
      // Delete key if value is explicitly undefined
      delete destination[key];
    } 
    else if (utils.isPlainObject(dstVal) && utils.isPlainObject(srcVal)) {
      // Recursive update for nested objects
      module.exports.updateValues(dstVal, srcVal);
    } 
    else if (Array.isArray(dstVal) && Array.isArray(srcVal)) {
      // Index-based array update
      const updatedArray = dstVal.slice(); // copy destination
      srcVal.forEach((item, index) => {
        if (item === undefined) {
          // delete the element at index (skip it)
          updatedArray[index] = undefined;
        } else {
          // replace or append
          updatedArray[index] = structuredClone(item);
        }
      });
      // Remove all undefined entries (deleted elements)
      destination[key] = updatedArray.filter((el) => el !== undefined);
    } 
    else {
      // Replace primitive / function / other
      destination[key] = structuredClone(srcVal);
    }
  });

  return destination;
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
