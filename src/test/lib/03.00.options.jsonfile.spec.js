/**
 *  © 2026, slashlib.org.
 */
const expect = require( "expect.js" );

describe( "03.00.options.jsonfile.spec.js", () => {
  // Enable this block if a test needs the test environment (grunt, task):
  // const constants = require( "./00.00.constants" );
  // let   env;
  //
  // // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  // before( async () => { env = await constants.env; });

  const jsonfile = require( "../../lib/options/jsonfile" );

  describe( "Testing exports of module 'lib/options/jsonfile'", () => {
    it( "Function 'createOptionError' should exist", () => {
        expect( jsonfile.createOptionError ).not.to.be( undefined  );
        expect( jsonfile.createOptionError ).not.to.be( null       );
        expect( jsonfile.createOptionError ).to.be.a(   "function" );
    });
    it( "Function 'validateJSONValue' should exist", () => {
        expect( jsonfile.validateJSONValue ).not.to.be( undefined  );
        expect( jsonfile.validateJSONValue ).not.to.be( null       );
        expect( jsonfile.validateJSONValue ).to.be.a(   "function" );
    });
    it( "Function 'getOptions' should exist", () => {
        expect( jsonfile.getOptions ).not.to.be( undefined  );
        expect( jsonfile.getOptions ).not.to.be( null       );
        expect( jsonfile.getOptions ).to.be.a(   "function" );
    });
    it( "Function 'validateTemplate' should exist", () => {
        expect( jsonfile.validateTemplate     ).not.to.be( undefined  );
        expect( jsonfile.validateTemplate     ).not.to.be( null       );
        expect( jsonfile.validateTemplate     ).to.be.a(   "function" );
    });
    it( "Function 'validateValues' should exist", () => {
        expect( jsonfile.validateValues       ).not.to.be( undefined  );
        expect( jsonfile.validateValues       ).not.to.be( null       );
        expect( jsonfile.validateValues       ).to.be.a(   "function" );
    });
    it( "Function 'getTargetConfig' should exist", () => {
        expect( jsonfile.getTargetConfig      ).not.to.be( undefined  );
        expect( jsonfile.getTargetConfig      ).not.to.be( null       );
        expect( jsonfile.getTargetConfig      ).to.be.a(   "function" );
    });
    it( "Function 'getUnknownTargetKeys' should exist", () => {
        expect( jsonfile.getUnknownTargetKeys ).not.to.be( undefined  );
        expect( jsonfile.getUnknownTargetKeys ).not.to.be( null       );
        expect( jsonfile.getUnknownTargetKeys ).to.be.a(   "function" );
    });
    it( "Function 'getEOF' should exist", () => {
        expect( jsonfile.getEOF ).not.to.be( undefined  );
        expect( jsonfile.getEOF ).not.to.be( null       );
        expect( jsonfile.getEOF ).to.be.a(   "function" );
    });
    it( "Function 'getTemplateReferenceFromOptions' should exist", () => {
        expect( jsonfile.getTemplateReferenceFromOptions ).not.to.be( undefined  );
        expect( jsonfile.getTemplateReferenceFromOptions ).not.to.be( null       );
        expect( jsonfile.getTemplateReferenceFromOptions ).to.be.a(   "function" );
    });
  });
});
