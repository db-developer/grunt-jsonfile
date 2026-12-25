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
        const grunt   = { file: { exists: () => true, readJSON: ( path ) => { expect( path ).to.be( "list.json" ); return content; }}};
        const task    = { options: () => ({ templates: { list: "list.json" }})};
        const result  = jsonfile.getTemplate( grunt, task, { template: "list" });
        expect( result ).to.eql( content );
        expect( result ).not.to.be( content );
    });
    it( "should return null if the file of a named template contains null (#114)", () => {
        const paths = [ ];
        const grunt = { file: { exists: () => true, readJSON: ( path ) => { paths.push( path ); return null; }}};
        const task  = { options: () => ({ templates: { empty: "null.json" }})};
        expect( jsonfile.getTemplate( grunt, task, { template: "empty" })).to.be( null );
        expect( paths ).to.eql([ "null.json" ]);
    });
    it( "should read a file whose name Object.prototype defines (#101)", () => {
        const grunt = { file: { exists: () => true, readJSON: ( path ) => ({ path })}};
        const task  = { options: () => ({ templates: { }})};
        expect( jsonfile.getTemplate( grunt, task, { template: "toString" })).to.eql({ path: "toString" });
    });
  });
  describe( "Testing function 'getTemplate' with a name that is neither a named template nor a file (#138)", () => {
    // stub of grunt.file: the files in 'existing' exist; returns the calls in their order
    function call( options, template, existing = [ ]) {
      const calls = [ ];
      const grunt = { file: {
        exists:   ( path ) => { calls.push([ "exists", path ]); return existing.includes( path ); },
        readJSON: ( path ) => { calls.push([ "read",   path ]); return { path }; }
      }};
      let error, result;
      try { result = jsonfile.getTemplate( grunt, { target: "target1", options: () => options }, { template }); }
      catch ( failure ) { error = failure; }
      return { calls, error, result };
    }

    it( "should name the target, the template and the named templates, and read no file", () => {
        const { calls, error } = call({ templates: { tmpl1: { a: 1 }, tmpl2: "file.json", tmpl3: null, tmpl4: undefined }}, "tmpl1x" );
        expect( error ).to.be.an( Error );
        expect( error.message ).to.be(
          "Target 'target1': template 'tmpl1x' is neither a named template nor a file (named templates: tmpl1, tmpl2)" );
        expect( calls ).to.eql([[ "exists", "tmpl1x" ]]);
    });
    [
      [ "not set",                 { }],
      [ "null",                    { templates: null }],
      [ "empty",                   { templates: { }}],
      [ "only null and undefined", { templates: { a: null, b: undefined }}]
    ].forEach(([ title, options ]) => {
      it( `should say that there are no named templates if options.templates is ${ title }`, () => {
          const { error } = call( options, "file.json" );
          expect( error.message ).to.be(
            "Target 'target1': template 'file.json' is neither a named template nor a file (no named templates)" );
      });
    });
    it( "should read the file if it exists", () => {
        const { calls, result } = call({ templates: { tmpl1: { }}}, "file.json", [ "file.json" ]);
        expect( result ).to.eql({ path: "file.json" });
        expect( calls ).to.eql([[ "exists", "file.json" ], [ "read", "file.json" ]]);
    });
    it( "should pass on the error of grunt if the file exists but cannot be read", () => {
        const failure = new Error( "Unable to parse \"file.json\" file" );
        const grunt   = { file: { exists: () => true, readJSON: () => { throw failure; }}};
        expect(() => { jsonfile.getTemplate( grunt, { target: "target1", options: () => ({ }) }, { template: "file.json" }); })
          .to.throwException(( error ) => { expect( error ).to.be( failure ); });
    });
  });
});