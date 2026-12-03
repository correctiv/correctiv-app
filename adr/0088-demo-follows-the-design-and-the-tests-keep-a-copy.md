# ADR 0088 — `demo` follows the design, and the tests keep a copy

Status: accepted, 2026-12-03. Amends [ADR 0078](0078-layouts-ship-and-demo.md) §3, whose
sentence on what the app's tests read it replaces.

## Context

`demo` is the layout the workbench opens on while `ship` is empty
([ADR 0086](0086-the-workbench-opens-on-demo-while-ship-is-empty.md)), so it is what a visitor
takes the app to look like. The design team's prototype now has other tabs (Aktuell, Dossiers,
Video, Audio, Mitmachen) and other sections, and `demo` is to show them.

`demo` was also what three test harnesses were written against: the grammar's tests in the
core, the app's screen suites through `mocks.ts`, and the editor's suites in the workbench.
They assert on what those documents held: a callout lifted at 11:00, an early-access card for
paying members, a Mitmachen screen with an intro, thirteen sections on Home. A design change
broke sixty-odd tests that are about none of it.

## 1. The documents the tests were written against are frozen in the core's fixtures

`packages/app-core/test/__fixtures__/baseline-layout/` holds the five screens and the
navigation `demo` had on the day it changed, with a `bundle.ts` like a layout's. It is not a
layout: the registry does not list it, the workbench cannot open it, and nothing under `src/`
imports it. It changes when a test needs it to, and never because the design did.

## 2. Who reads which

- The core's tests read the copy (`__fixtures__/demo-layout.ts`).
- The app's suites read the copy in `ship`'s place (`apps/mobile/__tests__/support/mocks.ts`).
  This is the sentence of 0078 §3 it replaces; a suite about the empty bundle still puts
  `ship` back.
- The workbench reads layouts from their files, so a suite about the editor works on the
  layout's files as they are. A suite that needs particular content says so by reading the
  copy; a suite that lists screens takes the list from the layout instead of spelling it out.
- `demo` itself is still held to the grammar like every layout in the registry.

## Consequences

- `demo` can follow every revision of the design without touching a test that is not about it.
- The copy and `demo` drift apart, which is the point. A grammar feature both should show is
  added to the copy by the test that needs it.
