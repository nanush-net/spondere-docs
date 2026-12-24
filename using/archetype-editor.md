# The archetype editor

An archetype is the graph that defines how an agent thinks and acts: which
nodes run, how context flows between them, and where a run starts and ends.
Spondere ships archetypes as JSON files, but you do not have to edit JSON to
work with them. The archetype editor is a visual editor built into the app.

This page explains how to open the editor, how it is laid out, and how to make
changes safely. For the file format itself and the full node reference, see
[Writing archetype and instance JSON files](/authoring/index).

## Open the editor

1. Open the **Archetypes** tab.
2. Find the archetype you want to edit. Each row shows the archetype's name,
   node count, and trigger count.
3. Select **Edit graph** on the row. The editor opens in its own tab, next to
   your other tabs, titled with the archetype's name.

The same tab bar shows how many nodes and triggers the archetype has. The
editor is a full tab, so you can keep it open next to an instance you are
testing.

![The Archetypes tab. The yellow box marks the pencil-shaped Edit graph button on the Agent - Truncation row; the yellow chip labels it. Selecting it opens the archetype in the editor.](../images/archetypes-tab.png)

## The layout

![The archetype editor with the Agent - Truncation archetype open. Badge 1 marks the node palette on the left. Badge 2 marks the canvas in the center. Badge 3 marks the inspector on the right. Badge 4 marks the toolbar with the Validate and Save buttons. Badge 5 marks the validation bar at the bottom, which currently reports "No issues."](../images/archetype-editor.png)

The editor has four areas:

- **Palette** (badge 1): a searchable, categorized list of every node type,
  grouped into Triggers, Inference, Context Window, Logic, Loops, Constants,
  Variables, Tools, and Operations. Click a node type to add it to the canvas,
  or drag it to a specific spot.
- **Canvas** (badge 2): the graph itself. Drag empty space to pan, use the
  wheel or the zoom controls in the bottom-left corner to zoom, and select
  the fit control to frame the whole graph. Drag from one node's port to
  another to wire them together. A minimap in the corner shows where you are
  in a large graph.
- **Inspector** (badge 3): details for whatever you have selected. Select a
  node and the inspector shows its fields, which you edit in place. Click
  empty canvas and the inspector switches to archetype-level settings
  (variables, projections, and the entry point), described below.
- **Toolbar** (badge 4): **Export JSON**, **Import JSON**, **Validate**, and
  **Save**. **Import JSON** replaces the graph with the file you pick, so
  save your work first if you are not sure. **Save** writes the archetype.

The validation bar at the bottom (badge 5) reports problems after you select
**Validate**. When everything checks out it reads "No issues." Treat anything
else in that bar as blocking: fix it before you save.

## The archetype-level settings

Click an empty area of the canvas to see these in the inspector:

- **Variables**: named values the graph reads and writes. Create them with a
  name, a type (`BoolFlag`, `IntValue`, or `StringValue`), and an initial
  default. Each variable in the list can be renamed, deleted, or given a
  default. Variables are how nodes share state within a run.
- **Projections**: how external surfaces bind to the graph. A `chat`
  projection maps a message input to a text field and a value, and is bound to
  a trigger node from a dropdown. An `events` projection exposes the event
  stream. Without a chat projection bound to a trigger, sending a message from
  the chat surface has nothing to route to.
- **Entry Point**: the single trigger node that other agents and the chat
  surface dispatch work to when they address this archetype. Set this if
  anything outside the archetype is expected to start it.

![The inspector with no node selected. Each archetype-level section is boxed in yellow and labelled: Variables at the top, Projections in the middle, and Entry Point at the bottom.](../images/editor-archetype-settings.png)

If the **Entry Point** dropdown shows "No entry point", messages sent from
outside the archetype have nowhere to go. Bind both the entry point and the
chat projection to the same trigger node.

## Editing nodes and edges

![A node selected on the canvas. Chip 1 marks the pencil icon on the node's header, which appears on hover and renames the node. Chip 2 marks the node's name in the inspector header on the right; double-clicking it renames the node too. The yellow boxes mark the node (left) and the inspector (right).](../images/editor-node-inspector.png)

- Select a node to edit its settings in the inspector. The inspector header
  shows the node's name; double-click the name to rename it (2 in the
  screenshot). Clearing the name reverts it to the node type.
- You can also rename by right-clicking the node and selecting **Rename**, or
  by hovering the node and selecting the pencil icon on its header (1 in the
  screenshot). Rename only applies to a single node; it is disabled when
  several nodes are selected.
- Right-click a node for a context menu with rename, copy, duplicate, and
  delete. Right-click empty canvas to add a note or paste a copied node.
- Drag a node to move it. Drag with a selection marquee to move several at
  once.
- Drag from an output port to an input port to connect nodes. Select an edge
  and press the delete key to remove it.
- Undo and redo with Ctrl+Z and Ctrl+Shift+Z (or Ctrl+Y). On macOS, use
  Cmd instead of Ctrl.

The archetype runs whatever the last saved version holds, so an edit does not
take effect for existing runs until you select **Save**. New runs of instances
created from the archetype use the saved graph.

## A safe way to work

1. Duplicate the archetype from the **Archetypes** tab and edit the copy,
   especially for a graph you did not write.
2. Make one change at a time, then select **Validate**.
3. Select **Save**, open an instance created from the archetype, and send one
   message to confirm the graph behaves.
4. Keep the **Events** tab open in the stream while you test. It shows each
   node firing and is the fastest way to see where a run went wrong.

If something breaks, **Import JSON** with an earlier export restores the
previous graph.
