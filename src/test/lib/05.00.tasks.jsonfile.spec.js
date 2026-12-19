/**
 *  © 2026, slashlib.org.
 */
const expect = require( "expect.js" );

describe( "05.00.tasks.jsonfile.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; });

  const jsonfile = require( "../../lib/tasks/jsonfile" );

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'getTemplate' should exist", () => {
        expect( jsonfile.getTemplate  ).not.to.be( undefined  );
        expect( jsonfile.getTemplate  ).not.to.be( null       );
        expect( jsonfile.getTemplate  ).to.be.a(   "function" );
    });
    it( "Function 'setValues' should exist", () => {
        expect( jsonfile.setValues    ).not.to.be( undefined  );
        expect( jsonfile.setValues    ).not.to.be( null       );
        expect( jsonfile.setValues    ).to.be.a(   "function" );
    });
    it( "Function 'mergeValues' should exist", () => {
        expect( jsonfile.mergeValues  ).not.to.be( undefined  );
        expect( jsonfile.mergeValues  ).not.to.be( null       );
        expect( jsonfile.mergeValues  ).to.be.a(   "function" );
    });
    it( "Function 'updateValues' should exist", () => {
        expect( jsonfile.updateValues ).not.to.be( undefined  );
        expect( jsonfile.updateValues ).not.to.be( null       );
        expect( jsonfile.updateValues ).to.be.a(   "function" );
    });
    it( "Function 'runTask' should exist", () => {
        expect( jsonfile.runTask      ).not.to.be( undefined  );
        expect( jsonfile.runTask      ).not.to.be( null       );
        expect( jsonfile.runTask      ).to.be.a(   "function" );
    });
  });
});
