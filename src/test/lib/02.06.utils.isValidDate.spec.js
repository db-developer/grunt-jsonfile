/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "node:util" );
const expect      = require( "expect.js" );

describe( "02.06.utils.isValidDate.spec.js", () => {
  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'lib/utils'", () => {
    it( "Function 'isValidDate' should exist", () => {
        expect( utils.isValidDate ).not.to.be( undefined  );
        expect( utils.isValidDate ).not.to.be( null       );
        expect( utils.isValidDate ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'isValidDate' of module 'lib/utils' (#121)", () => {
    [ new Date( 0 ), new Date( "2026-12-20" ) ].forEach(( value ) => {
      it( `should return true for ${ inspect( value )}`, () => {
          expect( utils.isValidDate( value )).to.be( true );
      });
    });
    [ undefined, null, new Date( "abc" ), 0, "2026-12-20", { }, [ ], { getTime: () => 0 } ].forEach(( value ) => {
      it( `should return false for ${ inspect( value )}`, () => {
          expect( utils.isValidDate( value )).to.be( false );
      });
    });
  });
});
