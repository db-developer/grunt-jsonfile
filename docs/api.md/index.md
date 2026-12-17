
<br><a name="module_grunt-jsonfile"></a>

## grunt-jsonfile
> lib/index.js: grunt-jsonfile
> 
>  Package interface of grunt-jsonfile<br />
>  All static members of this module are available for 3rd party access.


* [grunt-jsonfile](#module_grunt-jsonfile)
    * _static_
        * [.createTaskFunction(grunt, [run])](#module_grunt-jsonfile.createTaskFunction) ⇒ <code>function</code>
        * [.registerMultiTask(grunt)](#module_grunt-jsonfile.registerMultiTask) ⇒ <code>void</code>
    * _inner_
        * [~MSG_GRUNT_EXPECTED](#module_grunt-jsonfile..MSG_GRUNT_EXPECTED) : <code>string</code>


<br><a name="module_grunt-jsonfile.createTaskFunction"></a>

### grunt-jsonfile.createTaskFunction(grunt, [run]) ⇒ <code>function</code>
> Creates the function Grunt calls when the `jsonfile` task runs.
> 
>  The created function marks itself as asynchronous with `this.async()`
>  and finishes the task only after `run` has settled, whether `run`
>  returns a value, a Promise or throws: with `done()` if it succeeds,
>  with `done( false )` after logging the error if it fails.

**Returns**: <code>function</code> - The task function; Grunt calls it with the task as `this`.  
**Throws**:

- <code>TypeError</code> If `grunt` is missing.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance passed to `run`. |
| [run] | <code>function</code> | Runs the task; defaults to `tasks.runTask`. |


<br><a name="module_grunt-jsonfile.registerMultiTask"></a>

### grunt-jsonfile.registerMultiTask(grunt) ⇒ <code>void</code>
> Registers the `jsonfile` Grunt multi task.
> 
>  Attaches a multitask to the provided Grunt instance using the
>  configured task name and description from the constants module.
>  The task function comes from `createTaskFunction`: it delegates to
>  `tasks.runTask`; a failed run is logged and fails the task.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt instance used to register the multitask. |


<br><a name="module_grunt-jsonfile..MSG_GRUNT_EXPECTED"></a>

### grunt-jsonfile~MSG\_GRUNT\_EXPECTED : <code>string</code>
> Error message used when the Grunt instance is missing.


<!-- markdownlint-disable-file -->
