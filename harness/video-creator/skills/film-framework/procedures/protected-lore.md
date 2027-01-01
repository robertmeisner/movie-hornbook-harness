# Keep the lore when you cut

Lore is what the world of the film is. Viewers who do not know that world may call a line about it unnecessary. They are right about what they saw, but cutting the line can remove what carries the world. So each film keeps a short list of its protected lore, and everyone looks at it before a cut.

## Before a cut

Do this whenever you want to remove, shorten, reword, replace or redraw something. The reason makes no difference: a viewer, a reviewer or the pace.

1. Open the film's list. [Where the list is](#where-the-list-is) names the file. If there is none, or if it was not completed for the current script, see [No list yet](#no-list-yet).
2. Look for the line, object or picture you want to change.
3. If it is not on the list, go on as before. This page does not stop that cut.
4. If it is on the list, do not remove or change it. Keep the finding and propose a way to make the item readable. Only the owner can [decide otherwise](#who-decides).

## The finding stays, the remedy changes

Keep what the viewer said. “This is not used” becomes “how can a viewer read this?” Propose one or more of these:

- a picture that shows what the item means
- a sound or movement that comes back
- a better place in the film for the same item
- a consequence that the viewer can see

Close the original finding only in one of these cases:

- Fresh viewers have seen the revised cut, and their own account shows that the item now reads. [Test a first watch](viewer-attention.md#test-a-first-watch) says how to ask them without a hint.
- The owner accepts the item as it is.
- The [owner's recorded decision](#who-decides) names the item and says to remove or replace it. Check the revised cut against that decision before closing the finding. Keep the original entry, decision and check together.

Keep any remaining confusion open as a [separate viewer finding](viewer-findings.md) and recheck it with fresh viewers. A general yes cannot authorize removal or replacement.

## Who decides

A general permission such as “you decide” covers staging, pace and trial lines. It also covers moving a listed item unchanged or adding something around it.

It does not cover removing or changing a listed item. That needs the owner's explicit decision that names this item. The decision covers no other item. Taking an accepted entry off the list or changing its words needs the same decision.

The lore steward records the decision beside the entry. The entry stays in the list with its decision, also when the item has left the film, so that a reviewer sees it.

## What goes on the list

The list holds the lines, objects and pictures that carry the world. Keep it short. An item belongs there only if the film would lose something about its world without it.

Name the script version for which the list was completed. Give each entry:

- an ID
- the exact words, or the object or picture
- where it is in the film
- its source
- whether the owner accepted it, and any later decision about it

The [lore steward](../roles/lore-steward.md) keeps the list. Anyone may propose an entry. A proposed entry is protected until the owner declines it.

## Where the list is

Each film has one list, in one file.

| The film | Home of the list |
|---|---|
| has its own canon lock | `films/<id>/bibles/canon-<name>.md`. If there are several, the one that locks the story facts says that it is the home, and the others point to it. |
| has no separate canon lock | its own `films/<id>/WORLD.md` |
| has no separate canon lock and shares a `WORLD.md` with other films | a short canon lock of its own, `films/<id>/bibles/canon-<name>.md`, made for the list |

A new film starts its list with the canon lock and completes it when the lines are locked. Both are steps of [the script work](../../canon-and-script/SKILL.md#procedure).

## No list yet

Make the list before the first cut that touches a line, object or picture about the world. A list that was not completed for the current script counts as no list, so complete it first.

## Example

This film is invented. Its canon lock holds this list, completed for script 4:

| ID | Words, object or picture | Where | Source | Owner |
|---|---|---|---|---|
| L1 | “Nobody rows after the second bell.” | scene 2, the ferryman | story notes, “The harbour at night” | accepted |
| L2 | the wet footprints on the dry pier | scene 5, first shot | story notes, “Who comes ashore” | proposed |

Four of six viewers call L1 unused, and the editor wants a shorter scene 2. L1 is on the list, so it stays and the finding stays open. The editor proposes to let the second bell ring in scene 3 while the ferryman ties up his boat and leaves his passengers waiting.

New viewers see the revised cut. Asked what they believe about this world, they say that people there fear the water after the second bell. They name the tied boat as the place where they learned it. The item now reads, and the finding closes.

One viewer also calls “Hold the rope” unused. That line is not on the list, so the editor may cut it.
