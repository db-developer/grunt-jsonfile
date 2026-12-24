/**
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Build tool, not part of the package: writes the manifest of the package
 *  (build/package.json) from the root package.json. grunt-jsonfile cannot
 *  write its own manifest with its own task, so the build uses this tool.
 */
"use strict";

const os            = require( "os" );

/**
 *  Fields of the root package.json that do not belong into the manifest
 *  of the published package. `peerDependencies` stay: npm reads them when a
 *  project installs the package.
 */
const DEVFIELDS     = [ "scripts", "devDependencies" ];

/**
 *  Returns the manifest of the published package: a copy of `pkg` without
 *  the fields in `DEVFIELDS`. `pkg` is not changed.
 *
 *  @param   {Object} pkg - The content of the root package.json.
 *  @returns {Object} The manifest.
 *  @throws  {TypeError} If `pkg` is `undefined` or `null`.
 */
module.exports.toManifest = function toManifest( pkg ) {
  if ( pkg === undefined || pkg === null ) {
       throw new TypeError( "toManifest: missing parameter 'pkg'" );
  }
  const manifest = structuredClone( pkg );
  DEVFIELDS.forEach(( field ) => { delete manifest[ field ]; });
  return manifest;
}

/**
 *  Reads the package.json `src` and writes its manifest (see `toManifest`)
 *  to `dest`, indented with 2 spaces and terminated with `os.EOL`. Every
 *  line break is the line ending of the platform (`grunt.util.normalizelf`).
 *
 *  @param {grunt}  grunt - The Grunt runtime instance (file and util API).
 *  @param {string} src   - Path of the root package.json.
 *  @param {string} dest  - Path of the manifest to write.
 *  @throws {TypeError} If a parameter is `undefined` or `null`.
 */
module.exports.writeManifest = function writeManifest( grunt, src, dest ) {
  Object.entries({ grunt, src, dest }).forEach(([ name, value ]) => {
    if ( value === undefined || value === null ) {
         throw new TypeError( `writeManifest: missing parameter '${ name }'` );
    }
  });
  const manifest = module.exports.toManifest( grunt.file.readJSON( src ));
  grunt.file.write( dest, grunt.util.normalizelf( JSON.stringify( manifest, null, 2 ) + os.EOL ));
}
