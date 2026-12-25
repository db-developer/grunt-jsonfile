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

  // the text of a file: every line break is the line ending of the platform (#136)
  const lines = ( text ) => text.replace( /\n/g, os.EOL );

  // hand-written stub of grunt.util.normalizelf: converts every line ending to os.EOL
  const util  = { normalizelf: ( text ) => text.replace( /\r\n|\n/g, os.EOL ) };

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
        expect( env.grunt.file.read( path )).to.be( lines( JSON.stringify( content, null, 2 )) + os.EOL );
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
        // update changes only what the template has; the template of the target is empty (#134)
        expectFiles({ });
    });
  });
  describe( "Testing function 'runTask' with the line endings of the written file (#136)", () => {
    const dest     = "./src/test/tmp/lineendings.json";
    const template = { a: 1, b: [ 1, 2 ], c: { d: "line1\nline2" }};

    // runs the task with the real grunt and returns the text of the written file
    function write( EOF ) {
      if ( env.grunt.file.exists( dest )) { env.grunt.file.delete( dest ); }
      jsonfile.runTask( env.grunt, { options: () => ({ EOF }), target: "target", data: { template, dest }});
      return env.grunt.file.read( dest );
    }

    [
      [ false, ""     ],
      [ true,  os.EOL ]
    ].forEach(([ EOF, eof ]) => {
      it( `should end every line with the line ending of the platform if EOF is ${ EOF }`, () => {
          const text = write( EOF );
          expect( text ).to.be( lines( JSON.stringify( template, null, 2 )) + eof );
          // no line ending of another platform is left between the line endings of this platform
          text.split( os.EOL ).forEach(( line ) => { expect( line ).not.to.match( /[\r\n]/ ); });
      });
    });
    it( "should keep a line break in a string value escaped", () => {
        const text = write( false );
        expect( text ).to.contain( '"d": "line1\\nline2"' );
        expect( JSON.parse( text )).to.eql( template );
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
    // the file does not exist: the task names the template instead of passing on the error of grunt (#138)
    it( "should fail with an error that names the template if the file does not exist, and write nothing", () => {
        const calls   = [ ];
        const grunt   = { file: {
          exists:   ( path ) => { calls.push( `exists ${ path }` ); return false; },
          readJSON: ( path ) => { calls.push( `read ${ path }`   ); return { }; },
          write:    ( path ) => { calls.push( `write ${ path }`  ); }
        }};
        const task    = { options: () => ({ }), target: "target", data: { template: "missing.json", dest }};
        expect(() => { jsonfile.runTask( grunt, task ); }).to.throwException(( error ) => {
          expect( error.message ).to.be(
            "Target 'target': template 'missing.json' is neither a named template nor a file (no named templates)" );
        });
        expect( calls ).to.eql([ "exists missing.json" ]);
    });
    it( "should pass on the error of grunt if the file exists but cannot be read, and write nothing", () => {
        const failure = new Error( "cannot read" );
        const calls   = [ ];
        const grunt   = { file: {
          exists:   ( path ) => { calls.push( `exists ${ path }` ); return true; },
          readJSON: ( path ) => { calls.push( `read ${ path }`   ); throw failure; },
          write:    ( path ) => { calls.push( `write ${ path }`  ); }
        }};
        const task    = { options: () => ({ }), target: "target", data: { template: "broken.json", dest }};
        expect(() => { jsonfile.runTask( grunt, task ); }).to.throwException(( error ) => {
          expect( error ).to.be( failure );
        });
        expect( calls ).to.eql([ "exists broken.json", "read broken.json" ]);
    });
  });
  describe( "Testing function 'runTask' with the real grunt and a template that cannot be found (#138)", () => {
    const dest = "./src/test/tmp/notfound.json";

    it( "should name the template and write nothing if the file does not exist", () => {
        if ( env.grunt.file.exists( dest )) { env.grunt.file.delete( dest ); }
        const task = { options: () => ({ templates: { tmpl1: { a: 1 }}}), target: "target1", data: { template: "tmpl1x", dest }};
        expect(() => { jsonfile.runTask( env.grunt, task ); }).to.throwException(( error ) => {
          expect( error.message ).to.be(
            "Target 'target1': template 'tmpl1x' is neither a named template nor a file (named templates: tmpl1)" );
        });
        expect( env.grunt.file.exists( dest )).to.be( false );
    });
    it( "should name the named template and its file if the file does not exist", () => {
        const task = { options: () => ({ templates: { tmpl1: "src/test/tmp/missing.json" }}), target: "target1", data: { template: "tmpl1", dest }};
        expect(() => { jsonfile.runTask( env.grunt, task ); }).to.throwException(( error ) => {
          expect( error.message ).to.be(
            "Target 'target1': named template 'tmpl1' names a file that does not exist: 'src/test/tmp/missing.json'" );
        });
    });
    // grunt merges the options of the task and of the target shallowly: options.templates of the target
    // replaces all templates of the task level (README, "defining templates")
    it( "should not find a template of the task level if the target sets options.templates", () => {
        const path = [ env.name, env.task.target, "options" ];
        env.grunt.config.set( path, { templates: { own: { b: 1 }}});
        try {
          expect(() => { jsonfile.getTemplate( env.grunt, env.task, { template: "two" }); }).to.throwException(( error ) => {
            expect( error.message ).to.be(
              `Target '${ env.task.target }': template 'two' is neither a named template nor a file (named templates: own)` );
          });
          expect( jsonfile.getTemplate( env.grunt, env.task, { template: "own" })).to.eql({ b: 1 });
        }
        finally { env.grunt.config.set( path, undefined ); }
    });
  });
  describe( "Testing function 'runTask' with the values of options and target (#101)", () => {
    // runs the task with a stub of grunt.file and returns the calls of it
    function run( options, data ) {
      const calls = [ ];
      const grunt = { util, file: {
        exists:   (               ) => true,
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
          expect( error.message ).to.contain( `Invalid value for option '${ path }'` );
          expect( calls ).to.eql([ ]);
      });
    });
    it( "should write an empty object to '<target>.json' if the target sets nothing", () => {
        expect( run({ }, undefined )).to.eql({ calls: [[ "write", "name.json", "{}" ]], error: undefined });
    });
    it( "should skip 'set', 'merge' and 'update' if they are false", () => {
        const { calls, error } = run({ }, { template: { a: 1 }, set: false, merge: false, update: false, dest: "a.json" });
        expect( error ).to.be( undefined );
        expect( calls ).to.eql([[ "write", "a.json", lines( '{\n  "a": 1\n}' )]]);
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
      const grunt   = { util, file: {
        exists:   (      ) => true,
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
            expect( written ).to.eql([ lines( JSON.stringify( content, null, 2 ))]);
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
  describe( "Testing function 'runTask' with the rules of 'set', 'merge' and 'update' (#134)", () => {
    const dest = "./src/test/tmp/rules.json";

    // runs the target with the real grunt: grunt.config.process copies the target as Grunt does for task.data
    function write( data ) {
      if ( env.grunt.file.exists( dest )) { env.grunt.file.delete( dest ); }
      jsonfile.runTask( env.grunt, { options: () => ({ }), target: "target", data: env.grunt.config.process({ ...data, dest })});
      return JSON.parse( env.grunt.file.read( dest ));
    }

    const template = { a: [ 1, 2, 3 ], o: { x: 1, y: 2 }};

    it( "should keep for null, remove for undefined and write a removed position as null with 'update'", () => {
        expect( write({ template, update: { a: [ 5, undefined, null ], o: { x: null, y: undefined, z: 3 }, b: 1 }}))
          .to.eql({ a: [ 5, null, 3 ], o: { x: 1 }});
    });
    it( "should keep the element at a hole of the source array", () => {
        const holes = Object.assign( new Array( 2 ), { 1: 9 }); // array literals with holes are refused by the linter
        expect( write({ template, update: { a: holes }})).to.eql({ a: [ 1, 9, 3 ], o: { x: 1, y: 2 }});
    });
    it( "should add elements and keys with 'merge'", () => {
        expect( write({ template, merge: { a: [ null, null, null, 4 ], o: { z: 3 }, b: 1 }}))
          .to.eql({ a: [ 1, 2, 3, 4 ], o: { x: 1, y: 2, z: 3 }, b: 1 });
    });
    it( "should write an array of 'set' as it is, with undefined as null", () => {
        expect( write({ template, set: { a: [ undefined, 3 ]}})).to.eql({ a: [ null, 3 ], o: { x: 1, y: 2 }});
    });
  });
  describe( "Testing function 'runTask' with unknown target properties (#137)", () => {
    const dest = "./src/test/tmp/unknown.json";

    // runs the task with a stub of grunt and returns the calls of grunt.verbose and grunt.file in their order
    function run( data ) {
      const calls = [ ];
      const grunt = { util,
        verbose: { writeln:  ( line ) => { calls.push([ "log",   line ]); }},
        file:    { exists:   (      ) => true,
                   readJSON: ( path ) => { calls.push([ "read",  path ]); return { }; },
                   write:    ( path ) => { calls.push([ "write", path ]); }}
      };
      let error;
      try { jsonfile.runTask( grunt, { target: "target1", data, options: () => ({ }) }); }
      catch ( failure ) { error = failure; }
      return { calls, error };
    }

    // runs the task with the real grunt and returns what grunt writes to its output stream
    function output( verbose, data ) {
      const log      = env.grunt.log.options;
      const stream   = log.outStream;
      const previous = env.grunt.option( "verbose" );
      const written  = [ ];
      env.grunt.option( "verbose", verbose );
      log.outStream = { write: ( text ) => { written.push( text ); }};
      try { jsonfile.runTask( env.grunt, { target: "target1", data, options: () => ({ }) }); }
      finally {
        log.outStream = stream;
        env.grunt.option( "verbose", previous );
      }
      return written.join( "" );
    }

    it( "should name the target and the unknown properties before it reads the template, and write the file", () => {
        const { calls, error } = run({ temlpate: "tmpl1", template: "file.json", mrege: { a: 1 }, dest: "a.json" });
        expect( error ).to.be( undefined );
        expect( calls ).to.eql([
          [ "log",   "Target 'target1': unknown properties are ignored: temlpate, mrege" ],
          [ "read",  "file.json" ],
          [ "write", "a.json"    ]
        ]);
    });
    it( "should name 'src' and 'files', which the task does not use", () => {
        const { calls } = run({ src: [ "a.json" ], files: { "b.json": [ "a.json" ]}, dest: "a.json" });
        expect( calls[ 0 ]).to.eql([ "log", "Target 'target1': unknown properties are ignored: src, files" ]);
    });
    it( "should log nothing if the target has no unknown properties", () => {
        const { calls } = run({ template: { a: 1 }, set: { }, merge: { }, update: { }, dest: "a.json", options: { }});
        expect( calls ).to.eql([[ "write", "a.json" ]]);
    });
    it( "should log nothing if the target has an invalid value", () => {
        const { calls, error } = run({ temlpate: "tmpl1", set: 1 });
        expect( error ).to.be.a( TypeError );
        expect( calls ).to.eql([ ]);
    });
    it( "should show the line with the real grunt and --verbose", () => {
        expect( output( true, { temlpate: "tmpl1", dest })).to.contain(
          "Target 'target1': unknown properties are ignored: temlpate\n" );
    });
    it( "should show nothing with the real grunt and without --verbose", () => {
        expect( output( false, { temlpate: "tmpl1", dest })).to.be( "" );
    });
  });
});
