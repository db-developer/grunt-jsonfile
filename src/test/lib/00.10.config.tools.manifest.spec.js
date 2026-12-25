/**
 *  © 2026, slashlib.org.
 */
const os     = require( "os"        );
const path   = require( "path"      );
const expect = require( "expect.js" );

describe( "00.10.config.tools.manifest.spec.js", () => {
  const manifest = require( "../../../.config/tools/manifest" );

  /**
   *  Returns a hand-written stub of the grunt file API.
   *  'readJSON' returns 'json'; 'write' records its calls; 'normalizelf'
   *  converts every line ending to os.EOL, as grunt does (#136).
   */
  function gruntStub( json ) {
    const calls = [];
    return {
      calls,
      util: { normalizelf: ( text ) => text.replace( /\r\n|\n/g, os.EOL ) },
      file: {
        readJSON: ( file          ) => { calls.push({ readJSON: file }); return json; },
        write:    ( file, content ) => { calls.push({ write: file, content }); }
      }
    };
  }

  describe( "Testing exports of module '.config/tools/manifest'", () => {
    it( "Function 'toManifest' should exist", () => {
        expect( manifest.toManifest    ).to.be.a( "function" );
    });
    it( "Function 'writeManifest' should exist", () => {
        expect( manifest.writeManifest ).to.be.a( "function" );
    });
  });

  describe( "Testing function 'toManifest'", () => {
    it( "should throw a TypeError if 'pkg' is undefined", () => {
        expect(() => manifest.toManifest( undefined )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should throw a TypeError if 'pkg' is null", () => {
        expect(() => manifest.toManifest( null )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should remove 'scripts' and 'devDependencies', but keep 'peerDependencies'", () => {
        const result = manifest.toManifest({
          name:             "pkg",
          scripts:          { test: "grunt test" },
          devDependencies:  { grunt: "^1.6.3" },
          peerDependencies: { grunt: ">=1" }
        });
        expect( result ).to.eql({ name: "pkg", peerDependencies: { grunt: ">=1" }});
    });
    it( "should keep every other field", () => {
        const pkg = {
          name:    "pkg",
          version: "1.2.3",
          engines: { node: ">=24" },
          main:    "tasks/tasks.js",
          files:   [ "docs", "tasks", "lib" ]
        };
        expect( manifest.toManifest( pkg )).to.eql( pkg );
    });
    it( "should not change 'pkg'", () => {
        const pkg  = { name: "pkg", scripts: { test: "grunt test" }, files: [ "lib" ]};
        const copy = structuredClone( pkg );
        const result = manifest.toManifest( pkg );
        expect( pkg ).to.eql( copy );
        result.files.push( "docs" );
        expect( pkg.files ).to.eql([ "lib" ]);
    });
    it( "should return the manifest of the root package.json", () => {
        const pkg    = require( "../../../package.json" );
        const result = manifest.toManifest( pkg );
        expect( result.name    ).to.be( pkg.name    );
        expect( result.version ).to.be( pkg.version );
        expect( result.engines ).to.eql({ node: ">=24" });
        expect( result.main    ).to.be( "tasks/tasks.js" );
        expect( result.files   ).to.contain( "AI.md" );
        expect( result.files   ).to.contain( "CHANGELOG.md" );
        expect( result ).not.to.have.property( "scripts"          );
        expect( result ).not.to.have.property( "devDependencies"  );
        // grunt is a peer dependency, open upwards (#74), from the first version that works on Node.js 24 (#135)
        expect( result.peerDependencies ).to.eql({ grunt: ">=1.3.0" });
        // npm ignores this field since npm 3 (#75)
        expect( result ).not.to.have.property( "engineStrict"     );
    });
  });

  describe( "Testing function 'writeManifest'", () => {
    const src  = "package.json";
    const dest = path.join( "build", "package.json" );

    [ undefined, null ].forEach(( value ) => {
      it( `should throw a TypeError if 'grunt' is ${ value }`, () => {
          expect(() => manifest.writeManifest( value, src, dest )).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
      it( `should throw a TypeError if 'src' is ${ value }`, () => {
          expect(() => manifest.writeManifest( gruntStub({}), value, dest )).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
      it( `should throw a TypeError if 'dest' is ${ value }`, () => {
          expect(() => manifest.writeManifest( gruntStub({}), src, value )).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
    });
    it( "should read 'src' and write the manifest to 'dest'", () => {
        const grunt = gruntStub({ name: "pkg", version: "1.2.3", scripts: { test: "grunt test" }});
        manifest.writeManifest( grunt, src, dest );
        expect( grunt.calls ).to.eql([
          { readJSON: src },
          { write: dest, content: `{${ os.EOL }  "name": "pkg",${ os.EOL }  "version": "1.2.3"${ os.EOL }}${ os.EOL }` }
        ]);
    });
  });
});
