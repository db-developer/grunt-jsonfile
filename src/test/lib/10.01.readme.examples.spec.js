/**
 *  © 2026, slashlib.org.
 *
 *  Tests of the examples in README.md, section "usage" (#111). An example is
 *  written and tested here first; the README takes over only examples whose
 *  test passes (see docs/grunt.md, "Examples in the README").
 *
 *  Every example runs with nothing but the options it shows. A value that an
 *  example needs but does not show is added in its test, with a comment.
 */
const os     = require( "node:os"   );
const expect = require( "expect.js" );

describe( "10.01.readme.examples.spec.js", () => {
  const tasks = require( "../../lib/tasks" );

  // content of the file that the examples name as their template
  const TEMPLATE = { name: "from file", version: "0.0.0" };

  // hand-written stub of grunt.util.normalizelf: converts every line ending to os.EOL (#136)
  const util     = { normalizelf: ( text ) => text.replace( /\r\n|\n/g, os.EOL ) };

  // runs a target of the example; the stub of grunt.file returns the template
  // file and collects the files written, by path
  function run( jsonfile, target ) {
    const written = { };
    const grunt   = { util, file: {
      exists:   ( path ) => path === "config/template.json",
      readJSON: ( path ) => {
        expect( path ).to.be( "config/template.json" );
        return structuredClone( TEMPLATE );
      },
      write:    ( path, content ) => { written[ path ] = content; }
    }};
    tasks.runTask( grunt, { target, data: jsonfile[ target ], options: () => jsonfile.options ?? { }});
    return written;
  }

  // the text of a file that contains the value; every line ends with the line ending of the platform (#136)
  const json = ( value ) => JSON.stringify( value, null, 2 ).replace( /\n/g, os.EOL );

  describe( "Testing the examples of 'defining an EOF'", () => {
    it( "should append the end of line if 'EOF' is true", () => {
        const jsonfile = {
          options: {
            EOF: true
          }
        };
        // the example shows no target
        jsonfile.target1 = { dest: "file.json" };

        expect( run( jsonfile, "target1" )).to.eql({ "file.json": `{}${ os.EOL }` });
    });
    describe( "with a value from the environment", () => {
      const original = process.env.JSON_EOF;

      afterEach(() => {
        if ( original === undefined ) { delete process.env.JSON_EOF; }
        else                          { process.env.JSON_EOF = original; }
      });

      [
        [ undefined, os.EOL ],
        [ "true",    os.EOL ],
        [ "false",   ""     ]
      ].forEach(([ value, eof ]) => {
        it( `should convert it to a boolean if it is ${ value }`, () => {
            if ( value === undefined ) { delete process.env.JSON_EOF; }
            else                       { process.env.JSON_EOF = value; }

            const jsonfile = {
              options: {
                EOF: process.env.JSON_EOF !== "false"   // only "false" switches it off
              }
            };
            // the example shows no target
            jsonfile.target1 = { dest: "file.json" };

            expect( run( jsonfile, "target1" )).to.eql({ "file.json": `{}${ eof }` });
        });
      });
    });
  });

  describe( "Testing the examples of 'defining templates'", () => {
    it( "should find both named templates", () => {
        const jsonfile = {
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
          }
        };
        // the example shows no targets
        jsonfile.target1 = { template: "tmpl1", dest: "file1.json" };
        jsonfile.target2 = { template: "tmpl2", dest: "file2.json" };

        expect( run( jsonfile, "target1" )).to.eql({ "file1.json": json( TEMPLATE )});
        expect( run( jsonfile, "target2" )).to.eql({ "file2.json": json({
          pname1: 5, pname2: true, pname3: "value", aproperty: "this property may later be removed"
        })});
    });
  });

  describe( "Testing the examples of 'defining templates inside a target'", () => {
    it( "should use the file as template ('Template from file', #102)", () => {
        const BUILD = "...some path";

        const jsonfile = {
          target1: {
            template: "config/template.json",
            dest: `${BUILD}/file.json`
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "...some path/file.json": json( TEMPLATE )});
    });
    it( "should use the object as template ('Template from object')", () => {
        const BUILD = "...some path";

        const jsonfile = {
          target1: {
            template: {
              pname1: 5,
              pname2: true,
              pname3: "value",
              aproperty: "this property may later be removed"
            },
            dest: `${BUILD}/file.json`
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "...some path/file.json": json({
          pname1: 5, pname2: true, pname3: "value", aproperty: "this property may later be removed"
        })});
    });
  });

  describe( "Testing the examples of 'Grunt template strings' (#139)", () => {
    const constants = require( "./00.00.constants" );
    let env;

    // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
    before( async () => { env = await constants.env; });

    // the example names config/template.json and build/file.json; the test uses files
    // in src/test/tmp/ instead, and sets pkg.version, which the example takes from package.json
    const template = "src/test/tmp/template139.json";
    const dest     = "src/test/tmp/file139.json";

    // runs a target of the example with the real grunt: grunt.config.process expands
    // the template strings of the target as Grunt does for task.data
    function process( jsonfile, target ) {
      const previous = env.grunt.config.getRaw( "pkg" );
      try {
        env.grunt.config.set( "pkg", { version: "9.9.9" });
        env.grunt.file.write( template, JSON.stringify({ version: "<%= pkg.version %>" }));
        const data = env.grunt.config.process({ ...jsonfile[ target ], dest });
        tasks.runTask( env.grunt, { target, data, options: () => ({ }) });
        return env.grunt.file.readJSON( dest );
      }
      finally { env.grunt.config.set( "pkg", previous ); }
    }

    const jsonfile = {
      target1: {
        template: { version: "<%= pkg.version %>" },
        dest: "build/file.json"
      },
      target2: {
        template: "config/template.json",
        dest: "build/file.json",
        set: { version: "<%= pkg.version %>" }
      }
    };
    // the example names config/template.json
    jsonfile.target2.template = template;

    it( "should expand a template string in the Gruntfile.js", () => {
        expect( process( jsonfile, "target1" )).to.eql({ version: "9.9.9" });
    });
    it( "should expand a template string in 'set' and write it over the value of the template file", () => {
        expect( process( jsonfile, "target2" )).to.eql({ version: "9.9.9" });
    });
    it( "should write a template string in a template file unchanged", () => {
        const target3 = { ...jsonfile.target2, set: undefined };
        expect( process({ target3 }, "target3" )).to.eql({ version: "<%= pkg.version %>" });
    });
  });

  describe( "Testing the examples of 'referencing templates'", () => {
    it( "should write the named template to every path in 'dest'", () => {
        const BUILD = "...some path";

        const jsonfile = {
          options:{
            templates: {
              tmpl1: "config/template.json"
            }
          },

          target1: {
            template: "tmpl1",
            dest: [
              `${BUILD}/1/file.json`,
              `${BUILD}/2/file.json`,
              `${BUILD}/3/file.json`
            ]
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({
          "...some path/1/file.json": json( TEMPLATE ),
          "...some path/2/file.json": json( TEMPLATE ),
          "...some path/3/file.json": json( TEMPLATE )
        });
    });
  });

  describe( "Testing the examples of 'supported values' (#131)", () => {
    it( "should write a date as ISO 8601 string and a converted URL as string", () => {
        const homepage = new URL( "https://example.org/docs" );

        const jsonfile = {
          target1: {
            dest: "build/file.json",
            set: {
              released: new Date( "2026-12-20" ),   // result: "2026-12-20T00:00:00.000Z"
              homepage: homepage.href               // result: "https://example.org/docs"
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "build/file.json": json({
          released: "2026-12-20T00:00:00.000Z", homepage: "https://example.org/docs"
        })});
    });
  });

  describe( "Testing the examples of 'changing template values'", () => {
    [
      [ true,  "1.0.0" ],
      [ false, "0.0.0" ]
    ].forEach(([ isRelease, version ]) => {
      it( `should write version ${ version } if the condition 'isRelease' is ${ isRelease }`, () => {
          const jsonfile = {
            target1: {
              template: "config/template.json",
              dest:     "build/file.json",
              set:      isRelease && { version: "1.0.0" }
            }
          };

          expect( run( jsonfile, "target1" )).to.eql({ "build/file.json": json({ name: "from file", version })});
      });
    });
  });

  describe( "Testing the examples of 'setting template values'", () => {
    it( "should assign the values of 'set'", () => {
        const BUILD = "...some path";

        const jsonfile = {
          target1: {
            template: {
              pname1: 5,
              pname2: true,
              pname3: { key: "value" },
              aproperty: "this property will be replaced"
            },

            dest: `${BUILD}/file.json`,

            set: {
              pname1: "value replaced",
              pname2: undefined,
              pname3: { other: "instance" },
              aproperty: null
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "...some path/file.json": json({
          pname1: "value replaced", pname3: { other: "instance" }, aproperty: null
        })});
    });
  });

  describe( "Testing the examples of 'merging template values'", () => {
    it( "should merge nested values and remove a property", () => {
        const BUILD = "...some path";

        const jsonfile = {
          target1: {
            template: {
              pname1: 5,
              pname2: true,
              pname3: { key: "value" },
              aproperty: "this property may be removed"
            },

            dest: `${BUILD}/file.json`,

            merge: {
              pname3: { key: { test: "fun" }},
              aproperty: undefined
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "...some path/file.json": json({
          pname1: 5, pname2: true, pname3: { key: { test: "fun" }}
        })});
    });
    it( "should merge arrays by index (#134)", () => {
        const jsonfile = {
          target1: {
            template: {
              keywords: [ "grunt", "json" ],
              objects:  [{ id: 1, name: "a" }]
            },

            dest: "build/file.json",

            merge: {
              keywords: [ null, null, "build" ],  // result: [ "grunt", "json", "build" ]
              objects:  [{ name: "b" }]           // result: [{ id: 1, name: "b" }]
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "build/file.json": json({
          keywords: [ "grunt", "json", "build" ], objects: [{ id: 1, name: "b" }]
        })});
    });
  });

  describe( "Testing the examples of 'updating template values'", () => {
    it( "should change only what the template has (#134)", () => {
        const jsonfile = {
          target1: {
            template: {
              version:  "1.0.0",
              keywords: [ "grunt", "json", "old" ]
            },

            dest: "build/file.json",

            update: {
              version:  null,                        // keeps "1.0.0"
              keywords: [ null, "build", undefined ], // result: [ "grunt", "build", null ]
              private:  true                         // ignored, the template has no 'private'
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "build/file.json": json({
          version: "1.0.0", keywords: [ "grunt", "build", null ]
        })});
    });
    it( "should replace a value and ignore a property that the template does not have (#134)", () => {
        const BUILD = "...some path";

        const jsonfile = {
          target1: {
            template: {
              pname1: 5,
              pname2: true,
              pname3: { key: "value" },
              aproperty: "this property may be removed"
            },

            dest: `${BUILD}/file.json`,

            update: {
              pname1: "fun",
              xproperty: "ignored"
            }
          }
        };

        expect( run( jsonfile, "target1" )).to.eql({ "...some path/file.json": json({
          pname1: "fun", pname2: true, pname3: { key: "value" },
          aproperty: "this property may be removed"
        })});
    });
  });
});
