# API Index

## Modules

* [grunt-jsonfile](api.md/index.md#module_grunt-jsonfile)
    * _static_
        * [.createTaskFunction(grunt, [run])](api.md/index.md#module_grunt-jsonfile.createTaskFunction) ⇒ <code>function</code>
        * [.registerMultiTask(grunt)](api.md/index.md#module_grunt-jsonfile.registerMultiTask) ⇒ <code>void</code>
    * _inner_
        * [~MSG_GRUNT_EXPECTED](api.md/index.md#module_grunt-jsonfile..MSG_GRUNT_EXPECTED) : <code>string</code>
* [grunt-jsonfile/constants](api.md/constants.md#module_grunt-jsonfile/constants)
    * [.TASKNAME](api.md/constants.md#module_grunt-jsonfile/constants.TASKNAME) : <code>string</code>
    * [.TASKDESCRIPTION](api.md/constants.md#module_grunt-jsonfile/constants.TASKDESCRIPTION) : <code>string</code>
* [grunt-jsonfile/options](api.md/options/index.md#module_grunt-jsonfile/options)
    * [.getOptions()](api.md/options/index.md#module_grunt-jsonfile/options.getOptions)
    * [.getTargetConfig()](api.md/options/index.md#module_grunt-jsonfile/options.getTargetConfig)
    * [.getEOF()](api.md/options/index.md#module_grunt-jsonfile/options.getEOF)
    * [.getTemplateReferenceFromOptions()](api.md/options/index.md#module_grunt-jsonfile/options.getTemplateReferenceFromOptions)
    * [.getUnknownTargetKeys()](api.md/options/index.md#module_grunt-jsonfile/options.getUnknownTargetKeys)
* [grunt-jsonfile/options/jsonfile](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile)
    * [.createOptionError(path, expected, value)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.createOptionError) ⇒ <code>TypeError</code>
    * [.validateJSONValue(path, value)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.validateJSONValue) ⇒ <code>undefined</code>
    * [.getOptions(task)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getOptions) ⇒ <code>Object</code>
    * [.validateTemplate(path, template)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.validateTemplate) ⇒ <code>Object</code> \| <code>string</code> \| <code>undefined</code>
    * [.validateValues(path, values)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.validateValues) ⇒ <code>Object</code> \| <code>undefined</code>
    * [.getTargetConfig(task)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getTargetConfig) ⇒ <code>Object</code>
    * [.getUnknownTargetKeys(data)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getUnknownTargetKeys) ⇒ <code>Array.&lt;string&gt;</code>
    * [.getEOF(task)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getEOF) ⇒ <code>string</code>
    * [.getTemplateReferenceFromOptions(grunt, task, templatename)](api.md/options/jsonfile.md#module_grunt-jsonfile/options/jsonfile.getTemplateReferenceFromOptions) ⇒ <code>\*</code>
* [grunt-jsonfile/tasks](api.md/tasks/index.md#module_grunt-jsonfile/tasks)
    * [.runTask()](api.md/tasks/index.md#module_grunt-jsonfile/tasks.runTask)
* [grunt-jsonfile/tasks/jsonfile](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile)
    * [.getTemplate(grunt, task, targetconfig)](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile.getTemplate) ⇒ <code>\*</code>
    * [.setValues(destination, source)](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile.setValues) ⇒ <code>Object</code>
    * [.mergeValues(destination, source)](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile.mergeValues) ⇒ <code>Object</code>
    * [.updateValues(destination, source)](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile.updateValues) ⇒ <code>Object</code>
    * [.runTask(grunt, task)](api.md/tasks/jsonfile.md#module_grunt-jsonfile/tasks/jsonfile.runTask) ⇒ <code>undefined</code>
* [grunt-jsonfile/utils](api.md/utils.md#module_grunt-jsonfile/utils)
    * [.isPlainObject(value)](api.md/utils.md#module_grunt-jsonfile/utils.isPlainObject) ⇒ <code>boolean</code>
    * [.isString(value)](api.md/utils.md#module_grunt-jsonfile/utils.isString) ⇒ <code>boolean</code>
    * [.isNonEmptyString(value)](api.md/utils.md#module_grunt-jsonfile/utils.isNonEmptyString) ⇒ <code>boolean</code>
    * [.isJSONPrimitive(value)](api.md/utils.md#module_grunt-jsonfile/utils.isJSONPrimitive) ⇒ <code>boolean</code>
    * [.isValidDate(value)](api.md/utils.md#module_grunt-jsonfile/utils.isValidDate) ⇒ <code>boolean</code>
    * [.setOwnValue(target, key, value)](api.md/utils.md#module_grunt-jsonfile/utils.setOwnValue) ⇒ <code>undefined</code>

<!-- markdownlint-disable-file -->
