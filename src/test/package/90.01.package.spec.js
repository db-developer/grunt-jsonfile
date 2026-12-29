/**
 *  src/test/package/90.01.package.spec.js: grunt-jsonfile
 *
 *  Test of the packed plugin: 'grunt test_package' packs build/ into dist/
 *  and installs the tgz twice into an empty project below
 *  src/test/tmp/package/: with the current ("current") and with the lowest
 *  supported ("lowest") version of the peer dependency grunt. This test runs
 *  the plugin there through Grunt. It does not run with 'grunt test'.
 *
 *  Covers:
 *  - the installed plugin: tasks/tasks.js and lib/index.js
 *  - the peer dependency grunt: resolved inside the empty project, in the
 *    version of the stage
 *  - every example of the README, section "usage", as a target of the empty
 *    project (src/test/templates/package/Gruntfile.js), with the file it
 *    writes, and all of them with "grunt jsonfile"
 *  - an invalid value and a missing target, with their messages
 *
 *//*
 *  Issues:
 *  - #151 ci: test the packed plugin with the current and the lowest peer dependencies (test_package)
 *  - #244 test: compare the README examples with their tested copies
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs                         = require( "fs"            );
const os                         = require( "os"            );
const path                       = require( "path"          );
const { spawnSync }              = require( "child_process" );
const expect                     = require( "expect.js"     );
const { name, peerDependencies } = require( "../../../package.json" );

/**
 *  The directory of the empty projects, one per stage.
 *
 *  @type {string}
 */
const PACKAGEDIR  = path.resolve( __dirname, "../tmp/package" );

/**
 *  The files of the empty project: package.json, Gruntfile.js, run.js and
 *  the template files in config/.
 *
 *  @type {string}
 */
const TEMPLATEDIR = path.resolve( __dirname, "../templates/package" );

/**
 *  The content of config/template.json of the empty project.
 *
 *  @type {object}
 */
const TEMPLATE    = { name: "from file", version: "0.0.0" };

/**
 *  The version of package.json of the empty project, which its Gruntfile.js
 *  reads as 'pkg'.
 *
 *  @type {string}
 */
const PKGVERSION  = "1.0.0";

/**
 *  Reads the version of a package below a node_modules directory. The
 *  package.json is read as a file: not every package exports it.
 *
 *  @param  {string} modules the node_modules directory
 *  @param  {string} peer    the name of the package
 *  @returns {string} the version of the package
 */
function versionOf( modules, peer ) {
  return JSON.parse( fs.readFileSync( path.join( modules, peer, "package.json" ), "utf8" )).version;
}

/**
 *  The expected version of a peer dependency per stage, as the task
 *  configuration call_npm installs it.
 *
 *  @type {Object<string, function(string): string>}
 */
const STAGES = {
  current: ( peer ) => versionOf( path.resolve( __dirname, "../../../node_modules" ), peer ),
  lowest:  ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
};

/**
 *  Returns the text of a file that contains the value: every line ends with
 *  the line ending of the platform (#136).
 *
 *  @param  {*} value the value of the file
 *  @returns {string} the text that the task writes, without EOF
 */
function json( value ) {
  return JSON.stringify( value, null, 2 ).replace( /\n/g, os.EOL );
}

/**
 *  Runs a target of the task jsonfile, or all targets, in an empty project.
 *
 *  The environment variables JSON_EOF, IS_RELEASE and INVALID of the test run
 *  are not passed on; the caller sets them with 'vars'.
 *
 *  @param  {string} cwd    the directory of the empty project
 *  @param  {string} [target] the target of jsonfile; without it, all targets run
 *  @param  {Object<string, string>} [vars] environment variables for the run
 *  @returns {{status: number, output: string}} exit code and the output
 */
function runGrunt( cwd, target, vars = { }) {
  const env = { ...process.env };
  delete env.JSON_EOF;
  delete env.IS_RELEASE;
  delete env.INVALID;
  Object.assign( env, vars );
  const result = spawnSync( process.execPath, [ "run.js", target ? `jsonfile:${ target }` : "jsonfile" ],
                            { cwd, env, encoding: "utf8" });
  return { status: result.status, output: `${ result.stdout }${ result.stderr }` };
}

for ( const [ stage, expected ] of Object.entries( STAGES )) {
  describe( `90.01.package.spec.js - Testing the packed plugin with the ${ stage } versions (#151)`, function() {
    this.timeout( 60000 );

    const cwd    = path.join( PACKAGEDIR, stage );
    const plugin = path.join( cwd, "node_modules", name );

    before(() => { fs.cpSync( TEMPLATEDIR, cwd, { recursive: true }); });

    /**
     *  Runs a target that must succeed and returns the text of a file it
     *  wrote.
     *
     *  @param  {string} target the target of jsonfile
     *  @param  {string} file   the file below out/ of the empty project
     *  @param  {Object<string, string>} [vars] environment variables for the run
     *  @returns {string} the text of the file
     */
    function written( target, file, vars ) {
      const result = runGrunt( cwd, target, vars );
      expect( result.output ).to.contain( "Done" );
      expect( result.status ).to.be( 0 );
      return fs.readFileSync( path.join( cwd, "out", file ), "utf8" );
    }

    it( "Plugin should be installed with 'tasks/tasks.js' and 'lib/index.js' (#151)", () => {
      expect( fs.existsSync( path.join( plugin, "tasks", "tasks.js" ))).to.be( true );
      expect( fs.existsSync( path.join( plugin, "lib",   "index.js" ))).to.be( true );
    });

    for ( const peer of Object.keys( peerDependencies )) {
      it( `'${ peer }' should resolve inside the empty project, in version ${ expected( peer ) } (#151)`, () => {
        const file = require.resolve( peer, { paths: [ plugin ]});
        expect( file.startsWith( path.join( cwd, "node_modules", peer ) + path.sep )).to.be( true );
        expect( versionOf( path.join( cwd, "node_modules" ), peer )).to.be( expected( peer ));
      });
    }

    describe( "README, 'Running the task'", () => {
      it( "'grunt jsonfile' should run all targets (#244)", () => {
        const result = runGrunt( cwd );
        expect([ ...result.output.matchAll( /Running "jsonfile:(\w+)"/g )].map(([ , target ]) => target )).to.eql([
          "eof", "eofenv", "tmpl1", "tmpl2", "pkgobject", "pkgset", "pkgfile", "fromfile", "fromobject", "referencing",
          "values", "condition", "set", "merge", "mergearrays", "update", "updatearrays"
        ]);
        expect( result.output ).to.contain( "Done" );
        expect( result.status ).to.be( 0 );
      });
    });

    describe( "README, 'defining an EOF'", () => {
      it( "Target 'eof' should append the end of line (#151)", () => {
        expect( written( "eof", "eof.json" )).to.be( `{}${ os.EOL }` );
      });
      it( "Target 'eofenv' should append the end of line without JSON_EOF (#151)", () => {
        expect( written( "eofenv", "eofenv.json" )).to.be( `{}${ os.EOL }` );
      });
      it( "Target 'eofenv' should not append the end of line with JSON_EOF=false (#151)", () => {
        expect( written( "eofenv", "eofenv.json", { JSON_EOF: "false" })).to.be( "{}" );
      });
    });

    describe( "README, 'defining templates'", () => {
      it( "Target 'tmpl1' should write the named template from the file (#151)", () => {
        expect( written( "tmpl1", "tmpl1.json" )).to.be( json( TEMPLATE ));
      });
      it( "Target 'tmpl2' should write the named template from the object (#151)", () => {
        expect( written( "tmpl2", "tmpl2.json" )).to.be( json({
          pname1: 5, pname2: true, pname3: "value", aproperty: "this property may later be removed"
        }));
      });
    });

    describe( "README, 'Grunt template strings'", () => {
      it( "Target 'pkgobject' should expand a template string in the Gruntfile.js (#151)", () => {
        expect( written( "pkgobject", "pkgobject.json" )).to.be( json({ version: PKGVERSION }));
      });
      it( "Target 'pkgset' should write the expanded value of 'set' over the template file (#151)", () => {
        expect( written( "pkgset", "pkgset.json" )).to.be( json({ version: PKGVERSION }));
      });
      it( "Target 'pkgfile' should write a template string of a template file unchanged (#151)", () => {
        expect( written( "pkgfile", "pkgfile.json" )).to.be( json({ version: "<%= pkg.version %>" }));
      });
    });

    describe( "README, 'defining templates inside a target'", () => {
      it( "Target 'fromfile' should use the file as template (#151)", () => {
        expect( written( "fromfile", "fromfile.json" )).to.be( json( TEMPLATE ));
      });
      it( "Target 'fromobject' should use the object as template (#151)", () => {
        expect( written( "fromobject", "fromobject.json" )).to.be( json({
          pname1: 5, pname2: true, pname3: "value", aproperty: "this property may later be removed"
        }));
      });
    });

    describe( "README, 'referencing templates'", () => {
      it( "Target 'referencing' should write the named template to every path in 'dest' (#151)", () => {
        written( "referencing", path.join( "1", "file.json" ));
        for ( const dir of [ "1", "2", "3" ]) {
          expect( fs.readFileSync( path.join( cwd, "out", dir, "file.json" ), "utf8" )).to.be( json( TEMPLATE ));
        }
      });
    });

    describe( "README, 'supported values'", () => {
      it( "Target 'values' should write a date as ISO 8601 string and a converted URL as string (#151)", () => {
        expect( written( "values", "values.json" )).to.be( json({
          released: "2026-12-20T00:00:00.000Z", homepage: "https://example.org/docs"
        }));
      });
    });

    describe( "README, 'changing template values'", () => {
      it( "Target 'condition' should write version 1.0.0 with IS_RELEASE=true (#151)", () => {
        expect( written( "condition", "condition.json", { IS_RELEASE: "true" }))
          .to.be( json({ name: "from file", version: "1.0.0" }));
      });
      it( "Target 'condition' should write the template unchanged without IS_RELEASE (#151)", () => {
        expect( written( "condition", "condition.json" )).to.be( json( TEMPLATE ));
      });
    });

    describe( "README, 'setting', 'merging' and 'updating template values'", () => {
      it( "Target 'set' should assign the values of 'set' (#151)", () => {
        expect( written( "set", "set.json" )).to.be( json({
          pname1: "value replaced", pname3: { other: "instance" }, aproperty: null
        }));
      });
      it( "Target 'merge' should merge nested values and remove a property (#151)", () => {
        expect( written( "merge", "merge.json" )).to.be( json({
          pname1: 5, pname2: true, pname3: { key: { test: "fun" }}
        }));
      });
      it( "Target 'mergearrays' should merge arrays by index (#151)", () => {
        expect( written( "mergearrays", "mergearrays.json" )).to.be( json({
          keywords: [ "grunt", "json", "build" ], objects: [{ id: 1, name: "b" }]
        }));
      });
      it( "Target 'update' should replace a value and ignore a property that the template does not have (#151)", () => {
        expect( written( "update", "update.json" )).to.be( json({
          pname1: "fun", pname2: true, pname3: { key: "value" }, aproperty: "this property may be removed"
        }));
      });
      it( "Target 'updatearrays' should change only what the template has (#151)", () => {
        expect( written( "updatearrays", "updatearrays.json" )).to.be( json({
          version: "1.0.0", keywords: [ "grunt", "build", null ]
        }));
      });
    });

    // the targets that must fail check the message as well: a task can also
    // fail for a reason that nobody expected (#135)
    it( "Target 'invalid' (set: 1) should fail with the reason and write nothing (#151)", () => {
      const result = runGrunt( cwd, "invalid", { INVALID: "true" });
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Invalid value for option 'set': " +
                                          "expected false, null, undefined or a plain object, got 1" );
      expect( fs.existsSync( path.join( cwd, "out", "invalid.json" ))).to.be( false );
    });

    it( "Target 'missing' should fail with the message of Grunt (#151)", () => {
      const result = runGrunt( cwd, "missing" );
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Required config property \"jsonfile.missing\" missing" );
    });
  });
}
