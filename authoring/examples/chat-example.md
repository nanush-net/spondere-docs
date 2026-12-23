---
title: "Example: prompt and response"
---
# Example: prompt and response

This is a complete, runnable example: a trigger that fires when the user
sends a message, a builder that reads the conversation context, an inference
node that calls the model, and the profile that fills in the pool references
and parameters. Read it end to end before you write your own.

## The archetype

Save this as `archetype.json`. It is the storage format the validation API
accepts and the Import action reads. See [Archetype file format](../archetype-format)
for every field.

```json
{
  "id": "ping",
  "name": "Ping",
  "graph": {
    "nodes": [
      {
        "node_id": "trigger",
        "node_type": "StringTriggerNode",
        "x": 80,
        "y": 100
      },
      {
        "node_id": "context_builder",
        "node_type": "ContextWindowBuilderNode",
        "x": 360,
        "y": 100
      },
      {
        "node_id": "request_builder",
        "node_type": "RequestBuilderNode",
        "x": 640,
        "y": 100,
        "config": {
          "surfaced_inputs": ["system_prompt", "parameters"],
          "values": {}
        }
      },
      {
        "node_id": "llm",
        "node_type": "LlmNode",
        "x": 920,
        "y": 100
      }
    ],
    "edges": [
      {
        "source_node_id": "trigger",
        "source_port": "string",
        "target_node_id": "context_builder",
        "target_port": "activation",
        "waypoints": []
      },
      {
        "source_node_id": "context_builder",
        "source_port": "context",
        "target_node_id": "request_builder",
        "target_port": "context",
        "waypoints": []
      },
      {
        "source_node_id": "request_builder",
        "source_port": "request",
        "target_node_id": "llm",
        "target_port": "request",
        "waypoints": []
      }
    ],
    "variables": [],
    "graph_hash": ""
  },
  "layout": {
    "sections": []
  },
  "projections": [],
  "control_trigger_bindings": {
    "bindings": []
  },
  "validation_hash": ""
}
```

Four nodes do the work.

- `StringTriggerNode` receives the message and emits a `StringValue` on its
  `string` port. Its `binding` value field is what a chat control binds to.
- `ContextWindowBuilderNode` reads the run's Event Stream and builds the
  `LlmContext` from it. Its `include_thinking` and `include_tool_calls`
  inputs default to `true`, so thinking and tool content reach the model by
  default. It fires when the trigger's `string` output activates it. The
  builder reads the conversation from the stream, not from the activation
  payload.
- `RequestBuilderNode` combines the context with the model, the endpoint,
  the system prompt, the parameters, and an optional tool choice into an
  `LlmInferenceRequest`. The `endpoint` input is the pool reference the
  request travels through. The `tool_choice` input is optional; leaving it
  unset lets the provider default apply.
- `LlmNode` dispatches the request, streams the response, and emits the
  inference events. Its `has_content` output is left unwired in this
  example.

The request builder's config surfaces `system_prompt` and `parameters`, the
two embedded-and-pool-capable inputs an author choice applies to. The
`model` and `endpoint` inputs are pool-only, so they always surface.

## The instance

Save this as `instance.json`. See [Instance file format](../instance-format)
for the profile key shape.

```json
{
  "id": "ping-1",
  "name": "Ping",
  "archetype_ref": "ping",
  "profile": {
    "values": {
      "request_builder.model": {
        "source": "Pool",
        "value": { "pool_entry_id": "server/oai" }
      },
      "request_builder.endpoint": {
        "source": "Pool",
        "value": { "pool_entry_id": "server/oai" }
      },
      "request_builder.system_prompt": {
        "source": "Embedded",
        "value": { "text": "Answer in one short sentence." }
      },
      "request_builder.parameters": {
        "source": "Embedded",
        "value": { "temperature": 0.2, "max_tokens": 200 }
      }
    }
  }
}
```

Profile keys are `node_id.input`. `server/oai` is the same id used for both
the model reference and the endpoint reference here because this example
uses a single-pool server setup. In a split setup, the two references can
name different pools.

## Validate the pair

The validation API accepts the pair as one bundle. Save the two files into
one JSON object with `instance` and `archetype` keys, then:

```bash
curl -s -X POST http://localhost:9191/validation/instance \
  -H "Content-Type: application/json" \
  --data-binary @bundle.json
```

See [Validating](../validating) for the bundle shape and for reading the
response. The inline archetype wins over the instance's `archetype_ref`.

## What the surface looks like

A passing response carries `config_surface` with one entry per key the
profile may set:

| Key | Type | Required |
| --- | --- | --- |
| `trigger.binding` | `StringValue` | no |
| `request_builder.model` | `ModelRef` | yes |
| `request_builder.endpoint` | `EndpointRef` | yes |
| `request_builder.system_prompt` | `SystemPrompt` | yes |
| `request_builder.parameters` | `InferenceParameters` | yes |

Five keys: the trigger's `binding` (carrying the control claim), and the
request builder's `model`, `endpoint`, `system_prompt`, and `parameters`.
The context builder's inputs are either wired (`activation`) or optional
with their defaults in place (`include_thinking`, `include_tool_calls`), so
nothing from it surfaces. The request builder's `tool_choice` is optional
and not surfaced, so it does not appear and the provider default applies.

Four of the five keys are in the profile: `model`, `endpoint`,
`system_prompt`, and `parameters`. The `binding` key is left to the chat
control that starts the run.

## What validation resolves

On a full pass, the response carries `resolved_config_values`. Each pool
reference comes back resolved against the pool on this machine: the model
reference comes back with its provider model id and provider, and the
endpoint reference comes back with the adapter it names. Embedded values
come back as written.

If a pool reference names an entry that does not exist, validation reports
issues naming the missing pool entry instead of a passing result. The
instance would not start.

## Notes

- The `binding` value field on the trigger is how the run knows which
  control started it. The chat UI sets it; you do not set it in the
  profile.
- `ContextWindowBuilderNode` does not write to the Event Stream. It reads
  it. The messages it reads are the ones already in the run's stream.
- `RequestBuilderNode` validates the resolved values at run time and fails
  the node with a typed error when the provider does not support the
  requested parameters. That is a run-time failure, not a validation-time
  one; validation only checks that the profile is coherent.
- The example pins `include_thinking` and `include_tool_calls` to their
  defaults by leaving them unwired and un-surfaced. Set them as fixed
  values on the node in the archetype if you want a different default for
  this graph.

Next: [Node catalog](../nodes) for every node this build registers,
[Type catalog](../types) for the value types, or
[Graph rules](../graph-rules) for what makes a graph valid.
