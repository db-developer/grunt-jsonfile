/**
 *  © 2020, slashlib.org.
 */
const expect = require( "expect.js" );

describe( "06.00.tasks.index.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; });

  const tasks = require( "../../lib/tasks/index" );

  describe( "Testing exports of module 'lib/tasks (lib/tasks/index)'", () => {
    it( "Function 'runTask' should exist", () => {
        expect( tasks.runTask ).not.to.be( undefined  );
        expect( tasks.runTask ).not.to.be( null       );
        expect( tasks.runTask ).to.be.a(   "function" );
    });
  });
});
