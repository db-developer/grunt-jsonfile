# make targets of Gruntfile.js and package.json

This guide assumes, that you are familiar with the use of [git](https://git-scm.com/ "Homepage of GIT"), [npm](https://npmjs.com "Homepage of npm") and [grunt](https://gruntjs.com "Homepage of grunt").

1. git fork [grunt-jsonfile plugin for grunt](https://github.com/db-developer/grunt-jsonfile) (<https://github.com/db-developer/grunt-jsonfile.git>)
2. cd into the forked grunt-jsonfile directory
3. open a shell
4. make sure your environment knows about the path to Node.js (version 24 or later)
5. run <code>npm install</code>

## testing

The code of grunt-jsonfile is tested with [mocha](https://mochajs.org/ "Homepage of mocha") and [expect.js](https://github.com/Automattic/expect.js); [nyc](https://istanbul.js.org/ "Homepage of istanbul") measures the code coverage in the same run. The tests are located in the directory <code>src/test/lib</code>.
Open a shell to run the tests, make sure the environment is set, cd into the forked grunt-jsonfile directory and run: <code>grunt test</code>.
Before the tests, the task checks for outdated devDependencies (<code>check_outdated</code>, which needs network access) and lints the code with ESLint.

## code coverage

Run <code>grunt coverage</code> to run the tests with code coverage, without the check for outdated devDependencies. The thresholds are 100 % for lines, statements, functions and branches.
The results of a code coverage run are located in the directory <code>dist/coverage</code>.

## api docs

Open a shell to run generation of api docs. Make sure the environment is set, cd into the forked grunt-jsonfile directory and run: <code>grunt docs</code>.
jsdoc2md generates the API documentation from the JSDoc comments in <code>src/lib</code> into the directory <code>docs/api.md</code>, with the index <code>docs/api.index.md</code>.

## building

<code>grunt build</code> lints the code, bundles <code>src/lib</code> with Rollup and writes the package, including its <code>package.json</code>, into the directory <code>build</code>.
<code>grunt dist</code> packs <code>build</code> into <code>dist/grunt-jsonfile-&lt;version&gt;.tgz</code>; run <code>grunt build</code> first.
<code>grunt all</code> runs <code>test</code>, <code>docs</code>, <code>build</code>, <code>dist</code> and <code>deploy</code>; <code>deploy</code> copies the <code>.tgz</code> to <code>../../_packages_</code>, outside the repository.

## npm integration

All grunt tasks can be run by npm. See the <code>scripts</code> section of <code>package.json</code>. Open a shell, make sure the environment is set, cd into the forked grunt-jsonfile directory and run:

- <code>npm run all</code> for a complete run of <code>grunt all</code> (tests, api docs, build, package and deploy).
- <code>npm run build</code> for building the package into <code>build</code>.
- <code>npm run coverage</code> for running code coverage.
- <code>npm run docs</code> for generating the api docs.
- <code>npm run test</code> for running tests.

## feedback

Do you feel this guide is missing essential information? Found any typos or amused by the translation? Please do not hesitate to file an issue on github!

<!-- markdownlint-configure-file { "MD033": { "allowed_elements": [ "code" ] } } -->
