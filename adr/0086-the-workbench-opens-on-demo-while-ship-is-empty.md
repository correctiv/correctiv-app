# ADR 0086 — The workbench opens on `demo` while `ship` is empty

Status: accepted, 2026-12-03, built. Amends the default in
[ADR 0080](0080-the-workbench-chooses-a-layout.md) §1; everything else there stands.

## Context

0080 §1 made `ship` the layout the workbench opens on, so that what is edited and submitted is
by default what ships, and named the cost: "the tool opens on an empty layout today". Two months
on, `ship` still has no screen, and the cost landed somewhere 0080 did not look. The published
preview is where people outside the repo see the app first. Every one of them got
"Bald verfügbar", and the one control that looked like it might change that, the channel select
(preview build or release build), cannot: it decides which features are reachable, not which
layout is drawn. The layout select that does is the first control in the bar, and nothing on an
empty screen points to it.

## 1. An address without `ly` opens `demo` until `ship` holds a screen

The layout an address without `ly` opens is `OPENING_LAYOUT`
(`apps/workbench/src/preview/home/opening-layout.ts`):

- `ship` once `data/layouts/ship/screens/` holds a screen, which is 0080's default;
- `demo` until then.

The rule is read from the folder at build time, so the switch back needs no change here: the
first screen committed to `ship` makes it the default again. The address writes `ly` for every
layout but the opening one, `ship` included while it is not the default, so a link still opens
on the layout it was made on.

## 2. The channel select keeps meaning features only

The channel select keeps its one meaning. A "demo build" beside the preview and release builds
was the other way to get here, and it would have put a layout into a control about features.

## Consequences

- A first visitor sees five screens of blocks instead of an empty state.
- Somebody who means to edit `ship` chooses it, as they chose `demo` before. The warning that
  a change to `ship` reaches readers (0080 §5) is unchanged and still appears on it.
- A link written before this change without `ly` meant `ship`, and now opens `demo`. While
  `ship` is empty the two show the same nothing, so no link loses what it showed.
- `test/preview/opening-layout.test.ts` holds the glob's literal `ship` to the folder the
  layout picker reads, and the address round trip for both layouts.
