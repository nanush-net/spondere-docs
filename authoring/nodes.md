# Node catalog

Every node type this build registers, with its ports, value fields, and
defaults. A graph node names its type in `node_type` exactly as written here.

Implementing a node yourself? See [Adding a node](../how-to/adding-a-node).

The registered set on any machine is the registry it starts with. Nodes by
category:

- Triggers: [StringTriggerNode](#stringtriggernode), [CompoundTriggerNode](#compoundtriggernode), [TriggerNode](#triggernode), [PreRunCompletedTriggerNode](#preruncompletedtriggernode), [PreRunAbortedTriggerNode](#prerunabortedtriggernode)
- Context Window: [ContextWindowBuilderNode](#contextwindowbuildernode), [ContextSizeNode](#contextsizenode), [StampSeqsNode](#stampseqsnode), [CompactionNode](#compactionnode), [InstructionAppendNode](#instructionappendnode), [ContextManagementConfigNode](#contextmanagementconfignode), [ContextThresholdsNode](#contextthresholdsnode), [RemoveTokensNode](#removetokensnode), [RemoveImagesNode](#removeimagesnode), [DirectiveMergeNode](#directivemergenode), [SupersedeNode](#supersedenode)
- Inference: [RequestBuilderNode](#requestbuildernode), [LlmNode](#llmnode)
- Operations: [SystemPromptComposer](#systempromptcomposer), [StringComposer](#stringcomposer)
- Loops: [LoopEntry](#loopentry), [LoopExit](#loopexit)
- Variables: [WriteStringVariable](#writestringvariable), [WriteIntVariable](#writeintvariable), [WriteBoolVariable](#writeboolvariable), [ReadStringVariable](#readstringvariable), [ReadIntVariable](#readintvariable), [ReadBoolVariable](#readboolvariable)
- Logic: [ActivationGateNode](#activationgatenode), [BoolAndNode](#boolandnode), [BoolOrNode](#boolornode), [BoolInvertNode](#boolinvertnode), [BoolFanInNode](#boolfaninnode), [StringFanInNode](#stringfaninnode), [ContextFanInNode](#contextfaninnode), [ContextBranchNode](#contextbranchnode), [ContextGateNode](#contextgatenode), [IntervalGateNode](#intervalgatenode)
- Constants: [BoolConstant](#boolconstant), [StringConstant](#stringconstant)
- Tools: [ToolCallNode](#toolcallnode), [SupersedeToolNode](#supersedetoolnode), [FileReader](#filereader)

Conventions used in this page:

- **Activation ports** carry `ActivationSignal` - a run-control signal, not
  data. An output activation port connects only to an input activation port.
- **Trigger** marks a node that can receive an external invocation (a
  control trigger binding, a trigger definition fire, or the engine's
  pre-terminal phase).
- **Required** ports gate the node: it will not run until a value arrives.
  Optional ports may stay unconnected.
- **Value field** - an input that is not a port but a named setting on the
  node, resolved through the config chain (see [Config rules](config-rules)).
  Its type determines the value's JSON shape.
- **Convergence** - an input port converges under `And` semantics (the node
  fires once every connected source has delivered) or `Or` semantics (the
  node fires on the first delivery). `And` is the default. Where a port
  differs, this page says so.

## StringTriggerNode

Category Triggers. Trigger: yes.

A trigger that receives a string as its payload and outputs it as a
`StringValue`. This is the node a chat projection's message input control
fires.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `string` | output | StringValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `binding` | TriggerRef | empty reference |

## CompoundTriggerNode

Category Triggers. Trigger: yes.

A trigger that receives a message and its attachments as one event. The
payload arrives resolved from the intake boundary - the node reads no files.
A plain string payload is accepted as the message text with no attachments.

The node builds one content entry per part - the message text first, then
one entry per attachment in order - and emits them on the
`TriggerInputReceived` event. The attachments travel on the event's content,
not on the output port; the port carries the message text.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `string` | output | StringValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `binding` | TriggerRef | empty reference |

## TriggerNode

Category Triggers. Trigger: yes.

A pure trigger shell: fires on invocation and emits an activation signal,
passing no payload. Parsing the payload is a parser node downstream's job.
The binding names the trigger definition the node answers to, selected per
instance through the config chain.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | output | ActivationSignal | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `binding` | TriggerRef | empty reference |

## PreRunCompletedTriggerNode

Category Triggers. Trigger: yes.

Fires when the run is about to complete - when all normal graph nodes' work
is done. The engine's pre-terminal phase fires this node, not a trigger
definition, so it carries no binding and declares no input port. The engine
names the pre-terminal trigger nodes by type, so this node is auto-bound to
the completion phase with no configuration.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | output | ActivationSignal | - |

No value fields.

## PreRunAbortedTriggerNode

Category Triggers. Trigger: yes.

Fires when the run is about to abort - a stop was requested or the run has
failed. Use it for cleanup and variable resets. Like its completion
counterpart, it is fired by the engine's pre-terminal phase, holds no
binding, and declares no input port. It is auto-bound to the abort phase
with no configuration.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | output | ActivationSignal | - |

No value fields.

## ContextWindowBuilderNode

Category Context Window.

Reads the Event Stream and produces the conversation's context window,
grouped into runs. Maps the conversation's user input, assistant responses,
and thinking into the context items the request builder composes. Reads the
Event Stream, so it requires the stream-access capability at run time.
Ignores the activation port's payload; the activation only starts the read.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `include_thinking` | input | BoolFlag | no - defaults to true |
| `include_tool_calls` | input | BoolFlag | no - defaults to true |
| `context` | output | LlmContext | - |

The two flag ports are optional and carry node defaults, so an unconnected
extraction includes thinking and tool calls. The node exposes these as
config-surface inputs when the graph author flags them, or leaves them at
their defaults.

Items whose content reference does not resolve fail the node. A supersede
operation the build cannot apply is skipped and recorded on the tape; the
build continues.

## ContextSizeNode

Category Context Window.

Emits the token count of the context window on its input port. Reads the
count from the window itself. Emits no events.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `tokens` | output | IntValue | - |

No value fields.

## StampSeqsNode

Category Context Window.

Prepends a `[seq: N]` marker to every item in the window that carries a
seq, so the model can target items by seq. The marker is the outermost
prefix, ahead of any file marker. An item with no text part gets the
marker as its first text part. Items without a seq pass through unchanged.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `context` | output | LlmContext | - |

No value fields.

## CompactionNode

Category Context Window.

Selects the removal range when the window is over the token target and
emits the directive that makes the removals durable. The window passes
through unchanged; appending the instruction turn is the
[InstructionAppendNode](#instructionappendnode)'s job. Selection uses the
locked trim rules: pair snap, anchor, floor of four, oldest first.

The `enabled` flag (default true) is ANDed with the over-target condition.
Within target, or when the floor vetoes every cut, the window passes
through, the incoming directives are merged, `compacting` is false, and no
event is written. `activation` is delivered only when the node compacts;
`compacting` is delivered on every fire. The `directive` port converges
under And semantics; every wired source must deliver before the node fires.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | no |
| `context` | input | LlmContext | yes |
| `directive` | input | SupersedeTargetingDirective | no - And convergence, multi |
| `enabled` | input | BoolFlag | no - defaults to true |
| `token_target` | input | IntValue | yes |
| `activation` | output | ActivationSignal | - |
| `context` | output | LlmContext | - |
| `directive` | output | SupersedeTargetingDirective | - |
| `compacting` | output | BoolFlag | - |

No value fields. Emits `Spondere.ContextReduced` when it compacts.

## InstructionAppendNode

Category Context Window.

Appends an instruction turn to the window as the last user-role turn. The
instruction is appended as a fresh run holding one `user_input` item with
no seq. The instruction text is used verbatim.

When `ephemeral` is true (the default), the node emits
`EphemeralInstructionInserted` and the instruction never becomes a window
item. When it is false, the node emits `InstructionInserted` and the
instruction becomes a `user_input` item on later builds. When
`append_to_input_context` is true (the default), the outgoing window carries
the appended turn. When it is false, the node writes only the event and the
window passes through unchanged. When `enabled` is false, the window passes
through unchanged and no event is written. The optional `activation` gates
the node; `activation` is delivered only when the instruction was acted on.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | no |
| `context` | input | LlmContext | yes |
| `instruction` | input | StringValue | yes |
| `enabled` | input | BoolFlag | no - defaults to true |
| `ephemeral` | input | BoolFlag | no - defaults to true |
| `append_to_input_context` | input | BoolFlag | no - defaults to true |
| `tags` | input | StringValue | no |
| `activation` | output | ActivationSignal | - |
| `context` | output | LlmContext | - |
| `appended` | output | BoolFlag | - |
| `recorded` | output | BoolFlag | - |

No value fields. Emits `Spondere.EphemeralInstructionInserted` or
`Spondere.InstructionInserted`.

## ContextManagementConfigNode

Category Context Window.

Holds the context management settings in one place. Fires on activation and
emits the four configured values. The thresholds flow to the threshold
checker and the targets flow to the removal nodes. The node itself trims
nothing.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `token_threshold` | output | IntValue | - |
| `image_count_threshold` | output | IntValue | - |
| `token_target` | output | IntValue | - |
| `image_count_target` | output | IntValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `token_threshold` | IntValue | `150000` |
| `token_target` | IntValue | `40000` |
| `image_count_threshold` | IntValue | `25` |
| `image_count_target` | IntValue | `5` |

## ContextThresholdsNode

Category Context Window.

Checks whether the window has grown past the configured thresholds and
reports the outcomes. A tap, not a transform: the node passes nothing on and
carries no size of its own; the sizes come from the window. Both outputs
deliver on every fire; each says whether its threshold is crossed. Wire an
output into a gate or an OR node to route on a crossing.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `token_threshold` | input | IntValue | yes |
| `image_count_threshold` | input | IntValue | yes |
| `tokens_limit_reached` | output | BoolFlag | - |
| `images_limit_reached` | output | BoolFlag | - |

No value fields. Emits `Spondere.ContextThresholdsEvaluated` on every fire.

## RemoveTokensNode

Category Context Window.

Drops the oldest items to fit a token target and records the drop in a
directive. Fires on the context every pass, or on the optional activation.
Enforces the target continuously while `enabled` (default true). A window
within target passes through unchanged with an empty directive. The
`directive` port converges under And semantics; every wired source must
deliver before the node fires. The output directive is the merge of the
incoming directives and this node's own. The full rules for directive
merging are on [SupersedeNode](#supersedenode).

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | no |
| `context` | input | LlmContext | yes |
| `directive` | input | SupersedeTargetingDirective | no - And convergence, multi |
| `enabled` | input | BoolFlag | no - defaults to true |
| `token_target` | input | IntValue | yes |
| `activation` | output | ActivationSignal | - |
| `context` | output | LlmContext | - |
| `directive` | output | SupersedeTargetingDirective | - |
| `tokens_removed` | output | BoolFlag | - |

No value fields. Emits `Spondere.ContextReduced` when it drops at least one
item.

## RemoveImagesNode

Category Context Window.

Removes the oldest images to fit an image-count target and records the
drops in a directive. Same shape and rules as [RemoveTokensNode](#removetokensnode),
measured in images. An image part in a message is stripped and the message
survives as text. An image-bearing tool result drops together with its tool
call. The anchor keeps its parts.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | no |
| `context` | input | LlmContext | yes |
| `directive` | input | SupersedeTargetingDirective | no - And convergence, multi |
| `enabled` | input | BoolFlag | no - defaults to true |
| `image_count_target` | input | IntValue | yes |
| `activation` | output | ActivationSignal | - |
| `context` | output | LlmContext | - |
| `directive` | output | SupersedeTargetingDirective | - |
| `images_removed` | output | BoolFlag | - |

No value fields. Emits `Spondere.ContextReduced` when it removes at least
one image.

## DirectiveMergeNode

Category Context Window.

Merges the directives wired into its input into one folded directive. The
fold unions removals and part-removals, unions clean references in
first-appearance order, and keeps replacements and errors in input order.
Fires when every wired directive source has delivered. Use it to converge
parallel branches' directives onto one consumer, such as a shared supersede
node. A source that sends only on some passes needs its own supersede node.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `directive` | input | SupersedeTargetingDirective | yes - And convergence, multi |
| `directive` | output | SupersedeTargetingDirective | - |

No value fields.

## SupersedeNode

Category Context Window.

Applies the merged supersede directive and writes one supersede event. Reads
the run's events through the stream-access capability, so it fails when the
run does not grant it.

Every wired directive source must deliver before the node fires. An empty
merged directive (no operations and no errors) is discarded without a
trace; `superseded` is false and the condition is not consulted. When the
wired `condition` delivers false, the directive is discarded; whether the
tape records a refusal event is controlled by `write_refusal` (default
true). `superseded` is false either way and no activation is delivered. An
unwired condition behaves as if it delivered true.

The directive's clean references are matched against the events the current
run wrote; the matches ride in the event's cleanups. Events from other runs
never match. Validation never rejects a directive; entries it cannot
validate move to the event's errors list and the rest are applied.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `directive` | input | SupersedeTargetingDirective | no - And convergence, multi |
| `condition` | input | BoolFlag | no - defaults to true |
| `write_refusal` | input | BoolFlag | no - defaults to true |
| `activation` | output | ActivationSignal | - |
| `superseded` | output | BoolFlag | - |

No value fields. Emits `Spondere.ContentSuperseded`.

## RequestBuilderNode

Category Inference.

Combines the context window with the model, endpoint, system prompt,
sampling parameters, and the run's tool list into a request the Llm node
dispatches. The tool list comes from the tool list provider capability; the
node fails when the capability is not granted. Ports:

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `model` | input | ModelRef | yes |
| `endpoint` | input | EndpointRef | yes |
| `system_prompt` | input | SystemPrompt | yes |
| `parameters` | input | InferenceParameters | yes |
| `tool_choice` | input | ToolChoice | no |
| `request` | output | LlmInferenceRequest | - |

When an input port is connected by an edge, its value comes down the edge
and the input does not surface in config. When it is not connected, it
surfaces in config: instances select the model by pool reference, select
the endpoint by pool reference, write the system prompt, and set
parameters. The shipped chat example connects only `context` and surfaces
the other three. `tool_choice` is optional; unset means the provider
default applies. See [Config rules](config-rules).

## LlmNode

Category Inference.

Dispatches an inference request and streams the response. Thinking tokens
reach the run live through the thinking content channel, and the node emits
the inference events (started, content, thinking, tool call, completed) as
they happen. The node requires the inference and content-stream
capabilities; a run that does not grant them fails the node. On cancellation
or failure, partial content that streamed is persisted before the node
exits. A request whose finish reason is `load` is failed like an inference
failure.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `request` | input | LlmInferenceRequest | yes |
| `tags` | input | StringValue | no |
| `result` | output | InferenceResult | - |
| `has_content` | output | BoolFlag | - |

`tags` stamps comma-separated tags on every event of the pass, including
the partials. `has_content` is true when the pass produced at least one
content part and a finish reason; it is false for tool-only passes and for
passes cut short without a finish reason. It is delivered on every fire.

No config inputs; the request arrives composed on its input port.

## SystemPromptComposer

Category Operations.

Composes text parts into a system prompt. Parts arrive on one port under
And convergence, so the node fires once every connected source has
delivered. Parts concatenate in edge order, separated by a newline.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `text_parts` | input | StringValue | yes - And convergence |
| `system_prompt` | output | SystemPrompt | - |

No value fields.

## StringComposer

Category Operations.

Composes text parts into a single string. Parts arrive on one port under
And convergence, so the node fires once every connected source has
delivered. Parts concatenate in edge order, separated by a newline.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `text_parts` | input | StringValue | yes - And convergence |
| `string` | output | StringValue | - |

No value fields.

## LoopEntry

Category Loops.

Starts one pass of a loop body when activation arrives. The pre-loop chain
and the loop's back-edge both connect to its input port, which converges
under Or semantics: the node fires on whichever delivers.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `input` | input | ActivationSignal | yes - Or convergence |
| `iteration` | output | IntValue | - |
| `loop body` | output | ActivationSignal | - |

Port names carry spaces exactly as shown: an edge targeting the body port
writes `"target_port": "loop body"`.

The iteration is zero-based and reports the pass the loop is beginning. A
node inside the block that needs the count wires this port into its input.

## LoopExit

Category Loops.

The loop's closing node. Routes each pass either back to the loop entry or
out to the continuation, on the pass's condition, and against the loop's
declared maximum.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `condition` | input | BoolFlag | yes - Or convergence |
| `max iterations` | input | IntValue | no |
| `loop` | output | ActivationSignal | - |
| `continue` | output | ActivationSignal | - |

`max iterations` is optional: connected delivery wins, otherwise a
config-surfaced value, and unset means unbounded. A pass at or past the
maximum continues out of the loop even when the condition is true.

## WriteStringVariable

Category Variables.

Writes a named string variable. The write is the value's route to the
stream, and the activation output continues the chain.

The node fires when its inputs have arrived: with an activation wired, both
the activation and the value must arrive; with no activation wired, the
value's arrival fires the node. When nothing is wired, pinned, or resolved
from the profile for the value port, the declared default applies.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | no |
| `value` | input | StringValue | no - defaults to empty string |
| `activation` | output | ActivationSignal | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `name` | VariableName | empty reference |

## WriteIntVariable

Category Variables. Same shape as `WriteStringVariable` with a `value`
input of type `IntValue`. The declared default for an unwired value port is
`0`.

## WriteBoolVariable

Category Variables. Same shape as `WriteStringVariable` with a `value`
input of type `BoolFlag`. The declared default for an unwired value port is
`false`.

## ReadStringVariable

Category Variables.

On activation, reads the latest write of the named string variable and emits
it. Reading a variable that has not been written fails the node at run time;
authoring-time validation reports the missing writer as `variable-writer`.
The read resolves last-write-wins, so a mid-run update reaches an in-loop
reader on the next activation.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `value` | output | StringValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `name` | VariableName | empty reference |

## ReadIntVariable

Category Variables. Same shape as `ReadStringVariable` with a `value`
output of type `IntValue`. A stored value that does not parse as an integer
fails the node.

## ReadBoolVariable

Category Variables. Same shape as `ReadStringVariable` with a `value`
output of type `BoolFlag`. A stored value that does not parse as a boolean
fails the node.

## ActivationGateNode

Category Logic.

Passes or blocks an activation on a condition flag. The node fires when the
condition flag is delivered; it carries no activation input of its own. The
flag is negated when the `negate` value field is set, before anything
else. The `bool` output always carries the post-negation outcome. The
`activate_on_true` output fires when that outcome is true; the
`activate_on_false` output fires when it is false.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `condition` | input | BoolFlag | yes - Or convergence |
| `bool` | output | BoolFlag | - |
| `activate_on_true` | output | ActivationSignal | - |
| `activate_on_false` | output | ActivationSignal | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `negate` | BoolFlag | `{"value": false}` |

Every evaluation emits `Spondere.ConditionEvaluated` with the flag as
evaluated and whether the activation passed or was blocked.

## BoolAndNode

Category Logic.

Boolean AND of every flag delivered on its input port. The port converges
under And semantics: the node starts once every connected source has
delivered. The `negate` value field negates the computed outcome. The
`bool` output carries the post-negation outcome. The matching activation
output fires with it.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `bool` | input | BoolFlag | yes - And convergence, multi |
| `bool` | output | BoolFlag | - |
| `activate_on_true` | output | ActivationSignal | - |
| `activate_on_false` | output | ActivationSignal | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `negate` | BoolFlag | `{"value": false}` |

Every evaluation emits `Spondere.ConditionEvaluated` with the evaluated
statement and the outcome.

## BoolOrNode

Category Logic.

Boolean OR of two inputs, after per-input negation. Each input is negated
when its negation value field is set, before the OR. The `bool` output
carries the result always; the `activation` output fires only when the
result is true.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `a` | input | BoolFlag | yes |
| `b` | input | BoolFlag | yes |
| `bool` | output | BoolFlag | - |
| `activation` | output | ActivationSignal | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `negate_a` | BoolFlag | `{"value": false}` |
| `negate_b` | BoolFlag | `{"value": false}` |

Every evaluation emits `Spondere.ConditionEvaluated` with the evaluated
statement and the outcome.

## BoolInvertNode

Category Logic.

Emits the inverse of the input flag.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `bool` | input | BoolFlag | yes |
| `bool` | output | BoolFlag | - |

No value fields. Every evaluation emits `Spondere.ConditionEvaluated`.

## BoolFanInNode

Category Logic.

Fans the flag sources into one consumer. The node fires on every arrival
and does not wait for the other wired sources. The delivered flag passes
on unchanged. Two outputs of one node wired here fire the node once each, so
wire mutually exclusive branches when the consumer must run once.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `bool` | input | BoolFlag | yes - Or convergence |
| `bool` | output | BoolFlag | - |

No value fields.

## StringFanInNode

Category Logic.

Fans the string sources into one consumer. Same firing rule as
[BoolFanInNode](#boolfaninnode): it fires on every arrival and passes the
delivered string on unchanged.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `string` | input | StringValue | yes - Or convergence |
| `string` | output | StringValue | - |

No value fields.

## ContextFanInNode

Category Logic.

Fans the context window sources into one consumer. Same firing rule as
[BoolFanInNode](#boolfaninnode): it fires on every arrival and passes the
delivered window on unchanged.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes - Or convergence |
| `context` | output | LlmContext | - |

No value fields.

## ContextBranchNode

Category Logic.

Routes the context window down one of two branches on a flag. True delivers
the window on `on_true`; false delivers it on `on_false`. Exactly one
output fires per run; the other stays silent.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `condition` | input | BoolFlag | yes |
| `on_true` | output | LlmContext | - |
| `on_false` | output | LlmContext | - |

No value fields. Every evaluation emits `Spondere.ConditionEvaluated`.

## ContextGateNode

Category Logic.

Passes the context window through only when the condition flag is true
(after the optional negation). When the flag is false, the node completes
with no outputs, so downstream nodes connected to the emitted context do
not fire that iteration.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `context` | input | LlmContext | yes |
| `condition` | input | BoolFlag | yes |
| `context` | output | LlmContext | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `negate` | BoolFlag | `{"value": false}` |

Every evaluation emits `Spondere.ConditionEvaluated`.

## IntervalGateNode

Category Logic.

Emits whether the current value passed a multiple of the interval that the
last value has not passed. The node fires at most once per pass. The
comparison uses absolute values and integer division. The interval must be
positive; anything else fails the node.

The gate holds no state between passes. The comparison works across passes
only when a variable feeds the `last` input, and that variable must be
written on every pass.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `current` | input | IntValue | yes |
| `last` | input | IntValue | yes |
| `interval` | input | IntValue | yes |
| `current_out` | output | IntValue | - |
| `interval_crossed` | output | BoolFlag | - |
| `activation` | output | ActivationSignal | - |

No value fields. Emits no events.

## BoolConstant

Category Constants.

Emits a fixed boolean flag on activation. A constant true feeds a loop
exit's condition for a counted loop; a constant of either value forces a
branch one way. Emits `Spondere.BoolConstantEmitted` with `value` on every
emission.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `bool` | output | BoolFlag | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `value` | BoolFlag | `{"value": true}` |

## StringConstant

Category Constants.

Emits a fixed string on activation. The text lives in the node's value
field, so a profile supplies it. Emits no event of its own; the engine's
wrapper emits the node's start and completion events.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `text` | output | StringValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `value` | StringValue | empty string |

## ToolCallNode

Category Tools.

Parses the tool calls out of an inference result and passes each through
the tool gate for execution. The gate's policy decides whether each call
runs. The node emits `Spondere.ToolCallCompleted` per call, and reports
whether any tool calls were present on its output port. Calls to the
`supersede_context` tool are skipped; those are dispatched by
[SupersedeToolNode](#supersedetoolnode).

If a gate outcome is `EndRun` - the user asked to stop at the gate - the
node reports `has_tool_calls` as false and stops the run.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `inference_result` | input | InferenceResult | yes |
| `has_tool_calls` | output | BoolFlag | - |

No value fields. Requires the run control and tool execution capabilities;
a run that does not grant them fails the node.

## SupersedeToolNode

Category Tools.

Dispatches the `supersede_context` tool calls in an inference result
through the tool gate and builds the supersede directive from the edits.
Handles those calls only; [ToolCallNode](#toolcallnode) skips them. The
directive's clean references carry every content reference this node
emitted, so the supersede node removes this node's own tool-result events
from the window during the next build.

The node provides the `supersede_context` tool itself, with the `Allow`
rule fixed and not user-overridable. It requires the tool execution
capability; it does not need the run control capability.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `inference_result` | input | InferenceResult | yes |
| `directive` | output | SupersedeTargetingDirective | - |

No value fields. Emits `Spondere.ToolCallCompleted` per call.

## FileReader

Category Tools.

Reads a text file through the `read_text_file` tool and emits its contents.
The read goes through the tool gate like any other tool call, so the
gate's policy decides whether it runs.

The path comes from a pool-resolved file path reference in the node's value
field. When no path resolves - nothing configured, or the reference did not
resolve - the node fails, or, when `deliver_empty` is set, emits an empty
string so a graph can treat the file as optional. A gate denial comes back
as a failed result.

| Ports | Direction | Type | Required |
| --- | --- | --- | --- |
| `activation` | input | ActivationSignal | yes |
| `text` | output | StringValue | - |

Value fields:

| Field | Type | Default |
| --- | --- | --- |
| `path` | FilePathRef | empty reference |
| `deliver_empty` | BoolFlag | `{"value": false}` |
