# ADR 0087 — Tokens ahead of upstream live in one file

Status: accepted, 2026-12-03, built for the radius scale. Builds on
[ADR 0077](0077-a-scale-key-may-not-name-a-tailwind-utility.md), whose naming rule the new
names keep.

## Context

The tokens come from wp-design-tokens, vendored byte-identical, and that repository serves the
website first. The design system's radius scale has six steps, `xs` 1 · `s` 2 · `md` 5 · `lg` 12
· `xl` 20 · `2xl` 28, and theme.css carries the first three, because the website draws nothing
rounder than 5 px. The app's next layout draws cards at 12, sheets at 20 and 28. The app may look
different from the website for a while, and the two are expected to meet again later, so the
missing steps are neither the website's problem today nor something the app should invent under
names of its own.

## 1. The radius scale is the design system's six steps, under its names

`lg`, `xl` and `2xl` at 12, 20 and 28 px, the names and values the design system's own scale
gives them. `s` reaches Tailwind as `sm`, as 0077 decided; the three new names are Tailwind's
own radius keys and collide with no side utility, which `theme-scale-collision.test.ts` checks.

## 2. A token upstream lacks goes into `ahead.js`, and its arrival upstream throws

`packages/design-tokens/ahead.js` holds every such token, spelled as theme.css would spell it
(`--var-radius-lg: 0.75rem`). The generator adds them to the parsed variables before anything
reads them, so every artefact treats them as tokens. When theme.css defines one of the names, the
generator throws, and the fix is to delete the entry. Nothing in the app is written against
`ahead.js` directly, so that deletion is the whole migration.

Values that are only a component's own measurement stay in the component. `ahead.js` is for
steps of a scale the design system has named.

## Consequences

- The app's `rounded-lg`, `rounded-xl` and `rounded-2xl` exist, at the design system's values.
- The article reader's CSS is theme.css as written and does not get them; nothing in an article
  draws them.
- The workbench keeps its own radius scale for its own interface (`styles/palette.css`); its
  `:root` values for `lg` and `xl` win over these there, as they won over Tailwind's before.
