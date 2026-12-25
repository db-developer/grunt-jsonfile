/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "util" );
const expect = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "03.01.options.jsonfile.getOptions.spec.js", () => {
  let env;
  let options;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { env = await constants.env; options = await constants.options; });

  const jsonfile = require( "../../lib/options/jsonfile" );

  describe( "Testing exports of module 'options/jsonfile'", () => {
    it( "Function 'getOptions' should exist", () => {
        expect( jsonfile.getOptions ).not.to.be( undefined  );
        expect( jsonfile.getOptions ).not.to.be( null       );
        expect( jsonfile.getOptions ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getOptions' of module 'options/jsonfile' (unmocked)", () => {
    it( "should not be callable without arguments", () => {
        expect(() => { jsonfile.getOptions(); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
        });
    });
    it( "should be callable with argument 'task'", () => {
        expect(() => { jsonfile.getOptions( env.task ); }).not.to.throwException();
        // console.log( jsonfile.getOptions( env.task ));
        expect( JSON.stringify( jsonfile.getOptions( env.task )) === JSON.stringify( options )).to.be.ok();
    });
  });
  describe( "Testing function 'getOptions' of module 'options/jsonfile' (mocked)", () => {
    it( "should return default options if task.options() returns empty object", () => {
        const mockTask = {
          options: () => ({})
        };

        const result = jsonfile.getOptions( mockTask );

        expect(result).to.be.an("object");
        expect(result).to.eql({ EOF: false, templates: { }});
    });

    it( "should override default option EOF when provided", () => {
        const mockTask = {
          options: () => ({ EOF: true })
        };

        const result = jsonfile.getOptions( mockTask );

        expect(result.EOF).to.be(true);
    });

    it( "should preserve unknown custom options", () => {
        const mockTask = {
          options: () => ({ custom: 123 })
        };

        const result = jsonfile.getOptions( mockTask );

        expect(result.custom).to.be(123);
        expect(result.EOF).to.be(false);
    });

    it( "should override defaults but not mutate internal OPTIONS object", () => {
        const mockTask = {
          options: () => ({ EOF: true })
        };

        const result1 = jsonfile.getOptions( mockTask );
        expect(result1.EOF).to.be(true);

        const result2 = jsonfile.getOptions({ options: () => ({}) });
        expect(result2.EOF).to.be(false);
    });

    it( "should return a new object instance on every call", () => {
        const mockTask = {
          options: () => ({})
        };

        const result1 = jsonfile.getOptions( mockTask );
        const result2 = jsonfile.getOptions( mockTask );

        expect(result1 === result2).to.be(false);
    });

    it( "should perform only a shallow merge (nested objects by reference)", () => {
        const nested = { a: 1 };

        const mockTask = {
          options: () => ({ nested })
        };

        const result = jsonfile.getOptions( mockTask );

        expect(result.nested).to.be(nested);
    });

    it( "should throw if task is missing", () => {
        expect(() => {
          jsonfile.getOptions( undefined );
        }).to.throwException();
    });

    it( "should throw if task is null", () => {
        expect(() => {
          jsonfile.getOptions( null );
        }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });

    it( "should throw if task.options is not a function", () => {
        const mockTask = {
          options: null
        };

        expect(() => {
          jsonfile.getOptions( mockTask );
        }).to.throwException();
    });
  });
  describe( "Testing the values of the options with function 'getOptions' (#101)", () => {
    class Custom { constructor() { this.a = 1; }}

    const bare     = Object.assign( Object.create( null ), { a: 1 });
    const getValue = ( values ) => jsonfile.getOptions({ options: () => values });
    const fails    = ( values, path, expected, value ) => {
      expect(() => { getValue( values ); }).to.throwException(( error ) => {
        expect( error ).to.be.a( TypeError );
        expect( error.message ).to.be( `Invalid value for option '${ path }': expected ${ expected }, got ${ inspect( value )}` );
      });
    };

    [[ undefined, false ], [ null, false ], [ false, false ], [ true, true ]].forEach(([ value, result ]) => {
      it( `should return ${ result } for EOF: ${ inspect( value )}`, () => {
          expect( getValue({ EOF: value }).EOF ).to.be( result );
      });
    });
    [ 0, 1, "", "false", "true", { }, bare, [ ], () => true, new Date( 0 ), new Custom()].forEach(( value ) => {
      it( `should throw a TypeError for EOF: ${ inspect( value )}`, () => {
          fails({ EOF: value }, "EOF", "true, false, null or undefined", value );
      });
    });

    [ undefined, null ].forEach(( value ) => {
      it( `should return a new empty object for templates: ${ inspect( value )}`, () => {
          const result = getValue({ templates: value }).templates;
          expect( result ).to.eql({ });
          expect( getValue({ templates: value }).templates ).not.to.be( result );
      });
    });
    [{ }, Object.assign( Object.create( null ), { one: "file.json" }), { one: "file.json", two: { }, three: bare }].forEach(( value ) => {
      it( `should accept templates: ${ inspect( value )}`, () => {
          expect( getValue({ templates: value }).templates ).to.be( value );
      });
    });
    [ true, false, 0, 1, "", "file.json", [ ], () => ({ }), new Date( 0 ), new Custom()].forEach(( value ) => {
      it( `should throw a TypeError for templates: ${ inspect( value )}`, () => {
          fails({ templates: value }, "templates", "null, undefined or a plain object", value );
      });
    });

    [ undefined, null ].forEach(( value ) => {
      it( `should accept a named template that is ${ inspect( value )}`, () => {
          expect(() => { getValue({ templates: { name: value }}); }).not.to.throwException();
      });
    });
    [ true, false, 0, 1, "", [ ], () => ({ }), new Date( 0 ), new Custom(), new String( "a" )].forEach(( value ) => {
      it( `should throw a TypeError for a named template: ${ inspect( value )}`, () => {
          fails({ templates: { valid: { }, name: value }}, "templates.name",
                "null, undefined, a non-empty string or a plain object", value );
      });
    });

    it( "should not change the input", () => {
        const values = Object.freeze({ EOF: null, templates: null, custom: 1 });
        getValue( values );
        expect( values ).to.eql({ EOF: null, templates: null, custom: 1 });
    });
  });
});
