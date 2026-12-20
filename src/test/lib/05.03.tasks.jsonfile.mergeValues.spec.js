/**
 *  © 2026, slashlib.org.
 */
const expect = require( "expect.js" );

describe( "05.03.tasks.jsonfile.mergeValues.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  // let   options;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; options = await constants.options; });

  const jsonfile = require( "../../lib/tasks/jsonfile" );

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'mergeValues' should exist", () => {
        expect( jsonfile.mergeValues ).not.to.be( undefined  );
        expect( jsonfile.mergeValues ).not.to.be( null       );
        expect( jsonfile.mergeValues ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'mergeValues' of module 'lib/tasks/jsonfile'", () => {
    it( "should be not callable without arguments", () => {
        expect(() => { jsonfile.mergeValues(); }).to.throwException();
    });
    it( "should not be callable without 'source' {undefined|null} argument", () => {
        const destination = { };
        expect(() => { jsonfile.mergeValues( destination, undefined ); }).to.throwException();
        expect(() => { jsonfile.mergeValues( destination, null      ); }).to.throwException();
    });
    it( "should add a value to an empty 'destination'", () => {
        const destination = { };
        const source      = { dummy: "value" };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( destination ).to.eql({ dummy: "value" });
    });
    it( "should be callable with 'destination' { 1 } and 'source' { 1 }", () => {
        const destination = { hurz: "to be deleted" };
        const source      = { hurz: false, dummy: "value" };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 1 } and 'source' { 2 }", () => {
        const destination = { hurz: "to be deleted" };
        const source      = { hurz: null, dummy: "value" };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 1 } and 'source' { 3 }", () => {
        const destination = { hurz: "to be deleted" };
        const source      = { hurz: undefined, dummy: "value" };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 2 } and 'source' { 3 }", () => {
        const destination = { hurz: 4 };
        const source      = { hurz: 9 };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 3 } and 'source' { 4.0 }", () => {
        const thurz       = [ 1, 2, 3 ];
        const churz       = [ 3, 4, 5 ];
        const destination = { hurz: [ ...thurz ]};
        const source      = { hurz: [ ...churz ]};
        const expected    = { hurz: Array.from(new Set([...thurz, ...churz]))};
        expect(() => { jsonfile.mergeValues( destination, source )}).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( expected )).to.be.ok();
    });
    it( "should be callable with 'destination' { 3 } and 'source' { 4.1 }", () => {
        const destination = { hurz: [ 1, 2, 3 ]};
        const source      = { hurz: "blubb"};
        expect(() => { jsonfile.mergeValues( destination, source )}).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 4 } and 'source' { 5 }", () => {
        const destination = { hurz: { }};
        const source      = { hurz: undefined };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( JSON.stringify( destination ) === JSON.stringify( source )).to.be.ok();
    });
    it( "should be callable with 'destination' { 5 } and 'source' { 6 }", () => {
        const destination = { hurz: { gnarf: "fun" }};
        const source      = { hurz: { test:  "out of fun" }};
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( destination ).to.eql({ hurz: { gnarf: "fun", test: "out of fun" }});
    });
    it( "should be callable with 'destination' { 6 } and 'source' { 7 }", () => {
        const destination = { hurz: () => { }};
        const source      = { hurz: "blubb"  };
        expect(() => { jsonfile.mergeValues( destination, source ); }).not.to.throwException();
        expect( destination ).to.eql({ hurz: "blubb" });
    });
  });

  describe( "Testing edge-cases on function 'mergeValues' of module 'lib/tasks/jsonfile'", () => {
    it( "should deep-merge nested plain objects without replacing existing keys", () => {
        const destination = { a: { b: 1 } };
        const source      = { a: { c: 2 } };

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: { b: 1, c: 2 }}) ).to.be.ok();
    });

    it( "should delete nested keys when source value is undefined", () => {
        const destination = { a: { b: 1, c: 2 }};
        const source      = { a: { b: undefined }};

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: { c: 2 }}) ).to.be.ok();
    });

    it( "should append only values not already present when merging arrays", () => {
        const destination = { a: [ 1, 2, 3 ] };
        const source      = { a: [ 3, 4, 5 ] };

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: [ 1, 2, 3, 4, 5 ]}) ).to.be.ok();
    });

    it( "should not duplicate values when identical arrays are merged", () => {
        const destination = { a: [ 1, 2, 3 ] };
        const source      = { a: [ 1, 2, 3 ] };

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: [ 1, 2, 3 ]}) ).to.be.ok();
    });

    it( "should keep duplicates of the destination array and their order (#110)", () => {
        const destination = { a: [ 1, 1, 2 ], b: [ 1, 1, 2 ], c: [ 2, 1, 2 ], d: [ null, null ]};
        const source      = { a: [ 3 ],       b: [ 1, 3 ],    c: [ ],         d: [ null, 3 ]};

        jsonfile.mergeValues( destination, source );

        expect( destination.a ).to.eql([ 1, 1, 2, 3 ]);
        expect( destination.b ).to.eql([ 1, 1, 2, 3 ]);
        expect( destination.c ).to.eql([ 2, 1, 2 ]);
        expect( destination.d ).to.eql([ null, null, 3 ]);
    });

    it( "should append a value only once if the source array repeats it (#110)", () => {
        const destination = { a: [ 1 ], b: [ ]};
        const source      = { a: [ 3, 3 ], b: [ NaN, NaN ]};

        jsonfile.mergeValues( destination, source );

        expect( destination.a ).to.eql([ 1, 3 ]);
        expect( destination.b.length ).to.be( 1 );
        expect( destination.b[0] ).to.be.a( "number" );
    });

    it( "should replace primitive with object", () => {
        const destination = { a: 1 };
        const source      = { a: { b: 2 }};

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: { b: 2 }}) ).to.be.ok();
    });

    it( "should replace object with primitive", () => {
        const destination = { a: { b: 1 }};
        const source      = { a: 5 };

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: 5 }) ).to.be.ok();
    });

    it( "should structured-clone assigned objects so source mutations do not affect destination", () => {
        const destination = {};
        const source      = { a: { b: 1 }};

        jsonfile.mergeValues( destination, source );
        source.a.b = 99;

        expect( destination.a.b === 1 ).to.be.ok();
    });

    it( "should ignore prototype properties of source objects, but must throw Exception", () => {
        const proto = { protoProp: 42 };
        const source = Object.create(proto);
        source.ownProp = 1;

        const destination = {};

        expect(() => { jsonfile.mergeValues( destination, source )}).to.throwException();
    });

    it( "should keep reference identity of destination object", () => {
        const destination = { a: 1 };
        const source      = { b: 2 };

        const result = jsonfile.mergeValues( destination, source );

        expect( result === destination ).to.be.ok();
    });

    it( "should allow empty source object without modifying destination", () => {
        const destination = { a: 1 };
        const source      = {};

        jsonfile.mergeValues( destination, source );

        expect( JSON.stringify( destination ) === JSON.stringify({ a: 1 })).to.be.ok();
    });

    it( "should append object values to array only if reference is not already present", () => {
        const shared = { id: 1 };

        const target    = { a: [ shared ] };
        const container = { a: [ shared ] };

        jsonfile.mergeValues( target, container );

        // reference already exists → must not be duplicated
        expect( target.a.length === 1 ).to.be.ok();
        expect( target.a[0] === shared ).to.be.ok();
    });

    it( "should append structurally equal objects if they are different references", () => {
        const target    = { a: [ { id: 1 } ] };
        const container = { a: [ { id: 1 } ] };

        jsonfile.mergeValues( target, container );

        // objects are structurally equal but different references → allowed
        expect( target.a.length === 2 ).to.be.ok();
        expect( target.a[0] !== target.a[1] ).to.be.ok();
    });

    it( "should clone the values that it appends to an array (#121)", () => {
        const appended    = { id: 1 };
        const destination = { a: [ 0 ]};
        const source      = { a: [ appended, appended ]};

        jsonfile.mergeValues( destination, source );
        appended.id = 99;

        // compared by reference before cloning: the repeated object is appended once
        expect( destination ).to.eql({ a: [ 0, { id: 1 }]});
    });

    [ () => {}, Symbol( "test" ), new URL( "https://example.org" )].forEach(( value ) => {
      it( `should throw if it cannot clone a value that it appends to an array: ${ typeof value } (#121)`, () => {
          const destination = { a: [ 0 ]};

          expect(() => { jsonfile.mergeValues( destination, { a: [ value ]})}).to.throwException(( error ) => {
            expect( error.name ).to.be( "DataCloneError" );
          });
          expect( destination ).to.eql({ a: [ 0 ]});
      });
    });

    it( "should throw if structuredClone encounters non-clonable value (e.g., function)", () => {
        const target    = {};
        const container = { a: () => {} };

        expect(() => { jsonfile.mergeValues( target, container )}).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });

    it( "should throw if structuredClone encounters symbol values", () => {
        const target    = {};
        const container = { a: Symbol( "test" ) };

        expect(() => { jsonfile.mergeValues( target, container )}).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });

    it( "should handle deeply nested merges with arrays and objects combined", () => {
        const target = {
            a: {
                b: [ 1, 2 ],
                c: { d: 1 }
            }
        };

        const container = {
            a: {
                b: [ 2, 3, 4 ],
                c: { e: 2 }
            }
        };

        jsonfile.mergeValues( target, container );

        expect(
            JSON.stringify( target ) === JSON.stringify({
                a: {
                    b: [ 1, 2, 3, 4 ],
                    c: { d: 1, e: 2 }
                }
            })
        ).to.be.ok();
    });

    it( "should delete nested object when source explicitly sets it to undefined", () => {
        const target = {
          a: {
            b: { c: 1 }
          }
        };

        const container = {
          a: { b: undefined }
        };

        jsonfile.mergeValues( target, container );

        expect( JSON.stringify( target ) === JSON.stringify({ a: {} })).to.be.ok();
    });      
  });
});
