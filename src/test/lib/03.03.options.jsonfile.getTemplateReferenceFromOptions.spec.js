/**
 *  © 2026, slashlib.org.
 */
const { inspect } = require( "util" );
const expect = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "03.03.options.jsonfile.getTemplateReferenceFromOptions.spec.js", () => {
  let env;
  let options;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#62)
  before( async () => { env = await constants.env; options = await constants.options; });

  const jsonfile = require( "../../lib/options/jsonfile" );

  describe( "Testing exports of module 'options/jsonfile'", () => {
    it( "Function 'getTemplateReferenceFromOptions' should exist", () => {
        expect( jsonfile.getTemplateReferenceFromOptions ).not.to.be( undefined  );
        expect( jsonfile.getTemplateReferenceFromOptions ).not.to.be( null       );
        expect( jsonfile.getTemplateReferenceFromOptions ).to.be.a(   "function" );
    });
  });

  describe( "Testing function 'getTemplateReferenceFromOptions' (unmocked)", () => {

    it( "should throw if called without arguments", () => {
        expect(() => {
          jsonfile.getTemplateReferenceFromOptions();
        }).to.throwException();
    });

    it( "should resolve template name that points to JSON file", () => {
        const result = jsonfile.getTemplateReferenceFromOptions( env.grunt, env.task, "one" );
        expect( JSON.stringify(result) === JSON.stringify(env.grunt.file.readJSON("package.json"))).to.be.ok();
    });

    it( "should resolve template name that points to object literal", () => {
        const result = jsonfile.getTemplateReferenceFromOptions( env.grunt, env.task, "two" );
        expect( JSON.stringify(result) === JSON.stringify(options.templates.two)).to.be.ok();
    });
  });

  describe( "Testing function 'getTemplateReferenceFromOptions' (mocked)", () => {

    // without named templates the caller reads the string as a file path (#102)
    [
      [ "not set",   {                      }],
      [ "undefined", { templates: undefined }],
      [ "null",      { templates: null      }]
    ].forEach(([ title, options ]) => {
      it( `should return undefined if options.templates is ${ title }`, () => {
          const result = jsonfile.getTemplateReferenceFromOptions({ }, { options: () => options }, "x" );
          expect( result ).to.be( undefined );
      });
    });

    [ true, false, 0, 1, "", "x", [ ], () => { }].forEach(( templates ) => {
      it( `should throw if options.templates is invalid: ${ inspect( templates )}`, () => {
          expect(() => {
            jsonfile.getTemplateReferenceFromOptions({ }, { options: () => ({ templates })}, "x" );
          }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.contain( "Invalid value for option 'templates'" );
          });
      });
    });

    it( "should return undefined if template name does not exist", () => {
        const mockTask = {
          options: () => ({
            templates: { existing: {} }
          })
        };

        const mockGrunt = {};

        const result = jsonfile.getTemplateReferenceFromOptions(
          mockGrunt,
          mockTask,
          "missing"
        );

        expect(result).to.be(undefined);
    });

    [ undefined, null ].forEach(( value ) => {
      it( `should return undefined if the named template is ${ value }`, () => {
          const task = { options: () => ({ templates: { name: value }})};
          expect( jsonfile.getTemplateReferenceFromOptions({ }, task, "name" )).to.be( undefined );
      });
    });

    it( "should not find names that Object.prototype defines (#101)", () => {
        const task = { options: () => ({ templates: { }})};
        expect( jsonfile.getTemplateReferenceFromOptions({ }, task, "toString"    )).to.be( undefined );
        expect( jsonfile.getTemplateReferenceFromOptions({ }, task, "constructor" )).to.be( undefined );
    });

    it( "should return object template directly if value is plain object", () => {
        const templateObj = { a: 1 };

        const mockTask = {
          options: () => ({
            templates: { test: templateObj }
          })
        };

        const mockGrunt = {};

        const result = jsonfile.getTemplateReferenceFromOptions(
          mockGrunt,
          mockTask,
          "test"
        );

        expect(result).to.be(templateObj);
    });

    it( "should load template from JSON file if template value is string", () => {
        const mockTask = {
          options: () => ({
            templates: { fileTemplate: "path/to/file.json" }
          })
        };

        const mockGrunt = {
          file: {
            exists:   () => true,
            readJSON: (path) => {
              expect(path).to.be("path/to/file.json");
              return { loaded: true };
            }
          }
        };

        const result = jsonfile.getTemplateReferenceFromOptions(
          mockGrunt,
          mockTask,
          "fileTemplate"
        );

        expect(result).to.eql({ loaded: true });
    });

    it( "should return null if the file of the named template contains null (#114)", () => {
        const grunt = { file: { exists: () => true, readJSON: () => null }};
        const task  = { options: () => ({ templates: { name: "null.json" }})};
        expect( jsonfile.getTemplateReferenceFromOptions( grunt, task, "name" )).to.be( null );
    });

    it( "should name the target, the template and the file if the file of a named template does not exist (#138)", () => {
        const calls = [ ];
        const grunt = { file: {
          exists:   ( path ) => { calls.push([ "exists", path ]); return false; },
          readJSON: ( path ) => { calls.push([ "read",   path ]); return { }; }
        }};
        const task  = { target: "target1", options: () => ({ templates: { tmpl1: "missing.json" }})};
        expect(() => { jsonfile.getTemplateReferenceFromOptions( grunt, task, "tmpl1" ); }).to.throwException(( error ) => {
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( "Target 'target1': named template 'tmpl1' names a file that does not exist: 'missing.json'" );
        });
        expect( calls ).to.eql([[ "exists", "missing.json" ]]);
    });

    it( "should pass on the error of grunt if the file of a named template exists but cannot be read (#138)", () => {
        const failure = new Error( "Unable to parse \"broken.json\" file" );
        const grunt   = { file: { exists: () => true, readJSON: () => { throw failure; }}};
        const task    = { target: "target1", options: () => ({ templates: { tmpl1: "broken.json" }})};
        expect(() => { jsonfile.getTemplateReferenceFromOptions( grunt, task, "tmpl1" ); }).to.throwException(( error ) => {
          expect( error ).to.be( failure );
        });
    });

    it( "should throw if grunt.file.readJSON is missing when template is string", () => {
        const mockTask = {
          options: () => ({
            templates: { fileTemplate: "file.json" }
          })
        };

        const mockGrunt = {};

        expect(() => {
          jsonfile.getTemplateReferenceFromOptions(
            mockGrunt,
            mockTask,
            "fileTemplate"
          );
        }).to.throwException();
    });

    it( "should throw if template value has invalid type", () => {
        const mockTask = {
          options: () => ({
            templates: { invalid: 42 }
          })
        };

        const mockGrunt = {};

        expect(() => {
          jsonfile.getTemplateReferenceFromOptions(
            mockGrunt,
            mockTask,
            "invalid"
          );
        }).to.throwException();
    });

    it( "should throw if task is undefined", () => {
        expect(() => {
          jsonfile.getTemplateReferenceFromOptions({}, undefined, "x");
        }).to.throwException();
    });

    it( "should throw if task.options is not a function", () => {
        const mockTask = {
          options: null
        };

        expect(() => {
          jsonfile.getTemplateReferenceFromOptions({}, mockTask, "x");
        }).to.throwException();
    });

  });
});