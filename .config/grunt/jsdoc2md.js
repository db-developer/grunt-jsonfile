/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */

// Generates the API documentation (task "docs").
module.exports = function ( grunt, options ) {
  return {
    api: {
      src:      `${ options.LIBDIR }/**/*.js`,
      dest:     `${ options.APIDIR }/`,
      options: {
        index: {
          dest: `${ options.APIDIR }/../api.index.md`
        }
      }
    }
  };
};
