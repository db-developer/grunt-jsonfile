/**
 *  © 2026, slashlib.org.
 *
 *  Tests of the build configuration: the task 'call_rollup' and the Rollup
 *  configuration file it loads (#65). The bundle is neither minified nor
 *  has a source map (#152).
 */
const fs      = require( "fs"        );
const path    = require( "path"      );
const expect  = require( "expect.js" );
const grunt   = require( "grunt"     );
const strings = require( "../../../.config/strings" );

describe( "00.11.config.rollup.spec.js", () => {
  const options = { BUILDDIR: "build", CONFDIR: ".config", LIBDIR: "src/lib", STRINGS: strings };
  let   config  = undefined;

  before(() => {
    config = require( "../../../.config/grunt/call_rollup" )( grunt, options );
  });

  describe( "Testing the configuration of the task 'call_rollup'", () => {
    it( "should name an existing Rollup configuration file", () => {
        expect( config.options.config ).to.be( ".config/rollup/rollup.config.cjs" );
        expect( fs.existsSync( config.options.config )).to.be( true );
    });
    it( "should take the input and the output file from LIBDIR and BUILDDIR", () => {
        expect( config.build.options.override ).to.eql({ input: "src/lib/index.js",
                                                         file:  "build/lib/index.js" });
    });
  });

  describe( "Testing the Rollup configuration file with Rollup's 'loadConfigFile'", () => {
    let loaded         = undefined;
    let loadConfigFile = undefined;

    before( async function () {
      // the first start loads Rollup from a cold file cache and may take
      // longer than mocha's default of 2 seconds
      this.timeout( 20000 );
      loadConfigFile = require( "rollup/loadConfigFile" ).loadConfigFile;
      loaded         = await loadConfigFile( path.resolve( config.options.config ),
                                             config.build.options.override );
    });

    it( "should load one bundle without warnings", () => {
        expect( loaded.options ).to.have.length( 1 );
        expect( loaded.warnings.count ).to.be( 0 );
    });
    it( "should reject if the configuration file does not exist", ( done ) => {
        loadConfigFile( path.resolve( ".config/rollup/missing.config.cjs" ), {})
          .then(( value ) => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be.an( Error );
                  expect( error.message ).to.contain( "missing.config.cjs" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should bundle src/lib/index.js and keep the Node.js modules external", () => {
        const bundle = loaded.options[ 0 ];
        expect( bundle.input    ).to.be( "src/lib/index.js" );
        expect( bundle.external ).to.eql([ "fs",      "os",      "path",      "util",
                                           "node:fs", "node:os", "node:path", "node:util" ]);
    });
    it( "should use the plugin commonjs only (#152)", () => {
        // loadConfigFile adds the plugin "stdin" of Rollup's command line itself
        const names = loaded.options[ 0 ].plugins.map(( plugin ) => plugin.name )
                                                 .filter(( name ) => name !== "stdin" );
        expect( names ).to.eql([ "commonjs" ]);
    });
    it( "should write build/lib/index.js as CommonJS without a source map (#152)", () => {
        const output = loaded.options[ 0 ].output;
        expect( output ).to.have.length( 1 );
        expect( output[ 0 ].file      ).to.be( "build/lib/index.js" );
        expect( output[ 0 ].format    ).to.be( "cjs"    );
        expect( output[ 0 ].sourcemap ).to.be( undefined );
    });
  });
});
