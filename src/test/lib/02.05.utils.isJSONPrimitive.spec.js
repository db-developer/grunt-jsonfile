/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "node:util" );
const expect      = require( "expect.js" );

describe( "02.05.utils.isJSONPrimitive.spec.js", () => {
  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'lib/utils'", () => {
    it( "Function 'isJSONPrimitive' should exist", () => {
        expect( utils.isJSONPrimitive ).not.to.be( undefined  );
        expect( utils.isJSONPrimitive ).not.to.be( null       );
        expect( utils.isJSONPrimitive ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'isJSONPrimitive' of module 'lib/utils' (#121)", () => {
    [ null, "", "text", 0, -1.5, true, false ].forEach(( value ) => {
      it( `should return true for ${ inspect( value )}`, () => {
          expect( utils.isJSONPrimitive( value )).to.be( true );
      });
    });
    [ undefined, NaN, Infinity, -Infinity, 10n, Symbol( "s" ), () => true, { }, [ ], new Date( 0 ), new String( "a" ), new Number( 1 ) ].forEach(( value ) => {
      it( `should return false for ${ inspect( value )}`, () => {
          expect( utils.isJSONPrimitive( value )).to.be( false );
      });
    });
  });
});
