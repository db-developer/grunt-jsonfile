/**
 *  © 2026, slashlib.org.
 */
const expect    = require( "expect.js" );

describe( "01.01.constants.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const testenv = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await testenv.env; });

  const constants = require( "../../lib/constants" );

  describe( "Testing exports of module 'lib/constants'", () => {
    it( "String 'TASKNAME' should exist", () => {
        expect( constants.TASKNAME       ).not.to.be( undefined  );
        expect( constants.TASKNAME       ).not.to.be( null       );
        expect( constants.TASKNAME       ).to.be.a(   "string"   );
        expect( constants.TASKNAME === "jsonfile" ).to.ok();
    });
    it( "String 'TASKDESCRIPTION' should exist", () => {
        expect( constants.TASKDESCRIPTION ).not.to.be( undefined  );
        expect( constants.TASKDESCRIPTION ).not.to.be( null       );
        expect( constants.TASKDESCRIPTION ).to.be.a(   "string"   );
        expect( constants.TASKDESCRIPTION === "Create, modify and distribute jsonfiles." ).to.ok();
    });
  });
});
