/**
 *  © 2020, db-developer.
 */
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "10.00.index.spec.js", () => {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { env = await constants.env; });

  const index = require( "../../lib/index" );

  describe( "Testing exports of module 'lib (lib/index)'", () => {
    it( "Function 'registerMultiTask' should exist", () => {
        expect( index.registerMultiTask ).not.to.be( undefined  );
        expect( index.registerMultiTask ).not.to.be( null       );
        expect( index.registerMultiTask ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'createTaskFunction' of module 'lib (lib/index)'", () => {

    // grunt stub: records every call of grunt.log.error
    function gruntstub() {
      const errors = [ ];
      return { errors, log: { error: ( error ) => { errors.push( error ); }}};
    }

    // task stub: records the calls of task.async() and of the done callback
    function taskstub() {
      const calls = { async: 0, done: [ ]};
      let   ondone;
      const finished = new Promise(( resolve ) => { ondone = resolve; });
      const task = {
        async: () => {
          calls.async++;
          return ( ...args ) => { calls.done.push( args ); ondone( args ); };
        }
      };
      return { calls, finished, task };
    }

    // run stub: returns a promise the test settles itself
    function deferredrun() {
      const deferred = { calls: [ ]};
      deferred.promise = new Promise(( resolve, reject ) => {
        deferred.resolve = resolve;
        deferred.reject  = reject;
      });
      deferred.run = ( grunt, task ) => { deferred.calls.push({ grunt, task }); return deferred.promise; };
      return deferred;
    }

    // replaces 'runTask' of the tasks module while 'fn' runs
    function withRunTask( runTask, fn ) {
      const original = require( "../../lib/tasks" ).runTask;
      require( "../../lib/tasks" ).runTask = runTask;
      return Promise.resolve().then( fn ).finally(() => { require( "../../lib/tasks" ).runTask = original; });
    }

    // lets pending promise callbacks run
    const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

    it( "Function 'createTaskFunction' should exist", () => {
        expect( index.createTaskFunction ).not.to.be( undefined  );
        expect( index.createTaskFunction ).not.to.be( null       );
        expect( index.createTaskFunction ).to.be.a(   "function" );
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should throw TypeError if 'grunt' is ${ value }`, () => {
          expect(() => { index.createTaskFunction( value ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "createTaskFunction: missing parameter 'grunt'" );
          });
      });
      it( `should use 'runTask' if 'run' is ${ value }`, ( done ) => {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                      () => {
                        index.createTaskFunction( grunt, value ).call( t.task );
                        return t.finished;
                      })
            .then(() => {
                    expect( calls.length     ).to.be( 1      );
                    expect( calls[ 0 ].grunt ).to.be( grunt  );
                    expect( calls[ 0 ].task  ).to.be( t.task );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "should return a function", () => {
        expect( index.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
    });
    it( "should call 'task.async()' when the task runs", () => {
        const t = taskstub();
        index.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
        expect( t.calls.async ).to.be( 1 );
    });
    it( "should pass 'grunt' and the task to 'run'", ( done ) => {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        index.createTaskFunction( grunt, deferred.run ).call( t.task );
        tick().then(() => {
                expect( deferred.calls.length     ).to.be( 1      );
                expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
                expect( deferred.calls[ 0 ].task  ).to.be( t.task );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should not finish the task before 'run' has settled", ( done ) => {
        const deferred = deferredrun();
        const t        = taskstub();
        index.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        tick().then(() => {
                expect( t.calls.done.length ).to.be( 0 );
                deferred.resolve();
                return t.finished;
               })
              .then(() => {
                expect( t.calls.done.length ).to.be( 1 );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should call 'done()' without arguments if 'run' resolves", ( done ) => {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        index.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        t.finished.then(( args ) => {
                    expect( args         ).to.eql( [ ] );
                    expect( grunt.errors ).to.eql( [ ] );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' rejects (#215)", ( done ) => {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const failure  = new Error( "run failed" );
        index.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( failure );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ] ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' throws (#215)", ( done ) => {
        const grunt   = gruntstub();
        const t       = taskstub();
        const failure = new Error( "run failed" );
        index.createTaskFunction( grunt, () => { throw failure; }).call( t.task );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ] ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    [ undefined, null, false, "run failed" ].forEach(( value ) => {
      it( `should pass an Error to 'done' if 'run' rejects with ${ JSON.stringify( value )} (#215)`, ( done ) => {
          const deferred = deferredrun();
          const t        = taskstub();
          index.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
          deferred.reject( value );
          t.finished.then(( args ) => {
                      expect( args.length       ).to.be( 1 );
                      expect( args[ 0 ]         ).to.be.an( Error );
                      expect( args[ 0 ].message ).to.be( String( value ));
                      done();
                     })
                    .catch(( error ) => { done( error ); });
      });
    });
    it( "should register a task function created by 'createTaskFunction'", ( done ) => {
        let   callArgs;
        const grunt = gruntstub();
        grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
        index.registerMultiTask( grunt );
        expect( callArgs[ 2 ]).to.be.a( "function" );
        const t = taskstub();
        callArgs[ 2 ].call( t.task );
        expect( t.calls.async ).to.be( 1 );
        // the stubs provide neither grunt API nor task options, so the real 'runTask' fails
        t.finished.then(( args ) => {
                    expect( args.length ).to.be( 1 );
                    expect( args[ 0 ]   ).to.be.an( Error );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
  });

  describe( "Testing function 'registerMultiTask' of module 'lib (lib/index)'", () => {
    it( "should be callable with argument 'grunt'", () => {
        expect(() => { index.registerMultiTask( env.grunt ); }).not.to.throwException();
    });
  });
});
