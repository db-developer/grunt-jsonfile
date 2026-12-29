/**
 *  © 2019, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );
const manifest      = require( "./.config/tools/manifest" );

// posix.join: these paths become part of glob patterns (see docs/grunt.md, "System-neutral paths")
const env = {
  APIDIR:       path.posix.join( `${ strings.DOCS }`, `${ strings.API }.md`  ),
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.posix.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.LIB }`     ),
  PACKAGEDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SRCDIR:      `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.posix.join( `${ strings.SRC  }`, `${ strings.TASKS }`   ),
  TEMPLATEDIR:  path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config-files" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"        )( grunt );

  // run all: tests, API documentation, build and the test of the packed plugin
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.TESTPACKAGE ]);

  // run build: lint, then write the package into build/ (runs no tests)
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.MANIFEST, strings.BUILDRO ]);

  // write build/package.json from the root package.json (see .config/tools/manifest.js)
  grunt.registerTask( strings.MANIFEST, "Write the manifest of the package into build/", () => {
    manifest.writeManifest( grunt, strings.PKGJSON, path.join( env.BUILDDIR, strings.PKGJSON ));
  });

  // run rollup
  grunt.registerTask( strings.BUILDRO, [ strings.CALL_ROLLUP ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: clean dist and pack build into dist (npm pack --pack-destination)
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT, strings.JSDOC2MD ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, strings.CLEAN,
                                         strings.MKDIR,       `${ strings.COPY }:test`,
                                         `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run test_package: pack build/ into dist/, install the tgz into an empty
  // project twice (the current and the lowest supported versions of the peer
  // dependencies) and run the plugin there; run build first
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN    }:${ strings.PACKAGE }`,
                                             `${ strings.CALL_NPM }:${ strings.CURRENT }`,
                                             `${ strings.CALL_NPM }:${ strings.LOWEST  }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
