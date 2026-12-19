/**
 *  © 2026, slashlib.org.
 */
const expect = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "05.01.tasks.jsonfile.getTemplate.spec.js", () => {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { env = await constants.env; });

  const jsonfile = require( "../../lib/tasks/jsonfile" );

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'getTemplate' should exist", () => {
        expect( jsonfile.getTemplate ).not.to.be( undefined  );
        expect( jsonfile.getTemplate ).not.to.be( null       );
        expect( jsonfile.getTemplate ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getTemplate' of module 'lib/tasks/jsonfile'", () => {
    it( "should be callable without arguments", () => {
        expect(() => { jsonfile.getTemplate(); }).not.to.throwException();
        const result = jsonfile.getTemplate();
        expect( JSON.stringify( result ) === JSON.stringify({})).to.be.ok();
    });
    it( "should be callable with arguments and 'targetconfig' { }", () => {
        const targetconfig = { };
        expect(() => { jsonfile.getTemplate( env.grunt, env.task, targetconfig ); }).not.to.throwException();
        const result = jsonfile.getTemplate( env.grunt, env.task, targetconfig );
        expect( JSON.stringify( result ) === JSON.stringify({})).to.be.ok();
    });
    it( "should be callable with arguments and 'targetconfig' { template: { test = 'value' }}", () => {
        const template      = { test: 'value' };
        const targetconfig  = { template };
        expect(() => { jsonfile.getTemplate( env.grunt, env.task, targetconfig ); }).not.to.throwException();
        const result = jsonfile.getTemplate( env.grunt, env.task, targetconfig );
        expect( JSON.stringify( result ) === JSON.stringify( template )).to.be.ok();
    });
    it( "should be callable with arguments and 'targetconfig' { template: 'package.json' }", () => {
        const template      = "package.json";
        const targetconfig  = { template };
        expect(() => { jsonfile.getTemplate( env.grunt, env.task, targetconfig ); }).not.to.throwException();
        const result = jsonfile.getTemplate( env.grunt, env.task, targetconfig );
        expect( JSON.stringify( result ) === JSON.stringify( env.grunt.file.readJSON( template ) )).to.be.ok();
    });
    it( "should be callable with arguments and 'targetconfig' { template: 'one' }", () => {
        const template      = "one";
        const targetconfig  = { template };
        expect(() => { 
          jsonfile.getTemplate( env.grunt, env.task, targetconfig );
        }).not.to.throwException(/* ( error ) => { console.log( "===>", error )} */);
        const result = jsonfile.getTemplate( env.grunt, env.task, targetconfig );
        expect( JSON.stringify( result ) === JSON.stringify( env.grunt.file.readJSON( "package.json" ) )).to.be.ok();
    });
    it( "should return the content of a named template file, whatever JSON it holds (#101)", () => {
        const content = [ 1, 2 ];
        const grunt   = { file: { readJSON: ( path ) => { expect( path ).to.be( "list.json" ); return content; }}};
        const task    = { options: () => ({ templates: { list: "list.json" }})};
        const result  = jsonfile.getTemplate( grunt, task, { template: "list" });
        expect( result ).to.eql( content );
        expect( result ).not.to.be( content );
    });
    it( "should return null if the file of a named template contains null (#114)", () => {
        const paths = [ ];
        const grunt = { file: { readJSON: ( path ) => { paths.push( path ); return null; }}};
        const task  = { options: () => ({ templates: { empty: "null.json" }})};
        expect( jsonfile.getTemplate( grunt, task, { template: "empty" })).to.be( null );
        expect( paths ).to.eql([ "null.json" ]);
    });
    it( "should read a file whose name Object.prototype defines (#101)", () => {
        const grunt = { file: { readJSON: ( path ) => ({ path })}};
        const task  = { options: () => ({ templates: { }})};
        expect( jsonfile.getTemplate( grunt, task, { template: "toString" })).to.eql({ path: "toString" });
    });
  });
});