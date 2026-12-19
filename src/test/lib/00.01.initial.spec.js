/**
 *  © 2020, slashlib.org.
 *
 *  Initial tests - to be run in advance to any other test.
 *
 */ // use nodes default assertions
const assert = require( "assert" );
const constants = require( "./00.00.constants" );

describe( "00.01.initial.spec.js", () => {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { await constants.env; });

  describe( "Testing for prerequisites.", () => {
    it( "Check for availability of assertion library 'expect.js'", () => {
        assert.doesNotThrow(() => {
           require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
  });

  describe( "Testing the content of the package.", () => {
    const grunt  = require( "grunt" );
    const pkg    = require( "../../../package.json" );
    const copy   = require( "../../../.config/grunt/copy" );
    const config = copy( grunt, { BUILDDIR: "build", DOCSDIR: "docs", TASKSDIR: "src/tasks" });
    // material for contributors and coding agents
    const isInternal = ( entry ) => entry === "AGENTS.md" || entry === "docs" || entry.startsWith( "docs/" );

    /**
     *  Returns the paths, relative to build/, that copy:build writes.
     */
    function copiedPaths() {
      return config.build.files
        .flatMap(( entry ) => entry.expand
          ? grunt.file.expandMapping( entry.src, entry.dest, entry ).map(( file ) => file.dest )
          : grunt.file.expand( entry.src ).map(( file ) => `${ entry.dest }${ file }` ))
        .map(( file ) => file.replace( /^build\//, "" ));
    }

    it( "copy:build should copy the root documentation, the license and the task", () => {
        const copied = copiedPaths();
        [ "README.md", "CHANGELOG.md", "LICENSE", "tasks/tasks.js" ].forEach(( file ) => {
          assert.ok( copied.includes( file ), `Not copied into build/: ${ file }` );
        });
    });
    it( "copy:build should copy neither AGENTS.md nor docs/", () => {
        assert.deepStrictEqual( copiedPaths().filter( isInternal ), []);
    });
    it( "'files' in package.json should list neither AGENTS.md nor docs/", () => {
        assert.deepStrictEqual( pkg.files.filter( isInternal ), []);
    });
  });
});
