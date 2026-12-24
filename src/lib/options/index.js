/**
 *	lib/options/index.js: grunt-jsonfile/options
 *
 *  Interface of the options modules.
 *
 *  @module grunt-jsonfile/options
 *
 *//*
 *  © 2026, db-developer.
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const jsonfile = require( "./jsonfile" );

/**
 *  Returns the effective configuration object for a `jsonfile` Grunt task
 *  invocation.
 *
 *  @function module:grunt-jsonfile/options.getOptions
 *  @see module:grunt-jsonfile/options/jsonfile.getOptions
 */
module.exports.getOptions = jsonfile.getOptions;

/**
 *  Returns the validated configuration of the current target of a
 *  `jsonfile` task execution.
 *
 *  @function module:grunt-jsonfile/options.getTargetConfig
 *  @see module:grunt-jsonfile/options/jsonfile.getTargetConfig
 */
module.exports.getTargetConfig = jsonfile.getTargetConfig;

/**
 *  Resolves the effective end-of-file (EOF) sequence for a `jsonfile`
 *  task execution.
 *
 *  @function module:grunt-jsonfile/options.getEOF
 *  @see module:grunt-jsonfile/options/jsonfile.getEOF
 */
module.exports.getEOF = jsonfile.getEOF;

/**
 *  Resolves a named JSON template from the task configuration.
 *
 *  @function module:grunt-jsonfile/options.getTemplateReferenceFromOptions
 *  @see module:grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions
 */
module.exports.getTemplateReferenceFromOptions = jsonfile.getTemplateReferenceFromOptions;

/**
 *  Returns the names of the properties of a target that the task does not
 *  know.
 *
 *  @function module:grunt-jsonfile/options.getUnknownTargetKeys
 *  @see module:grunt-jsonfile/options/jsonfile.getUnknownTargetKeys
 */
module.exports.getUnknownTargetKeys = jsonfile.getUnknownTargetKeys;
