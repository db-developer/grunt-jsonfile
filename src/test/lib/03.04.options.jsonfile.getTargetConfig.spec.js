/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "util" );
const expect      = require( "expect.js" );

describe( "03.04.options.jsonfile.getTargetConfig.spec.js", () => {
  const jsonfile = require( "../../lib/options/jsonfile" );

  class Custom { constructor() { this.a = 1; }}

  const bare      = Object.assign( Object.create( null ), { a: 1 });
  const getConfig = ( data ) => jsonfile.getTargetConfig({ target: "name", data });
  const fails     = ( data, path, expected, value ) => {
    expect(() => { getConfig( data ); }).to.throwException(( error ) => {
      expect( error ).to.be.a( TypeError );
      expect( error.message ).to.be( `Invalid value for option '${ path }': expected ${ expected }, got ${ inspect( value )}` );
    });
  };

  describe( "Testing exports of module 'options/jsonfile'", () => {
    it( "Function 'getTargetConfig' should exist", () => {
        expect( jsonfile.getTargetConfig ).not.to.be( undefined  );
        expect( jsonfile.getTargetConfig ).not.to.be( null       );
        expect( jsonfile.getTargetConfig ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'getTargetConfig' with the configuration of a target", () => {
    const defaults = { template: undefined, set: undefined, merge: undefined, update: undefined, dest: [ "name.json" ]};

    [ undefined, null ].forEach(( task ) => {
      it( `should throw if task is ${ task }`, () => {
          expect(() => { jsonfile.getTargetConfig( task ); }).to.throwException();
      });
    });
    [ undefined, null, { }, { unknown: 1 }].forEach(( data ) => {
      it( `should return the defaults, without unknown keys, for ${ inspect( data )}`, () => {
          expect( getConfig( data )).to.eql( defaults );
      });
    });
    [ true, false, 0, 1, "", "file.json", [ ], () => ({ }), new Custom()].forEach(( data ) => {
      it( `should throw a TypeError that names the target for ${ inspect( data )}`, () => {
          fails( data, "name", "a plain object", data );
      });
    });
    it( "should return a new object and not change the input", () => {
        const dest = Object.freeze([ "a.json", "b.json" ]);
        const data = Object.freeze({ template: null, set: false, dest });
        const result = getConfig( data );
        expect( result.dest ).to.eql( dest );
        expect( result.dest ).not.to.be( dest );
        expect( data ).to.eql({ template: null, set: false, dest: [ "a.json", "b.json" ]});
    });
  });

  describe( "Testing function 'getTargetConfig' with the property 'template'", () => {
    [ undefined, null ].forEach(( template ) => {
      it( `should return undefined for ${ template }`, () => {
          expect( getConfig({ template }).template ).to.be( undefined );
      });
    });
    [ "name", "file.json", { }, { a: 1 }, bare ].forEach(( template ) => {
      it( `should accept ${ inspect( template )}`, () => {
          expect( getConfig({ template }).template ).to.be( template );
      });
    });
    [ true, false, 0, 1, "", [ ], () => ({ }), new Date( 0 ), new Custom(), new String( "a" )].forEach(( template ) => {
      it( `should throw a TypeError for ${ inspect( template )}`, () => {
          fails({ template }, "template", "null, undefined, a non-empty string or a plain object", template );
      });
    });
  });

  [ "set", "merge", "update" ].forEach(( name ) => {
    describe( `Testing function 'getTargetConfig' with the property '${ name }'`, () => {
      [ undefined, null, false ].forEach(( value ) => {
        it( `should return undefined for ${ value }, so the step is skipped`, () => {
            expect( getConfig({ [ name ]: value })[ name ]).to.be( undefined );
        });
      });
      [{ }, { a: undefined }, bare ].forEach(( value ) => {
        it( `should accept ${ inspect( value )}`, () => {
            expect( getConfig({ [ name ]: value })[ name ]).to.be( value );
        });
      });
      [ true, 0, 1, "", "false", [ ], () => ({ }), new Date( 0 ), new Custom()].forEach(( value ) => {
        it( `should throw a TypeError for ${ inspect( value )}`, () => {
            fails({ [ name ]: value }, name, "false, null, undefined or a plain object", value );
        });
      });
    });
  });

  describe( "Testing function 'getTargetConfig' with the property 'dest'", () => {
    [ undefined, null ].forEach(( dest ) => {
      it( `should return the default '<target>.json' for ${ dest }`, () => {
          expect( getConfig({ dest }).dest ).to.eql([ "name.json" ]);
      });
    });
    [[ "a.json", [ "a.json" ]], [[ "a.json" ], [ "a.json" ]], [[ "a.json", "b.json" ], [ "a.json", "b.json" ]]].forEach(([ dest, result ]) => {
      it( `should return an array of paths for ${ inspect( dest )}`, () => {
          expect( getConfig({ dest }).dest ).to.eql( result );
      });
    });
    [ true, false, 0, 1, "", { }, bare, () => "a", new Date( 0 ), new Custom(), [ ], [ "" ], [ "a.json", 1 ], [ "a.json", null ], new Array( 1 )].forEach(( dest ) => {
      it( `should throw a TypeError for ${ inspect( dest )}`, () => {
          fails({ dest }, "dest", "null, undefined, a non-empty string or a non-empty array of non-empty strings", dest );
      });
    });
  });
});