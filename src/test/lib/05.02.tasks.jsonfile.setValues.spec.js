/**
 *  © 2026, db-developer.
 */
const expect = require( "expect.js" );

describe( "05.02.tasks.jsonfile.setValues.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; });

  const jsonfile = require( "../../lib/tasks/jsonfile" );

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'setValues' should exist", () => {
        expect( jsonfile.setValues ).not.to.be( undefined  );
        expect( jsonfile.setValues ).not.to.be( null       );
        expect( jsonfile.setValues ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'setValues' of module 'lib/tasks/jsonfile'", () => {
    // === Valid usage ===
    it( "should assign keys from source to destination", () => {
        const dest = { a: 1 };
        const src  = { b: 2 };
        const result = jsonfile.setValues(dest, src);
        expect(result).to.be(dest);              // returns the same destination reference
        expect(dest).to.eql({ a: 1, b: 2 });     // values merged correctly
    });

    it( "should deep-clone nested objects from source", () => {
        const dest = {};
        const src  = { nested: { x: 1 } };
        const result = jsonfile.setValues(dest, src);
        expect(result.nested).to.not.be(src.nested); // deep clone
        expect(result.nested).to.eql({ x: 1 });
    });

    it( "should correctly clone circular references", () => {
        const dest = {};
        const src = { a: {} };
        src.a.self = src.a;

        const result = jsonfile.setValues(dest, src);

        expect(result.a).to.not.be(src.a);
        expect(result.a.self).to.be(result.a);
    });

    // === Rules of set (#134): overwrite without going deeper ===
    it( "should set null as a value (#134)", () => {
        expect( jsonfile.setValues({ a: 1, b: 2 }, { a: null })).to.eql({ a: null, b: 2 });
    });

    it( "should remove a key if the source sets undefined (#134)", () => {
        const result = jsonfile.setValues({ a: 1, b: 2 }, { a: undefined, c: undefined });
        expect( result ).to.eql({ b: 2 });
        expect( Object.hasOwn( result, "a" )).to.be( false );
        expect( Object.hasOwn( result, "c" )).to.be( false );
    });

    it( "should replace objects and arrays as a whole (#134)", () => {
        const result = jsonfile.setValues({ o: { x: 1, y: 2 }, a: [ 1, 2 ], b: [ 1, 3 ]}, { o: { x: 5 }, a: [ undefined, 3 ], b: [ 5 ]});
        expect( result.o ).to.eql({ x: 5 });
        expect( Object.entries( result.a )).to.eql([[ "0", undefined ], [ "1", 3 ]]);
        expect( result.b ).to.eql([ 5 ]);
    });

    // === Edge cases: source is null/undefined ===
    it( "should return destination unchanged if source is null", () => {
        const dest = { a: 1 };
        const result = jsonfile.setValues(dest, null);
        expect(result).to.be(dest);
        expect(result).to.eql({ a: 1 });
    });

    it( "should return destination unchanged if source is undefined", () => {
        const dest = { a: 1 };
        const result = jsonfile.setValues(dest, undefined);
        expect(result).to.be(dest);
        expect(result).to.eql({ a: 1 });
    });

    // === Error handling: invalid types ===
    it( "should throw TypeError if destination is not a plain object", () => {
        [ null, 42, [] ].forEach(( dest ) => {
          expect(() => jsonfile.setValues(dest, { a: 1 })).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "set values: Destination must be a plain object." );
          });
        });
    });

    it( "should throw TypeError if source is not a plain object", () => {
        [ 42, [] ].forEach(( src ) => {
          expect(() => jsonfile.setValues({}, src)).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "set values: Source must be a plain object." );
          });
        });
    });

    it( "should accept objects without a prototype as destination and source (#101)", () => {
        const dest = Object.create( null );
        const src  = Object.assign( Object.create( null ), { a: 1 });
        expect( jsonfile.setValues( dest, src )).to.be( dest );
        expect( dest.a ).to.be( 1 );
    });

    // === Structured clone errors ===
    it( "should throw if source contains non-clonable value (e.g., function)", () => {
        const dest = {};
        const src = { a: () => {} };
        expect(() => jsonfile.setValues(dest, src)).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });

    it( "should throw if source contains non-clonable value (e.g., symbol)", () => {
        const dest = {};
        const src = { s: Symbol("x") };

        expect(() => jsonfile.setValues(dest, src)).to.throwException(( error ) => {
          expect( error.name ).to.be( "DataCloneError" );
        });
    });
  });

  // JSON.parse creates "__proto__" as an own key; an assignment would change the prototype instead
  describe( "Testing 'setValues' with the key '__proto__' (#255)", () => {
    // a failing test must not leave its value to all following tests
    afterEach(() => { delete Object.prototype.changed; });

    [
      [ "add it",                 '{"a":1}',                       '{"__proto__":{"changed":1},"a":2}', '{"a":2,"__proto__":{"changed":1}}' ],
      [ "replace it as a whole",  '{"__proto__":{"b":1}}',         '{"__proto__":{"changed":1}}',       '{"__proto__":{"changed":1}}'       ],
      [ "set null as its value",  '{"__proto__":{"b":1}}',         '{"__proto__":null}',                '{"__proto__":null}'                ]
    ].forEach(([ title, template, source, expected ]) => {
      it( `should ${ title }`, () => {
          const destination = JSON.parse( template );
          jsonfile.setValues( destination, JSON.parse( source ));
          expect( JSON.stringify( destination )).to.be( expected );
          expect( Object.getPrototypeOf( destination )).to.be( Object.prototype );
          expect( Object.hasOwn( Object.prototype, "changed" )).to.be( false );
      });
    });
  });
});
