/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "node:util" );
const expect      = require( "expect.js" );

describe( "03.05.options.jsonfile.validateJSONValue.spec.js", () => {
  const jsonfile = require( "../../lib/options/jsonfile" );

  class Custom { constructor() { this.a = 1; }}

  const EXPECTED = "a JSON value or a valid Date";
  const bare     = Object.assign( Object.create( null ), { a: 1 });

  // values that JSON does not know
  const unsupported = [
    () => true, Symbol( "s" ), 10n, NaN, Infinity, -Infinity, new Date( "abc" ), new URL( "https://example.org" ),
    new Map([[ "a", 1 ]]), new Set([ 1 ]), /a/, Buffer.from( "a" ), new Custom(), new String( "a" )
  ];

  const fails = ( callback, path, value ) => {
    expect( callback ).to.throwException(( error ) => {
      expect( error ).to.be.a( TypeError );
      expect( error.message ).to.be( `Invalid value for option '${ path }': expected ${ EXPECTED }, got ${ inspect( value )}` );
    });
  };

  describe( "Testing exports of module 'options/jsonfile'", () => {
    it( "Function 'validateJSONValue' should exist", () => {
        expect( jsonfile.validateJSONValue ).not.to.be( undefined  );
        expect( jsonfile.validateJSONValue ).not.to.be( null       );
        expect( jsonfile.validateJSONValue ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'validateJSONValue' (#121)", () => {
    [
      undefined, null, "", "text", 0, -1.5, true, false, { }, [ ], bare, new Date( 0 ), [ undefined ], new Array( 2 ),
      { a: [{ b: [ null, { c: new Date( 0 ), d: undefined }]}]}
    ].forEach(( value ) => {
      it( `should accept ${ inspect( value, { depth: null })}`, () => {
          expect( jsonfile.validateJSONValue( "name", value )).to.be( undefined );
      });
    });
    unsupported.forEach(( value ) => {
      it( `should throw a TypeError that names the place of ${ inspect( value )}`, () => {
          fails(() => { jsonfile.validateJSONValue( "name", value ); }, "name", value );
          fails(() => { jsonfile.validateJSONValue( "name", { a: [ 1, { b: value }]}); }, "name.a[1].b", value );
      });
    });
  });

  describe( "Testing that options and targets use 'validateJSONValue' (#121)", () => {
    const callback = () => true;

    [ "template", "set", "merge", "update" ].forEach(( name ) => {
      it( `should throw for an unsupported value in '${ name }' of a target`, () => {
          const data = { [ name ]: { a: [ callback ]}};
          fails(() => { jsonfile.getTargetConfig({ target: "name", data }); }, `${ name }.a[0]`, callback );
      });
    });
    it( "should throw for an unsupported value in a named template", () => {
        const options = { templates: { tmpl: { a: callback }}};
        fails(() => { jsonfile.getOptions({ options: () => options }); }, "templates.tmpl.a", callback );
    });
  });
});
