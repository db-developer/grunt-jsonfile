/**
 *  © 2026, db-developer.
 */
const expect = require( "expect.js" );

describe( "02.00.utils.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; });

  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'lib/utils'", () => {
    it( "Function 'isPlainObject' should exist", () => {
        expect( utils.isPlainObject ).not.to.be( undefined  );
        expect( utils.isPlainObject ).not.to.be( null       );
        expect( utils.isPlainObject ).to.be.a(   "function" );
    });
    it( "Function 'isString' should exist", () => {
        expect( utils.isString      ).not.to.be( undefined  );
        expect( utils.isString      ).not.to.be( null       );
        expect( utils.isString      ).to.be.a(   "function" );
    });
    it( "Function 'isNonEmptyString' should exist", () => {
        expect( utils.isNonEmptyString ).not.to.be( undefined  );
        expect( utils.isNonEmptyString ).not.to.be( null       );
        expect( utils.isNonEmptyString ).to.be.a(   "function" );
    });
    it( "Function 'isJSONPrimitive' should exist", () => {
        expect( utils.isJSONPrimitive  ).not.to.be( undefined  );
        expect( utils.isJSONPrimitive  ).not.to.be( null       );
        expect( utils.isJSONPrimitive  ).to.be.a(   "function" );
    });
    it( "Function 'isValidDate' should exist", () => {
        expect( utils.isValidDate      ).not.to.be( undefined  );
        expect( utils.isValidDate      ).not.to.be( null       );
        expect( utils.isValidDate      ).to.be.a(   "function" );
    });
    it( "Function 'setOwnValue' should exist", () => {
        expect( utils.setOwnValue      ).not.to.be( undefined  );
        expect( utils.setOwnValue      ).not.to.be( null       );
        expect( utils.setOwnValue      ).to.be.a(   "function" );
    });
  });
});
