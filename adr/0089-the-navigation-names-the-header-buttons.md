# ADR 0089 — The navigation names the header buttons

Status: accepted, 2026-12-03. Extends the document of
[ADR 0071](0071-screens-become-documents-and-the-tab-bar-becomes-one-too.md) §4 and the
arrangement of [ADR 0078](0078-layouts-ship-and-demo.md) §5.

## Context

The design team's prototype reaches two screens without a tab: the search and the account.
Each is a round button in the bar above every tab screen, the search at the start and the
account at the end, and the account opens with a way back rather than as a tab.

The navigation knew two places for a screen: a tab, or a row behind "Mehr". A screen the layout
carries and the navigation does not list is put behind "Mehr", and that tab is then drawn
below `maxTabs` too. With five tabs and the two screens of the buttons, "Mehr" would take the
fifth place and push the last tab off the bar, which is the opposite of what the prototype
shows. Leaving the two screens out of the layout, as `demo` did until now, means nothing can
open them.

## 1. `navigation.json` names the screen behind each header button

`{ "header": { "start": "<screen>", "end": "<screen>" } }`, both optional, `header` itself
optional. `start` is the button where a line of text starts and `end` the one where it ends,
which in German is left and right. A screen named there is listed: it is not counted
towards "Mehr", and it is not a tab. The button shows the screen's own icon and its title as
the accessible name, so the document says which screen and nothing about how it is drawn.

## 2. The same grammar as a tab, and the same refusal

An id that is malformed or reserved, an unknown key under `header`, or a screen that is both a
tab and a button refuses the whole document, as every other fault in it does
([ADR 0071](0071-screens-become-documents-and-the-tab-bar-becomes-one-too.md) §6: a bar has no
smaller part to lose). A button whose screen cannot be opened (deleted, or gated) is not drawn,
as a tab is not. The deploy's check refuses a button that names no screen of the layout.

## 3. The shell draws the buttons, and only over a tab screen

The buttons belong to the frame around the tabs, not to a screen's document: they are the same
over every tab, and the screen they open is pushed with a way back. A screen opened from one
draws no buttons of its own.

## Consequences

- `demo` gets its search and account back without a "Mehr" tab.
- A layout without `header` draws the bar as before, and its file prints as before.
- The core's `TabBar` carries the two buttons, filtered by what can be opened, so the app and
  the workbench's frame read the same answer.
- The workbench's navigation editor keeps `header` when it saves. Editing it there is a later
  step; until then it is changed in the file.
