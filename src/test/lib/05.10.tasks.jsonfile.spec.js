/**
 *  © 2026, slashlib.org.
 */
const expect = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "05.10.tasks.jsonfile.spec.js", () => {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { env = await constants.env; });

  const jsonfile = require( "../../lib/tasks/jsonfile" );

  describe( "Testing exports of module 'lib/tasks/jsonfile'", () => {
    it( "Function 'runTask' should exist", () => {
        expect( jsonfile.runTask ).not.to.be( undefined  );
        expect( jsonfile.runTask ).not.to.be( null       );
        expect( jsonfile.runTask ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'runTask' of module 'lib/tasks/jsonfile'", () => {
    it( "should not be callable without arguments.", () => {
        const errmsg = "Cannot read properties of undefined (reading 'data')";
        expect(() => { jsonfile.runTask()}).to.throwException(( error ) => {
          // console.log( "===>", error );
          expect( error ).to.be.a( TypeError );
          expect( error.message === errmsg ).to.be.ok();
        });
    });
    it( "should be callable with argument grunt {grunt} but get rejected", () => {
        expect(() => { jsonfile.runTask( env.grunt )}).to.throwException();
    });
    it( "should be callable with argument grunt {grunt} and task {grunt.task} and resolve", () => {
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.set { dummy: 'value' } and resolve", () => {
        env.task.data.set   = { dummy: "value" };
        env.task.data.merge = undefined;
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.merge { dummy: 'value' } and resolve", () => {
        env.task.data.set   = undefined;
        env.task.data.merge = { dummy: "value" };
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.dest {Array} and resolve", () => {
        env.task.data.set   = undefined;
        env.task.data.merge = undefined;
        env.task.data.dest  = [ "./src/test/tmp/target2.json", "./src/test/tmp/target3.json" ];
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.dest {Array} and resolve", () => {
        env.task.data.set    = undefined;
        env.task.data.merge  = undefined;
        env.task.data.update = { fun: "value" };
        env.task.data.dest   = [ "./src/test/tmp/target2.json", "./src/test/tmp/target3.json" ];
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
    });
  });
  describe( "Testing function 'runTask' with a file path in 'template' and no named templates (#102)", () => {
    const dest = "./src/test/tmp/templatefile.json";

    [
      [ "not set",   {                      }],
      [ "undefined", { templates: undefined }],
      [ "null",      { templates: null      }]
    ].forEach(([ title, options ]) => {
      it( `should write the content of the file if options.templates is ${ title }`, () => {
          const task = { options: () => options, target: "target", data: { template: "package.json", dest }};
          if ( env.grunt.file.exists( dest )) { env.grunt.file.delete( dest ); }
          jsonfile.runTask( env.grunt, task );
          expect( env.grunt.file.readJSON( dest )).to.eql( env.grunt.file.readJSON( "package.json" ));
      });
    });
    it( "should pass on the error of grunt if the file cannot be read, and write nothing", () => {
        const failure = new Error( "cannot read" );
        const calls   = [ ];
        const grunt   = { file: {
          readJSON: ( path ) => { calls.push( `read ${ path }`  ); throw failure; },
          write:    ( path ) => { calls.push( `write ${ path }` ); }
        }};
        const task    = { options: () => ({ }), target: "target", data: { template: "missing.json", dest }};
        expect(() => { jsonfile.runTask( grunt, task ); }).to.throwException(( error ) => {
          expect( error ).to.be( failure );
        });
        expect( calls ).to.eql([ "read missing.json" ]);
    });
  });
});
