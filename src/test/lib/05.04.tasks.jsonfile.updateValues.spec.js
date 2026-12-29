/**
 *  © 2026, db-developer.
 */
const expect    = require( "expect.js" );
require( "./00.00.constants" );

describe( "05.04.tasks.jsonfile.updateValues.spec.js", () => {
  const jsonfile = require( "../../lib/tasks/jsonfile" );

  // an array of the given length with values at the given indexes, all others are holes
  // (array literals with holes are refused by the linter)
  const sparse = ( length, values ) => Object.assign( new Array( length ), values );

  // length and own entries of an array: tells holes apart from undefined
  const shape  = ( array ) => ({ length: array.length, entries: Object.entries( array ) });

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'updateValues' should exist", () => {
        expect( jsonfile.updateValues ).not.to.be( undefined  );
        expect( jsonfile.updateValues ).not.to.be( null       );
        expect( jsonfile.updateValues ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'updateValues' of module 'lib/tasks/jsonfile'", () => {
    it( "should not be callable without arguments", () => {
        expect(() => { jsonfile.updateValues(); }).to.throwException();
    });
    it( "should not be callable with 'destination' { } and 'source' {undefined|null}", () => {
        const destination = { };
        expect(() => { jsonfile.updateValues( destination, undefined )}).to.throwException();
        expect(() => { jsonfile.updateValues( destination, null      )}).to.throwException();
    });
    it( "should throw TypeError if destination is not a plain object", () => {
        [ null, undefined, [ ], "string" ].forEach(( dest ) => {
          expect(() => jsonfile.updateValues( dest, { })).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "updateValues: destination must be a plain object." );
          });
        });
    });
    it( "should throw TypeError if source is not a plain object", () => {
        [ null, undefined, [ ], "string" ].forEach(( src ) => {
          expect(() => jsonfile.updateValues({ }, src )).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "updateValues: source must be a plain object." );
          });
        });
    });
    it( "should return the destination object", () => {
        const destination = { a: 1 };
        expect( jsonfile.updateValues( destination, { a: 2 })).to.be( destination );
    });
    it( "should handle empty source and leave destination unchanged", () => {
        const dest = { a: 1 };
        jsonfile.updateValues( dest, { });
        expect( dest ).to.eql({ a: 1 });
    });
  });

  // #134: a key of an object and an index of an array follow the same rules;
  // update changes only the keys that the template has, as up to version 1.2.1
  describe( "Testing the rules of 'updateValues' for the keys of an object (#134)", () => {
    it( "should replace the value of a key with a value", () => {
        expect( jsonfile.updateValues({ a: 5, b: "old" }, { a: 9, b: "new" })).to.eql({ a: 9, b: "new" });
        expect( jsonfile.updateValues({ hurz: "old" },    { hurz: false }   )).to.eql({ hurz: false });
    });
    it( "should keep the value of a key if the source sets null", () => {
        expect( jsonfile.updateValues({ a: 1, b: 2 }, { a: null })).to.eql({ a: 1, b: 2 });
    });
    it( "should remove a key if the source sets undefined", () => {
        const result = jsonfile.updateValues({ a: 1, b: 2 }, { b: undefined });
        expect( result ).to.eql({ a: 1 });
        expect( Object.hasOwn( result, "b" )).to.be( false );
    });
    it( "should keep the keys that the source does not have", () => {
        expect( jsonfile.updateValues({ a: 1, b: 2 }, { b: 3 })).to.eql({ a: 1, b: 3 });
    });
    it( "should ignore the keys that the template does not have", () => {
        expect( jsonfile.updateValues({ },     { dummy: "value" })).to.eql({ });
        expect( jsonfile.updateValues({ a: 1 }, { a: 5, c: 7, d: null, e: undefined })).to.eql({ a: 5 });
    });
    it( "should update a key whose value in the template is null", () => {
        expect( jsonfile.updateValues({ a: null }, { a: 1 })).to.eql({ a: 1 });
    });
    it( "should apply the rules to nested objects and ignore their new keys", () => {
        const dest = { nested: { x: 1, y: 2, z: 3 }};
        jsonfile.updateValues( dest, { nested: { x: null, y: 9, z: undefined, w: 5 }});
        expect( dest ).to.eql({ nested: { x: 1, y: 9 }});
    });
    it( "should apply the rules to an array in an object", () => {
        expect( jsonfile.updateValues({ o: { a: [ 1, 2 ]}}, { o: { a: [ null, 3, 4 ]}})).to.eql({ o: { a: [ 1, 3 ]}});
    });
    it( "should ignore a key that the template does not have, even if it contains an array", () => {
        expect( jsonfile.updateValues({ }, { a: [ undefined, 1 ]})).to.eql({ });
    });
    it( "should replace a value if the template and the source have different types", () => {
        expect( jsonfile.updateValues({ hurz: "test" },  { hurz: { blubb: "blubb" }})).to.eql({ hurz: { blubb: "blubb" }});
        expect( jsonfile.updateValues({ a: [ 1, 2 ]},    { a: { 1: 5 }}            )).to.eql({ a: { 1: 5 }});
        expect( jsonfile.updateValues({ a: { x: 1 }},    { a: [ 5 ]}               )).to.eql({ a: [ 5 ]});
        expect( jsonfile.updateValues({ a: { x: 1 }},    { a: 5 }                  )).to.eql({ a: 5 });
    });
    it( "should replace a string with a boxed String", () => {
        const destination = { hurz: "test" };
        const source      = { hurz: new String( "fun" ) };
        jsonfile.updateValues( destination, source );
        expect( destination.hurz ).to.be.a( String ); // 'eql' does not compare the types of objects
        expect( destination      ).to.eql( source );
    });
    it( "should replace a string with a Date", () => {
        const destination = { hurz: "test" };
        const source      = { hurz: new Date( 0 ) };
        jsonfile.updateValues( destination, source );
        expect( destination.hurz ).to.be.a( Date ); // 'eql' does not compare the types of objects
        expect( destination      ).to.eql( source );
    });
  });

  describe( "Testing the rules of 'updateValues' for the indexes of an array (#134)", () => {
    it( "should replace the elements by index", () => {
        expect( jsonfile.updateValues({ hurz: [ 1, 2, 3 ]}, { hurz: [ 3, 4, 5 ]})).to.eql({ hurz: [ 3, 4, 5 ]});
    });
    it( "should keep the elements that the source array does not reach", () => {
        expect( jsonfile.updateValues({ a: [ 1, 2, 3 ]}, { a: [ 5 ]})).to.eql({ a: [ 5, 2, 3 ]});
    });
    it( "should keep an element if the source sets null", () => {
        expect( jsonfile.updateValues({ a: [ 1, 2, 3 ]}, { a: [ 5, null, null ]})).to.eql({ a: [ 5, 2, 3 ]});
        expect( jsonfile.updateValues({ a: [ 1, 2, 3 ]}, { a: [ null, 9, null ]})).to.eql({ a: [ 1, 9, 3 ]});
    });
    it( "should keep an element at a hole of the source array", () => {
        expect( jsonfile.updateValues({ a: [ 1, 2, 3 ]}, { a: sparse( 2, { 1: 9 })})).to.eql({ a: [ 1, 9, 3 ]});
    });
    it( "should remove an element if the source sets undefined, without moving the following elements", () => {
        const result = jsonfile.updateValues({ a: [ 1, 2, 3 ]}, { a: [ 5, undefined, null ]});
        expect( shape( result.a )).to.eql( shape( sparse( 3, { 0: 5, 2: 3 })));
    });
    it( "should remove only the elements that the source addresses (example 10 of #134)", () => {
        const result = jsonfile.updateValues({ a: [ 1, undefined, 2 ]}, { a: [ 5 ]});
        expect( shape( result.a )).to.eql( shape([ 5, undefined, 2 ]));
    });
    it( "should ignore the elements beyond the end of the template array", () => {
        expect( jsonfile.updateValues({ a: [ 1 ]},       { a: [ null, 2 ]}         )).to.eql({ a: [ 1 ]});
        expect( jsonfile.updateValues({ arr: [ 1, 2, 3 ]}, { arr: [ 1, undefined, 4, 9 ]}).arr.length ).to.be( 3 );
    });
    it( "should not fill a hole of the template array", () => {
        const result = jsonfile.updateValues({ a: sparse( 3, { 0: 1, 2: 3 })}, { a: [ null, 2 ]});
        expect( shape( result.a )).to.eql( shape( sparse( 3, { 0: 1, 2: 3 })));
    });
    it( "should update objects at the same index", () => {
        expect( jsonfile.updateValues({ a: [ 1, 2, 3 ]},      { a: [ 5, { a: 1 }, null ]})).to.eql({ a: [ 5, { a: 1 }, 3 ]});
        expect( jsonfile.updateValues({ a: [ 1, { a: 1 }, 3 ]}, { a: [ 5, { a: 2 }, null ]})).to.eql({ a: [ 5, { a: 2 }, 3 ]});
        expect( jsonfile.updateValues({ a: [{ x: 1, y: 2 }]},  { a: [{ y: undefined, z: 3 }]})).to.eql({ a: [{ x: 1 }]});
    });
    it( "should apply the rules to nested arrays", () => {
        expect( jsonfile.updateValues({ a: [[ 1, 2 ]]}, { a: [[ null, 3, 4 ]]})).to.eql({ a: [[ 1, 3 ]]});
    });
  });

  describe( "Testing 'updateValues' with values that it copies", () => {
    it( "should clone source values to avoid reference sharing", () => {
        const nested = { x: 1 };
        const dest   = { a: 1, b: [ 0 ]};
        jsonfile.updateValues( dest, { a: nested, b: [ nested ]});
        expect( dest.a ).to.eql( nested );
        expect( dest.a ).not.to.be( nested );
        expect( dest.b[ 0 ]).not.to.be( nested );
    });
    it( "should throw if structuredClone fails due to uncloneable source", () => {
        expect(() => jsonfile.updateValues({ hurz: "test" }, { hurz: () => 3 })).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });
    it( "should not clone a value that it ignores", () => {
        expect( jsonfile.updateValues({ }, { a: () => 3 })).to.eql({ });
    });
  });

  // JSON.parse creates "__proto__" as an own key; an assignment would change the prototype instead
  describe( "Testing 'updateValues' with the key '__proto__' (#255)", () => {
    // a failing test must not leave its value to all following tests
    afterEach(() => { delete Object.prototype.changed; });

    [
      [ "ignore it if the template does not have it", '{"a":1}',               '{"__proto__":{"changed":1},"a":2}',       '{"a":2}'               ],
      [ "ignore it in a nested object",               '{"a":{}}',              '{"a":{"__proto__":{"changed":1}}}',       '{"a":{}}'              ],
      [ "update an existing one",                     '{"__proto__":{"b":1}}', '{"__proto__":{"b":2,"changed":1}}',       '{"__proto__":{"b":2}}' ],
      [ "replace its value",                          '{"__proto__":1}',       '{"__proto__":2}',                         '{"__proto__":2}'       ]
    ].forEach(([ title, template, source, expected ]) => {
      it( `should ${ title }`, () => {
          const destination = JSON.parse( template );
          jsonfile.updateValues( destination, JSON.parse( source ));
          expect( JSON.stringify( destination )).to.be( expected );
          expect( Object.getPrototypeOf( destination )).to.be( Object.prototype );
          expect( Object.hasOwn( Object.prototype, "changed" )).to.be( false );
      });
    });
  });
});
