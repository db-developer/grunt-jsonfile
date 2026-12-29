/**
 *  Gruntfile of the empty project that the task "test_package" installs the
 *  packed plugin into (see src/test/package/90.01.package.spec.js).
 *
 *  Every target except 'invalid' is an example of the README, section
 *  "usage". The options of the task level are those of "defining templates"
 *  and "referencing templates"; the examples of "defining an EOF" set their
 *  options in the target, so that they do not change the other targets.
 *  The target 'invalid' exists only with INVALID=true, so that "grunt
 *  jsonfile" can run all examples (#244).
 *  The examples write to "out/" instead of "...some path" and "build/".
 */
"use strict";

const BUILD    = "out";
const homepage = new URL( "https://example.org/docs" );

// "changing template values": the condition comes from the environment
const isRelease = process.env.IS_RELEASE === "true";

module.exports = function( grunt ) {
  grunt.initConfig({
    pkg: grunt.file.readJSON( "package.json" ),

    jsonfile: {
      // "defining templates", "referencing templates"
      options:{
        templates: {
          tmpl1: "config/template.json",
          tmpl2: {
            pname1: 5,
            pname2: true,
            pname3: "value",
            aproperty: "this property may later be removed"
          }
        }
      },

      // "defining an EOF"
      eof: {
        options: {
          EOF: true
        },
        dest: `${BUILD}/eof.json`
      },
      eofenv: {
        options: {
          EOF: process.env.JSON_EOF !== "false"   // only "false" switches it off
        },
        dest: `${BUILD}/eofenv.json`
      },

      // "defining templates": both named templates
      tmpl1: {
        template: "tmpl1",
        dest: `${BUILD}/tmpl1.json`
      },
      tmpl2: {
        template: "tmpl2",
        dest: `${BUILD}/tmpl2.json`
      },

      // "Grunt template strings"; pkgfile writes the template file unchanged
      pkgobject: {
        template: { version: "<%= pkg.version %>" },
        dest: `${BUILD}/pkgobject.json`
      },
      pkgset: {
        template: "config/pkg.json",
        dest: `${BUILD}/pkgset.json`,
        set: { version: "<%= pkg.version %>" }
      },
      pkgfile: {
        template: "config/pkg.json",
        dest: `${BUILD}/pkgfile.json`
      },

      // "defining templates inside a target"
      fromfile: {
        template: "config/template.json",
        dest: `${BUILD}/fromfile.json`
      },
      fromobject: {
        template: {
          pname1: 5,
          pname2: true,
          pname3: "value",
          aproperty: "this property may later be removed"
        },
        dest: `${BUILD}/fromobject.json`
      },

      // "referencing templates"
      referencing: {
        template: "tmpl1",
        dest: [
          `${BUILD}/1/file.json`,
          `${BUILD}/2/file.json`,
          `${BUILD}/3/file.json`
        ]
      },

      // "supported values"
      values: {
        dest: `${BUILD}/values.json`,
        set: {
          released: new Date( "2026-12-20" ),   // result: "2026-12-20T00:00:00.000Z"
          homepage: homepage.href               // result: "https://example.org/docs"
        }
      },

      // "changing template values"
      condition: {
        template: "config/template.json",
        dest:     `${BUILD}/condition.json`,
        set:      isRelease && { version: "1.0.0" }
      },

      // "setting template values"
      set: {
        template: {
          pname1: 5,
          pname2: true,
          pname3: { key: "value" },
          aproperty: "this property will be replaced"
        },

        dest: `${BUILD}/set.json`,

        set: {
          pname1: "value replaced",
          pname2: undefined,
          pname3: { other: "instance" },
          aproperty: null
        }
      },

      // "merging template values"
      merge: {
        template: {
          pname1: 5,
          pname2: true,
          pname3: { key: "value" },
          aproperty: "this property may be removed"
        },

        dest: `${BUILD}/merge.json`,

        merge: {
          pname3: { key: { test: "fun" }},
          aproperty: undefined
        }
      },
      mergearrays: {
        template: {
          keywords: [ "grunt", "json" ],
          objects:  [{ id: 1, name: "a" }]
        },

        dest: `${BUILD}/mergearrays.json`,

        merge: {
          keywords: [ null, null, "build" ],  // result: [ "grunt", "json", "build" ]
          objects:  [{ name: "b" }]           // result: [{ id: 1, name: "b" }]
        }
      },

      // "updating template values"
      update: {
        template: {
          pname1: 5,
          pname2: true,
          pname3: { key: "value" },
          aproperty: "this property may be removed"
        },

        dest: `${BUILD}/update.json`,

        update: {
          pname1: "fun",
          xproperty: "ignored"
        }
      },
      updatearrays: {
        template: {
          version:  "1.0.0",
          keywords: [ "grunt", "json", "old" ]
        },

        dest: `${BUILD}/updatearrays.json`,

        update: {
          version:  null,                        // keeps "1.0.0"
          keywords: [ null, "build", undefined ], // result: [ "grunt", "build", null ]
          private:  true                         // ignored, the template has no 'private'
        }
      }
    }
  });
  // not an example: an invalid value
  if ( process.env.INVALID === "true" ) {
    grunt.config.set( "jsonfile.invalid", { dest: `${BUILD}/invalid.json`, set: 1 });
  }
  grunt.loadNpmTasks( "grunt-jsonfile" );
};
