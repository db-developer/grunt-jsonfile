/**
 *  src/test/lib/00.00.constants.js: grunt-jsonfile
 *
 *  Test environment: runs the task jsonfile once with the Gruntfile of
 *  this repository and provides grunt and the task context (env), and the
 *  task options of that configuration (options).
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Lint the whole code base with separate ESLint config sections
 *  - #8 Adapt AGENTS.md to this plugin
 *  - #199 test: the test environment helper names the wrong configuration file and has an unreachable error path
 *
 *  © 2020 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const grunt = require( "grunt" );

const name    = "jsonfile";
const promise = new Promise(( resolve ) => {
  // note: this requires a "jsonfile.js" file in .config/grunt, with the target 'target1' (see Gruntfile.js)
  grunt.task.registerMultiTask( name, `Test '${ name }' stuff`, function() {
    const task = this;
    resolve({ name, grunt, task });
  });
});

// run registered task using current Gruntfile.js
// FUTURE: find a way to pass in some other config
grunt.tasks([ name ], undefined, () => {/* pass 'done' to avoid exit */});

// The error path is never reached in this plugin: the promise has no reject
// path, and if the task cannot run, Grunt ends the process itself (exit code 3,
// e.g. 'No "jsonfile" targets found.'). It stays to keep the structure of the
// test environment of the other grunt plugins (#199).
const errmsg = "custom error in 00.00.constants.js";
module.exports.env = promise.then((  obj  ) => { return obj },
                                  ( error ) => { grunt.fail.warn( errmsg )});

module.exports.options = {
  EOF:  true,
  templates: {
    one:  "package.json",
    two: {
      pname1:     5,
      pname2:     true,
      pname3:     "value",
      pname4:     "${ BUILD }",
      aproperty:  "a aproperty will be deleted"
    },
    three: {
      compilerOptions: {
        outDir                  : "xxx",
        target                  : "xxx",
        module                  : "xxx",
        moduleResolution        : "node",
        declaration             : true,
        inlineSourceMap         : true,
        inlineSources           : true,
        emitDecoratorMetadata   : true,
        experimentalDecorators  : true,
        importHelpers           : true,
        typeRoots               : [ "node_modules/@types", "lib/@types" ],
        lib                     : [ "dom", "es2018" ]
      },
      include : [ "../build/**/*.ts"   ],
      exclude : [ "../build/test/**/*" ]
    }
  }
};
