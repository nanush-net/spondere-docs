# Create and run an instance

Spondere ships with archetypes, which are ready-made agent graphs. An instance
is your own installation of an archetype. Instances are what you actually run:
each one has its own name, tools, and settings, and each one keeps its own
streams. Two instances of the same archetype do not interfere with each other.

This page covers the whole loop: create an instance, give it a stream, and run
it.

## Create an instance

You can create an instance from either of two places. Both end in the same
form on the **Instances** tab.

From the **Archetypes** tab:

1. Find the archetype you want.
2. Select **New instance** on its row. Spondere switches to the **Instances**
   tab with that archetype preselected and the list filtered to it.

From the **Instances** tab directly:

1. Use the **New instance** panel at the top of the tab.
2. Pick the **Archetype**. (Badge 1 in the screenshot below.)
3. Optionally type a name. (Badge 2.) If you leave the name blank, the
   instance takes the archetype's name.
4. Select **Create instance**. (Badge 3.) There is no confirmation step; the
   instance appears in the list below as soon as you select it.

![The Instances tab in Spondere. Badge 1 marks the Archetype dropdown in the New instance panel. Badge 2 marks the Name field, which can be left blank to use the archetype's name. Badge 3 marks the green Create instance button.](../images/create-instance.png)

The instance list shows every instance you can see, grouped by archetype, with
an expand arrow on each row. Expanding a row shows the instance's streams and
a **New stream** button.

## Promote the instance to the roster

The left icon bar has a **Roster** view that lists the instances you are
actively working with. Creating an instance does not put it on the roster
automatically. To pin it there, open the **Instances** tab and select the
bookmark icon on the instance's row; it is the first of the row's action
icons, before the settings gear. The instance then shows a **Promoted** badge
in the list and appears in the roster. Selecting the bookmark again removes
the instance from the roster.

![The Instances tab with two instances listed, both showing the Promoted badge. The yellow box marks the bookmark toggle on the first row, the first of the row's action icons; selecting it would remove that instance from the roster.](../images/promote-instance.png)

You can also promote an instance implicitly: opening a stream from the
Instances or Projects catalog promotes the instance to the roster
automatically, because the roster is where live streams are watched.

## Create a stream and run it

An instance does nothing until you open a stream against it. The stream is
where the graph runs and where the chat, events, and live graph appear.

1. Expand the instance's row in the **Instances** tab (or use the roster, or a
   project page), and select **New stream**.
2. In the **New stream** dialog, pick a **Project**. The dropdown defaults to
   the last project you used. (Badge 1 in the screenshot below.)
3. Type a **Stream name**. A name is required. (Badge 2.)
4. Select **Create**. (Badge 3.) If something goes wrong, the dialog stays
   open and shows the error instead of closing.

![The New stream dialog. Badge 1 marks the Project dropdown, which defaults to your last used project. Badge 2 marks the Stream name field. Badge 3 marks the green Create button.](../images/new-stream-modal.png)

The stream opens in the tab area. The first message you send in the chat is
what kicks off a run: the archetype's entry node receives it, the loop runs,
and the model's reply streams back. See
[Getting around the interface](/using/interface-tour) for what the stream
view shows, and [Set up tools on an instance](/using/instance-tools) to decide
what the agent is allowed to do while it runs.
