/**
 *  © 2020, slashlib.org.
 *
 *  Initial tests - to be run in advance to any other test.
 *
 */ // use nodes default assertions
const assert = require( "assert" );
const constants = require( "./00.00.constants" );

describe( "00.01.initial.spec.ts", () => {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { await constants.env; });

  describe( "Testing for prerequisites.", () => {
    it( "Check for availability of assertion library 'expect.js'", () => {
        assert.doesNotThrow(() => {
           require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
  });
});
