/**
 *	lib/index.js: grunt-jsonfile
 *
 *  Entry module of the bundle, loaded by `tasks/tasks.js`.
 *  It is not part of the public interface.
 *
 *  @module grunt-jsonfile
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const constants = require( "./constants" );
const tasks     = require( "./tasks"     );

/**
 *  Error message used when the Grunt instance is missing.
 *  @constant {string} MSG_GRUNT_EXPECTED
 *  @default
 */
const MSG_GRUNT_EXPECTED = "createTaskFunction: missing parameter 'grunt'";

/**
 *  Creates the function Grunt calls when the `jsonfile` task runs.
 *
 *  The created function marks itself as asynchronous with `this.async()`
 *  and finishes the task only after `run` has settled, whether `run`
 *  returns a value, a Promise or throws: with `done()` if it succeeds,
 *  with `done( error )` if it fails. Grunt then reports the message of the
 *  error and, with `--stack`, its stack trace (#215). A value that is no
 *  Error is wrapped in one, because Grunt would take e.g.
 *  `done( undefined )` for a success.
 *
 *  @function module:grunt-jsonfile.createTaskFunction
 *  @param    {grunt}    grunt - The Grunt instance passed to `run`.
 *  @param    {Function} [run] - Runs the task; defaults to `tasks.runTask`.
 *  @returns  {Function} The task function; Grunt calls it with the task as `this`.
 *  @throws   {TypeError} If `grunt` is missing.
 */
module.exports.createTaskFunction = function createTaskFunction( grunt, run ) {
  if ( ! grunt ) { throw new TypeError( MSG_GRUNT_EXPECTED ); }
  return function taskFunction() {
    const task   = this;
    const done   = task.async();
    const runner = run ?? tasks.runTask;
    Promise.resolve().then(() => runner( grunt, task ))
                     .then((       ) => { done(); },
                           ( error ) => { done( error instanceof Error ? error : new Error( String( error ))); });
  };
}

/**
 *  Registers the `jsonfile` Grunt multi task.
 *
 *  Attaches a multitask to the provided Grunt instance using the
 *  configured task name and description from the constants module.
 *  The task function comes from `createTaskFunction`: it delegates to
 *  `tasks.runTask`; a failed run fails the task with its error.
 *
 *  @function module:grunt-jsonfile.registerMultiTask
 *  @param    {grunt} grunt - The Grunt instance used to register the multitask.
 *  @returns  {void}
 */
module.exports.registerMultiTask = function registerMultiTask( grunt ) {
  grunt.registerMultiTask( constants.TASKNAME, constants.TASKDESCRIPTION,
                           module.exports.createTaskFunction( grunt ));
}