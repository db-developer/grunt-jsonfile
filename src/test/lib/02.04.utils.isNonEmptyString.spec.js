/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "util" );
const expect      = require( "expect.js" );

describe( "02.04.utils.isNonEmptyString.spec.js", () => {
  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'lib/utils'", () => {
    it( "Function 'isNonEmptyString' should exist", () => {
        expect( utils.isNonEmptyString ).not.to.be( undefined  );
        expect( utils.isNonEmptyString ).not.to.be( null       );
        expect( utils.isNonEmptyString ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'isNonEmptyString' of module 'lib/utils'", () => {
    [ "a", " ", "false" ].forEach(( value ) => {
      it( `should return true for ${ inspect( value )}`, () => {
          expect( utils.isNonEmptyString( value )).to.be( true );
      });
    });
    [ undefined, null, "", true, false, 0, 1, { }, [ "a" ], () => "a", new String( "a" )].forEach(( value ) => {
      it( `should return false for ${ inspect( value )}`, () => {
          expect( utils.isNonEmptyString( value )).to.be( false );
      });
    });
  });
});