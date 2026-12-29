/**
 *  © 2026, db-developer.
 */
const expect = require( "expect.js" );

describe( "02.07.utils.setOwnValue.spec.js", () => {
  const { setOwnValue } = require( "../../lib/utils" );

  describe( "Testing function 'setOwnValue' of module 'lib/utils' (#255)", () => {
    [ null, undefined ].forEach(( unset ) => {
      it( `should throw a TypeError if 'target' is ${ unset }`, () => {
          expect(() => { setOwnValue( unset, "a", 1 ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
      it( `should use ${ unset } as a key like any other text`, () => {
          const target = { };
          setOwnValue( target, unset, 1 );
          expect( Object.entries( target )).to.eql([[ String( unset ), 1 ]]);
      });
      it( `should set ${ unset } as a value`, () => {
          const target = { a: 1 };
          setOwnValue( target, "a", unset );
          expect( Object.hasOwn( target, "a" )).to.be( true );
          expect( target.a ).to.be( unset );
      });
    });
    it( "should set a property like an assignment: it can be listed, changed and removed", () => {
        const target = { a: 1 };
        setOwnValue( target, "a", 2 );
        setOwnValue( target, "b", 3 );
        [ "a", "b" ].forEach(( key ) => {
          const { writable, enumerable, configurable } = Object.getOwnPropertyDescriptor( target, key );
          expect([ writable, enumerable, configurable ]).to.eql([ true, true, true ]);
        });
        expect( target ).to.eql({ a: 2, b: 3 });
    });
    it( "should set an element of an array, and adapt its length", () => {
        const target = [ 1 ];
        setOwnValue( target, "2", 3 );
        expect( target.length ).to.be( 3 );
        expect( Object.entries( target )).to.eql([[ "0", 1 ], [ "2", 3 ]]);
    });
    it( "should set '__proto__' as an own property, and keep the prototype", () => {
        const target = { };
        const value  = { a: 1 };
        setOwnValue( target, "__proto__", value );
        expect( Object.getOwnPropertyDescriptor( target, "__proto__" ).value ).to.be( value );
        expect( Object.getPrototypeOf( target )).to.be( Object.prototype );
    });
  });
});
