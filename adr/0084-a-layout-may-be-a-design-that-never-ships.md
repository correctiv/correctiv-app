# ADR 0084 — A layout may be a design that never ships

Status: accepted, 2026-12-02. **Built:** the `p42` layout with five screens out of today's
blocks, and the `stack` icon its second tab needs. Not built: everything the design asks for
that no block draws yet, which is the last section.

## Context

The design team's current exploration of the app ("Prototyp 2.1", worked on in Figma) arranges
the app by **format**: Aktuell, Dossiers, Video, Audio, Mitmachen, with search and the account
moved into the head of the screen. `demo` arranges it by **origin and purpose**: Home,
Entdecken, Mediathek, Mitmachen, Profil. The design calls itself an exploration, and the
concept documents it rests on are not in this repository.

Two ways to bring it in were on the table, and both are wrong:

- **Fill `ship` with it.** `ship` is empty because nobody has agreed what goes onto the app
  ([ADR 0078](0078-layouts-ship-and-demo.md) §2). An exploration is not that agreement.
- **Rewrite `demo`.** `demo` is the example every tool and test is written against, and the
  arrangement the configurator has been shown with. Replacing it loses the thing the new
  structure should be compared to.

A layout is a folder (ADR 0078 §1), the workbench lists every folder
([ADR 0080](0080-the-workbench-chooses-a-layout.md) §1), and `third-layout.test.ts` has carried a
third layout through every stage of the tool chain since. So the third option costs a folder.

## 1. A layout may exist to be looked at

`p42` is a layout that is **not a candidate for `ship`** by being there. It holds a structure
somebody wants to see in the frame, beside `demo`, at the address `ly=p42`, and nothing more.
Whether any of it ships is decided the way ADR 0078 §2 says, by the people who decide it, and
copying a layout's files into `ship` is the commit that records that decision, not this one.

The name is the design file's, so the layout can be traced back to what it was built from.
A layout named for a design is expected to go when the design has been decided either way.

## 2. `p42` arranges by format, as far as the blocks allow

| Tab | Screen | What it holds |
|---|---|---|
| Aktuell | `aktuell` | the masthead with the date, search, feed status, hero, latest research, the media row, a callout |
| Dossiers | `dossiers` | its title and nothing else (§3) |
| Mediathek | `mediathek` | `demo`'s Mediathek: live radio, podcasts, conversations, fun facts, bonus audio |
| Mitmachen | `mitmachen` | `demo`'s Mitmachen, plus the project directory from Entdecken |
| Profil | `profil` | `demo`'s Profil, unchanged (§4) |

**Video and Audio are one tab.** The design's Video tab is a vertical clip feed, and
`SOURCES.md` names no source for vertical video. Two tabs, one of them filled with the
same landscape videos Mediathek has, would show a split the content does not have yet.

**Entdecken goes, its blocks do not.** Search moves to the top of Aktuell, where the design puts
it. The project directory moves to Mitmachen: the design has no directory, and part of
what it lists (CrowdNewsroom, Faktenforum, the Abriss-Atlas) is a way to take part. The topic
rail is left out until Dossiers has something to sort.

**Search and the account stay in the screen, not in the platform header.** The design draws
them as a floating bar. [ADR 0030](0030-the-platforms-header-and-ours-on-web.md) keeps the
native header plain, and a block is what the newsroom can place and move (ADR 0073 §1), where a
property of the route is not. Whether `screen-header` grows a search and an account control is
the next step's question, not this record's.

**The design's time block is not built.** Tiles locked until a given hour ("Ab 12 Uhr") are the
timetable [ADR 0039](0039-the-home-screen-is-a-day-not-a-timetable.md) gave up, with its reasons.
A screen that changes over the day does it with ADR 0039's moments, which `p42` can be given
like any other layout.

## 3. A tab with nothing in it is shown, not left out

Dossiers holds only its header. The app has no dossier: no type, no source, no block, and no
answer yet to whether a dossier is a category, a tag or an object the newsroom keeps. Leaving
the tab out would show a structure the design does not have; filling it with topic pages would
answer that question by accident. An empty tab shows the gap where it is.

## 4. Profil stays a tab in `p42`

The design drops it and puts the account behind a button. Four of Profil's five blocks are
club and impact content the design places nowhere, and a layout that loses content cannot be
compared with one that has it. This is a deviation from the design and is meant as a question
back to it, not as a verdict.

## What this retires

**ADR 0078 §2, the count.** "There are two layouts today" is struck in its heading; the two it
describes are unchanged, and `ship` stays empty.

Nothing else is struck. ADR 0078 §3 holds as written: `p42` has a `bundle.ts` for the workbench
and the tests and no path into the app, and `test/layouts.test.ts` fails on one.
`EXAMPLE_LAYOUT` stays `demo`, because it says what an old link without a layout meant.

## What this does not decide

1. **The tab structure the app ships.** §1.
2. **What a dossier is**, and so what the Dossiers tab draws.
3. **A Video tab of its own**, which waits for a source of portrait clips.
4. **The blocks Aktuell is missing** against the design: the news stage, a dossier of the day,
   a graphic of the day, analysis, a row of portrait clips (the landscape media row stands in
   its place). Each is a block of its own.
