/**
 *  © 2026, db-developer.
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

  // an array of the given length with values at the given indexes, all others are holes
  // (array literals with holes are refused by the linter)
  const sparse = ( length, values ) => Object.assign( new Array( length ), values );

  // length and own entries of an array: tells holes apart from undefined
  const shape  = ( array ) => ({ length: array.length, entries: Object.entries( array ) });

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
    it( "should throw a TypeError if destination or source is not a plain object", () => {
        [ null, undefined, [ ], "string" ].forEach(( value ) => {
          expect(() => jsonfile.mergeValues( value, { })).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "mergeValues: destination must be a plain object." );
          });
          expect(() => jsonfile.mergeValues({ }, value )).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "mergeValues: source must be a plain object." );
          });
        });
    });
    it( "should ignore prototype properties of source objects, but must throw Exception", () => {
        const source = Object.create({ protoProp: 42 });
        source.ownProp = 1;
        expect(() => { jsonfile.mergeValues({ }, source )}).to.throwException();
    });
    it( "should return the destination object", () => {
        const destination = { a: 1 };
        expect( jsonfile.mergeValues( destination, { b: 2 })).to.be( destination );
    });
    it( "should leave the destination unchanged for an empty source", () => {
        const destination = { a: 1 };
        jsonfile.mergeValues( destination, { });
        expect( destination ).to.eql({ a: 1 });
    });
  });

  // #134: a key of an object and an index of an array follow the same rules
  describe( "Testing the rules of 'mergeValues' for the keys of an object (#134)", () => {
    it( "should replace the value of a key with a value", () => {
        expect( jsonfile.mergeValues({ a: 1, b: 2 }, { a: 5 })).to.eql({ a: 5, b: 2 });
    });
    it( "should replace a value with false", () => {
        expect( jsonfile.mergeValues({ a: "old" }, { a: false })).to.eql({ a: false });
    });
    it( "should keep the value of a key if the source sets null", () => {
        expect( jsonfile.mergeValues({ a: 1, b: 2 }, { a: null })).to.eql({ a: 1, b: 2 });
    });
    it( "should remove a key if the source sets undefined", () => {
        const result = jsonfile.mergeValues({ a: 1, b: 2 }, { a: undefined });
        expect( result ).to.eql({ b: 2 });
        expect( Object.hasOwn( result, "a" )).to.be( false );
    });
    it( "should keep the keys that the source does not have", () => {
        expect( jsonfile.mergeValues({ a: 1, b: 2 }, { b: 3 })).to.eql({ a: 1, b: 3 });
    });
    it( "should add the keys that only the source has", () => {
        expect( jsonfile.mergeValues({ a: 1 }, { a: 5, c: 7 })).to.eql({ a: 5, c: 7 });
    });
    it( "should add nothing for a key that only the source has if it is null or undefined", () => {
        expect( jsonfile.mergeValues({ a: 1 }, { b: null, c: undefined })).to.eql({ a: 1 });
    });
    it( "should apply the rules to nested objects", () => {
        const destination = { o: { a: 1, b: 2, c: 3 }};
        jsonfile.mergeValues( destination, { o: { a: 5, b: null, c: undefined, d: 4 }});
        expect( destination ).to.eql({ o: { a: 5, b: 2, d: 4 }});
    });
    it( "should apply the rules to an array in an object", () => {
        expect( jsonfile.mergeValues({ o: { a: [ 1, 2 ]}}, { o: { a: [ null, 3 ]}})).to.eql({ o: { a: [ 1, 3 ]}});
    });
    it( "should replace a value if the template and the source have different types", () => {
        expect( jsonfile.mergeValues({ a: 1 },          { a: { x: 1 }}      )).to.eql({ a: { x: 1 }});
        expect( jsonfile.mergeValues({ a: { b: 1 }},    { a: 5 }            )).to.eql({ a: 5 });
        expect( jsonfile.mergeValues({ a: [ 1, 2 ]},    { a: { 1: 5, x: 3 }})).to.eql({ a: { 1: 5, x: 3 }});
        expect( jsonfile.mergeValues({ a: { x: 1 }},    { a: [ 5 ]}         )).to.eql({ a: [ 5 ]});
        expect( jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: "blubb" }      )).to.eql({ a: "blubb" });
        expect( jsonfile.mergeValues({ a: () => { }},   { a: "blubb" }      )).to.eql({ a: "blubb" });
    });
    it( "should accept objects without a prototype as destination and source", () => {
        const destination = Object.assign( Object.create( null ), { a: 1 });
        const source      = Object.assign( Object.create( null ), { a: null, b: 2 });
        jsonfile.mergeValues( destination, source );
        expect({ ...destination }).to.eql({ a: 1, b: 2 });
    });
  });

  describe( "Testing the rules of 'mergeValues' for the indexes of an array (#134)", () => {
    it( "should replace the elements by index", () => {
        expect( jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: [ 3, 4, 5 ]})).to.eql({ a: [ 3, 4, 5 ]});
        expect( jsonfile.mergeValues({ a: [ 1, 1, 2 ]}, { a: [ 2, 3, 3 ]})).to.eql({ a: [ 2, 3, 3 ]});
    });
    it( "should keep the elements that the source array does not reach", () => {
        expect( jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: [ 5 ]})).to.eql({ a: [ 5, 2, 3 ]});
    });
    it( "should keep an element if the source sets null", () => {
        expect( jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: [ null, 9, null ]})).to.eql({ a: [ 1, 9, 3 ]});
    });
    it( "should keep an element at a hole of the source array", () => {
        expect( jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: sparse( 2, { 1: 9 })})).to.eql({ a: [ 1, 9, 3 ]});
    });
    it( "should remove an element if the source sets undefined, without moving the following elements", () => {
        const result = jsonfile.mergeValues({ a: [ 1, 2, 3 ]}, { a: [ 5, undefined, null ]});
        expect( shape( result.a )).to.eql( shape( sparse( 3, { 0: 5, 2: 3 })));
    });
    it( "should add the elements beyond the end of the template array", () => {
        expect( jsonfile.mergeValues({ a: [ 1 ]}, { a: [ null, 2 ]})).to.eql({ a: [ 1, 2 ]});
        expect( jsonfile.mergeValues({ a: [ ]},   { a: [ 2, 3 ]  })).to.eql({ a: [ 2, 3 ]});
    });
    it( "should leave a hole for the null of an added position, if a later position is added", () => {
        const result = jsonfile.mergeValues({ a: [ 1 ]}, { a: [ null, null, 3 ]});
        expect( shape( result.a )).to.eql( shape( sparse( 3, { 0: 1, 2: 3 })));
    });
    it( "should add an array that the template does not have as it is", () => {
        const result = jsonfile.mergeValues({ }, { a: [ undefined, 2 ]});
        expect( shape( result.a )).to.eql( shape([ undefined, 2 ]));
    });
    it( "should remove the first element and add the second (example of #134)", () => {
        const result = jsonfile.mergeValues({ a: [{ id: 1 }]}, { a: [ undefined, { id: 2 }]});
        expect( shape( result.a )).to.eql( shape( sparse( 2, { 1: { id: 2 }})));
    });
    it( "should merge objects at the same index", () => {
        expect( jsonfile.mergeValues({ a: [{ id: 1 }]}, { a: [{ id: 1 }]})).to.eql({ a: [{ id: 1 }]});
        expect( jsonfile.mergeValues({ a: [{ id: 1 }]}, { a: [{ id: 2 }]})).to.eql({ a: [{ id: 2 }]});
        expect( jsonfile.mergeValues({ a: [{ id: 1 }]}, { a: [ null, { id: 2 }]})).to.eql({ a: [{ id: 1 }, { id: 2 }]});
        expect( jsonfile.mergeValues({ a: [ 1, { a: 1 }, 3 ]}, { a: [ 5, { a: null, b: 2 }, null ]}))
          .to.eql({ a: [ 5, { a: 1, b: 2 }, 3 ]});
    });
    it( "should apply the rules to nested arrays", () => {
        expect( jsonfile.mergeValues({ a: [[ 1, 2 ]]}, { a: [[ null, 3, 4 ]]})).to.eql({ a: [[ 1, 3, 4 ]]});
    });
  });

  describe( "Testing 'mergeValues' with values that it copies", () => {
    it( "should clone the values that it assigns, so changes of the source do not reach the destination", () => {
        const added       = { b: 1 };
        const element     = { id: 1 };
        const destination = { a: [ 0 ]};
        jsonfile.mergeValues( destination, { o: added, a: [ null, element ]});
        added.b    = 99;
        element.id = 99;
        expect( destination ).to.eql({ a: [ 0, { id: 1 }], o: { b: 1 }});
    });
    [ () => {}, Symbol( "test" ), new URL( "https://example.org" )].forEach(( value ) => {
      it( `should throw if it cannot clone a value: ${ typeof value } (#121)`, () => {
          const destination = { a: [ 0 ]};
          expect(() => { jsonfile.mergeValues( destination, { a: [ null, value ]})}).to.throwException(( error ) => {
            expect( error.name ).to.be( "DataCloneError" );
          });
          expect(() => { jsonfile.mergeValues( destination, { b: value })}).to.throwException(( error ) => {
            expect( error.name ).to.be( "DataCloneError" );
          });
          expect( destination ).to.eql({ a: [ 0 ]});
      });
    });
  });

  // JSON.parse creates "__proto__" as an own key; an assignment would change the prototype instead
  describe( "Testing 'mergeValues' with the key '__proto__' (#255)", () => {
    // a failing test must not leave its value to all following tests
    afterEach(() => { delete Object.prototype.changed; });

    [
      [ "add it",                     '{"a":1}',               '{"__proto__":{"changed":1},"a":2}', '{"a":2,"__proto__":{"changed":1}}'       ],
      [ "add it to a nested object",  '{"a":{}}',              '{"a":{"__proto__":{"changed":1}}}', '{"a":{"__proto__":{"changed":1}}}'       ],
      [ "add it in an array",         '{"a":[{}]}',            '{"a":[{"__proto__":{"changed":1}}]}', '{"a":[{"__proto__":{"changed":1}}]}'   ],
      [ "merge into an existing one", '{"__proto__":{"b":1}}', '{"__proto__":{"changed":1}}',       '{"__proto__":{"b":1,"changed":1}}'       ],
      [ "keep it for null",           '{"__proto__":{"b":1}}', '{"__proto__":null}',                '{"__proto__":{"b":1}}'                   ]
    ].forEach(([ title, template, source, expected ]) => {
      it( `should ${ title }`, () => {
          const destination = JSON.parse( template );
          jsonfile.mergeValues( destination, JSON.parse( source ));
          expect( JSON.stringify( destination )).to.be( expected );
          expect( Object.getPrototypeOf( destination )).to.be( Object.prototype );
          expect( Object.hasOwn( Object.prototype, "changed" )).to.be( false );
      });
    });
  });
});
