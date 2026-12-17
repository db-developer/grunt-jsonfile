/**
 *  tasks/tasks.js: grunt tasks
 *
 *  Public interface: the Grunt entry point, loaded by
 *  `grunt.loadNpmTasks()`.
 *
 *  @module tasks
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const lib = require( "../lib" );

module.exports = function( grunt ) {
  lib.registerMultiTask( grunt );
};
