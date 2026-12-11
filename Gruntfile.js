/**
 *  © 2019, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );
const manifest      = require( "./.config/tools/manifest" );

const env = {
  APIDIR:       path.join( `${ strings.DOCS }`, `${ strings.API }.md`  ),
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.join( `${ strings.SRC  }`, `${ strings.LIB }`     ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.join( `${ strings.SRC  }`, `${ strings.TASKS }`   ),
  TEMPLATEDIR:  path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run lint and all tests by default before packaging
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.DIST, strings.DEPLOY ]);

  // run lint and all tests by default before packaging
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.MANIFEST, strings.BUILDRO ]);

  // write build/package.json from the root package.json (see .config/tools/manifest.js)
  grunt.registerTask( strings.MANIFEST, "Write the manifest of the package into build/", () => {
    manifest.writeManifest( grunt, strings.PKGJSON, path.join( env.BUILDDIR, strings.PKGJSON ));
  });

  // run rollup (there can be targets for webpack and rollup, but for now just rollup)
  grunt.registerTask( strings.BUILDRO, [ strings.ROLLUP  ]);

  // run coverage (required by travis)
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                          strings.NYCMOCHA ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run deploy: copy current.tgz from dist to _packages_ current.tgz & latest.tgz
  grunt.registerTask( strings.DEPLOY,  [ `${ strings.COPY }:deploy` ]);

  // run dist: clean dist and pack build into dist (npm pack --pack-destination)
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT, strings.JSDOC2MD ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, strings.CLEAN,
                                         strings.MKDIR,       `${ strings.COPY }:test`,
                                         strings.NYCMOCHA ]);
};
