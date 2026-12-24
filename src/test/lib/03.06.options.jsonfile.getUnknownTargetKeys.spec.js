/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "util" );
const expect      = require( "expect.js" );

describe( "03.06.options.jsonfile.getUnknownTargetKeys.spec.js", () => {
  const jsonfile = require( "../../lib/options/jsonfile" );

  class Custom { constructor() { this.a = 1; }}

  describe( "Testing exports of module 'options/jsonfile'", () => {
    it( "Function 'getUnknownTargetKeys' should exist", () => {
        expect( jsonfile.getUnknownTargetKeys ).not.to.be( undefined  );
        expect( jsonfile.getUnknownTargetKeys ).not.to.be( null       );
        expect( jsonfile.getUnknownTargetKeys ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'getUnknownTargetKeys' (#137)", () => {
    [ undefined, null ].forEach(( data ) => {
      it( `should return an empty array for ${ data }`, () => {
          expect( jsonfile.getUnknownTargetKeys( data )).to.eql([ ]);
      });
    });
    // getTargetConfig rejects these values before the keys are looked at
    [ "abc", 1, true, [ "a" ], () => ({ }), new Custom()].forEach(( data ) => {
      it( `should return an empty array for ${ inspect( data )}, which is not a plain object`, () => {
          expect( jsonfile.getUnknownTargetKeys( data )).to.eql([ ]);
      });
    });
    it( "should return an empty array for an empty target", () => {
        expect( jsonfile.getUnknownTargetKeys({ })).to.eql([ ]);
    });
    it( "should not report the properties of the task and 'options'", () => {
        const data = { template: "a", set: { }, merge: { }, update: { }, dest: "a.json", options: { EOF: true }};
        expect( jsonfile.getUnknownTargetKeys( data )).to.eql([ ]);
    });
    it( "should report unknown properties in the order of the target", () => {
        const data = { temlpate: "tmpl1", dest: "a.json", mrege: { a: 1 }};
        expect( jsonfile.getUnknownTargetKeys( data )).to.eql([ "temlpate", "mrege" ]);
    });
    it( "should report the file properties of Grunt, which the task does not use", () => {
        const data = { src: [ "a.json" ], files: { "b.json": [ "a.json" ]}, expand: true, cwd: "src", dest: "a.json" };
        expect( jsonfile.getUnknownTargetKeys( data )).to.eql([ "src", "files", "expand", "cwd" ]);
    });
    it( "should report a property whose value is undefined or null", () => {
        expect( jsonfile.getUnknownTargetKeys({ a: undefined, b: null })).to.eql([ "a", "b" ]);
    });
    it( "should not change the input", () => {
        const data = Object.freeze({ temlpate: "tmpl1", dest: "a.json" });
        jsonfile.getUnknownTargetKeys( data );
        expect( data ).to.eql({ temlpate: "tmpl1", dest: "a.json" });
    });
  });
});
