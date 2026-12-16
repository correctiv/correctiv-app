# ADR 0090 — A block may read the time of day to pick its window

Status: accepted, 2026-12-16. Complements
[ADR 0039](0039-the-home-screen-is-a-day-not-a-timetable.md) and
[ADR 0042](0042-the-timeline-belongs-to-the-stage.md); reverses neither.

## Context

The product decision is that the home screen changes over the day, mainly between morning,
midday and evening. ADR 0039 already carries that for sections: `moments` say when a place
appears, hides or changes its settings, and the document stays a day rather than a timetable.

The time stage on Aktuell is a different thing. It is one block that shows one card per window
of the day (from 6:00, from 12:00, from 18:00), the current window's card larger than the
others, and the reader can swipe back into yesterday. Which card is current is a fact about
the time, not about which sections the document lists.

## 1. A block may read the time of day to pick its active window

The block takes the instant the screen was folded at (`HomeModuleProps.instant`) and reads
Berlin's wall clock from it (`berlinWallClock`). It does not read the device clock itself, so
the workbench's simulated time moves the stage together with the rest of the page.

## 2. The windows and what is in them are data

A window is an id, a start time and an item. The core's `time-block.ts` only decides which
window is current, which are still locked and which are yesterday's; it names no hour. A later
source that answers with other windows, or with a fourth one, changes no code. Until there is
a source, `data/time-blocks.ts` is a sample in the shape of the answer.

## 3. It complements ADR 0039

Moments still decide which sections the screen has and how they are set. The stage does not
add a timetable to the document and no moment is needed to move it. It is the one place where
a block's own content depends on the hour, and it says so here so it does not become a pattern
for blocks that moments already serve.

## Consequences

- A window that has not started is drawn locked, without its content. The app never shows
  the content of a future window.
- Before the first window of the day starts, yesterday's last window is still the current one.
- The block wakes at the next window start, so the screen follows the clock without a reload.
