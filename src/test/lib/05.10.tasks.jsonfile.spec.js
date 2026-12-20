/**
 *  © 2026, slashlib.org.
 */
const os     = require( "node:os"   );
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
    // deletes the files in 'dest', so that no file of an earlier test is read
    function deleteFiles() {
      [ env.task.data.dest ].flat().forEach(( path ) => {
        if ( env.grunt.file.exists( path )) { env.grunt.file.delete( path ); }
      });
    }

    // the files in 'dest' must have the content, followed by the EOF of the task options
    function expectFiles( content ) {
      [ env.task.data.dest ].flat().forEach(( path ) => {
        expect( env.grunt.file.read( path )).to.be( JSON.stringify( content, null, 2 ) + os.EOL );
      });
    }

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
        deleteFiles();
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
        expectFiles({ });
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.set { dummy: 'value' } and resolve", () => {
        env.task.data.set   = { dummy: "value" };
        env.task.data.merge = undefined;
        deleteFiles();
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
        expectFiles({ dummy: "value" });
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.merge { dummy: 'value' } and resolve", () => {
        env.task.data.set   = undefined;
        env.task.data.merge = { dummy: "value" };
        deleteFiles();
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
        expectFiles({ dummy: "value" });
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.dest {Array} and resolve", () => {
        env.task.data.set   = undefined;
        env.task.data.merge = undefined;
        env.task.data.dest  = [ "./src/test/tmp/target2.json", "./src/test/tmp/target3.json" ];
        deleteFiles();
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
        expectFiles({ });
    });
    it( "should be callable with argument grunt {grunt}, task {grunt.task} and task.data.dest {Array}, task.data.update { fun: 'value' } and resolve", () => {
        env.task.data.set    = undefined;
        env.task.data.merge  = undefined;
        env.task.data.update = { fun: "value" };
        env.task.data.dest   = [ "./src/test/tmp/target2.json", "./src/test/tmp/target3.json" ];
        deleteFiles();
        expect(() => { 
          jsonfile.runTask( env.grunt, env.task );
        }).not.to.throwException(/* ( error ) => { console.log( error )} */);
        expectFiles({ fun: "value" });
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
  describe( "Testing function 'runTask' with the values of options and target (#101)", () => {
    // runs the task with a stub of grunt.file and returns the calls of it
    function run( options, data ) {
      const calls = [ ];
      const grunt = { file: {
        readJSON: ( path          ) => { calls.push([ "read",  path          ]); return { file: path }; },
        write:    ( path, content ) => { calls.push([ "write", path, content ]); }
      }};
      let error;
      try { jsonfile.runTask( grunt, { target: "name", data, options: () => options }); }
      catch ( failure ) { error = failure; }
      return { calls, error };
    }

    [
      [ "EOF",            { EOF: "false" },              { template: "file.json" }],
      [ "templates",      { templates: "file.json" },    { template: { }}],
      [ "templates.name", { templates: { name: 1 }},     { template: "file.json" }],
      [ "name",           { },                           "file.json" ],
      [ "template",       { },                           { template: true }],
      [ "set",            { },                           { template: "file.json", set:    1 }],
      [ "merge",          { },                           { template: "file.json", merge:  1 }],
      [ "update",         { },                           { template: "file.json", update: 1 }],
      [ "dest",           { },                           { template: "file.json", dest: [ "a.json", 1 ]}],
      [ "templates.name.a", { templates: { name: { a: NaN }}}, { template: "file.json" }],
      [ "template.a",     { },                           { template: { a: NaN }}],
      [ "set.a",          { },                           { template: "file.json", set:    { a: NaN }}],
      [ "merge.a[0]",     { },                           { template: "file.json", merge:  { a: [ NaN ]}}],
      [ "update.a[0]",    { },                           { template: "file.json", update: { a: [ NaN ]}}]
    ].forEach(([ path, options, data ]) => {
      it( `should fail before it reads or writes a file if '${ path }' is invalid`, () => {
          const { calls, error } = run( options, data );
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.contain( `Invalid option '${ path }'` );
          expect( calls ).to.eql([ ]);
      });
    });
    it( "should write an empty object to '<target>.json' if the target sets nothing", () => {
        expect( run({ }, undefined )).to.eql({ calls: [[ "write", "name.json", "{}" ]], error: undefined });
    });
    it( "should skip 'set', 'merge' and 'update' if they are false", () => {
        const { calls, error } = run({ }, { template: { a: 1 }, set: false, merge: false, update: false, dest: "a.json" });
        expect( error ).to.be( undefined );
        expect( calls ).to.eql([[ "write", "a.json", '{\n  "a": 1\n}' ]]);
    });
    it( "should apply 'set', 'merge' and 'update' in this order", () => {
        const { calls } = run({ }, { template: { a: 0 }, set: { a: 1, b: 1, c: 1 }, merge: { b: 2, c: 2 }, update: { c: 3 }, dest: "a.json" });
        expect( JSON.parse( calls[ 0 ][ 2 ])).to.eql({ a: 1, b: 2, c: 3 });
    });
  });
  describe( "Testing function 'runTask' with template files that do not contain an object (#114)", () => {
    // runs the task with a file that has the given content and returns what it wrote
    function run( content, data ) {
      const written = [ ];
      const grunt   = { file: {
        readJSON: ( path ) => { expect( path ).to.be( "file.json" ); return content; },
        write:    ( path, text ) => { written.push( text ); }
      }};
      const options = { templates: { named: "file.json" }};
      let error;
      try { jsonfile.runTask( grunt, { target: "name", data, options: () => options }); }
      catch ( failure ) { error = failure; }
      return { written, error };
    }

    [
      [ [ 1, 2 ], "[ 1, 2 ]" ],
      [ null,     "null"     ],
      [ "text",   "'text'"   ],
      [ 0,        "0"        ],
      [ false,    "false"    ]
    ].forEach(([ content, shown ]) => {
      [ "named", "file.json" ].forEach(( template ) => {
        it( `should write ${ shown } from template '${ template }' if no step is set`, () => {
            const { written, error } = run( content, { template });
            expect( error ).to.be( undefined );
            expect( written ).to.eql([ JSON.stringify( content, null, 2 )]);
        });
        [ "set", "merge", "update" ].forEach(( step ) => {
          it( `should fail and write nothing if '${ step }' meets ${ shown } from template '${ template }'`, () => {
              const { written, error } = run( content, { template, [ step ]: { a: 1 }});
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be(
                `Target 'name': '${ step }' needs a plain object, but template '${ template }' contains ${ shown }` );
              expect( written ).to.eql([ ]);
          });
        });
      });
    });
    it( "should name the first step if several steps are set", () => {
        const { error } = run([ ], { template: "named", merge: { a: 1 }, update: { a: 1 }});
        expect( error.message ).to.contain( "'merge' needs a plain object" );
    });
  });
});
