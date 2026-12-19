/**
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 */
// Rollup configuration of the build (task call_rollup, #65). The input and
// the output file are set by the task configuration (.config/grunt/call_rollup.js,
// option "override"), which takes them from the directories of the Gruntfile.
const terser    = require( "@rollup/plugin-terser"   );
const commonjs  = require( "@rollup/plugin-commonjs" );

module.exports  = {
  external: [
    "fs",      "os",      "path",      "util",     /* node packages */
    "node:fs", "node:os", "node:path", "node:util" /* node packages */
  ],
  plugins:  [ commonjs(), terser()],
  output: {
    format:     "cjs",
    sourcemap:  "inline"
  }
};
