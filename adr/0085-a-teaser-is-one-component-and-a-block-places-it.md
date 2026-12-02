# ADR 0085 — A teaser is one component, and a block places it

Status: accepted, 2026-12-02. **Built:** `components/teaser/Teaser.tsx` with the lead, the
list and the rail layout, and `ArticleHero`, `ArticleRow`, `MediaCard` and `SeriesTile`
drawing through it. Not built: the fact-check rail and the callout card moving onto it,
which wait for two token changes.

## Context

The app draws a piece of content as a link to it in seven places, each written on its own:
`ArticleHero`, `ArticleRow`, `FaktencheckRail`, `MediaCard`, `EpisodeRow`, `SeriesTile` and
`CalloutCard`. They are made of the same parts (a `Thumbnail`, an `Overline`, a title in a
`Typo` variant, a meta line in grey, a `Pressable` that is a link named by its title) and
wire them up seven times. What they learned is spread the same way: why a row is a link and
what its name is (#102), why a two-colour meta line carries its own spaces, why a card on a
photograph uses `always-*`. A fix to one of them reaches the other six only if somebody
remembers.

The design team's current exploration draws teasers as a matrix: a handful of layouts
(lead, card, tile, rows with the image on either side, a list without one, a one-line
compact form) against the content types that may take each. Built the way the app builds
today, every filled cell is another component.

## 1. One component draws every teaser, and the per-content components bind a model to it

`Teaser` takes plain values (a title, an author, a date that is already formatted, later an
image and a kicker) and a layout. It knows no `FeedItem`, no `Video`, no locale and no store.
`ArticleRow` and the others stay, and become what they always half were: the place where one
model is read into a teaser's parts.

It lives in the app, not in `packages/app-core`. It is drawing, which is the host's half of
[ADR 0006](0006-one-core-two-hosts.md); a second host would draw its own.

## 2. The layout is a prop, and a layout exists when something draws it

`TeaserLayout` names the layouts `Teaser` can draw, and nothing else. The drawings are a
`Record` over it, so a name with no drawing does not compile. The design's matrix is where
the names come from, not a list to be filled in ahead of a caller: a layout is added with
the first component that needs it.

## 3. A block is the placement, and what a newsroom chooses is a block setting

A block decides where a teaser stands and which layout it takes. Should a newsroom get to
choose the layout of a block, that is a setting the block declares beside itself
([ADR 0045](0045-the-home-editor-arranges-the-blocks-it-draws.md) §9), not a `Teaser` prop
reached through the document. `Teaser` is not a block and gets no block id.

## 4. Moving a component onto it changes nothing on screen

Each move is its own pull request (one per layout, so two components that share a
layout move together), and what the component drew before it draws after, down
to the colours a deprecated tier still gives it. A change in how a teaser looks is a second
pull request with its own pictures. That keeps a refactor reviewable as one, and keeps a
change of design from hiding inside it.

## 5. A control is not a teaser

`media/EpisodeRow` looks like a list teaser and is not one: pressing it plays the episode
where it stands, its role is `button` and its spoken name is "Play" and the title.
`Teaser` guarantees two things, a link role and a name taken from the title, and a prop
that lets a caller change the role would make both optional. So a row that does something
other than open its content stays its own component. Should the design want an episode
drawn as a teaser, the teaser gains a play control beside its link, which is a change in
how it looks and goes under §4 as one.

## What this does not decide

1. **When the last two move**: the fact-check rail and the callout card, which wait for
   the rating colours and the radius scale.
2. **The layouts nothing draws yet**, which join under §2 when something does.
3. **Whether a newsroom chooses layouts at all.** §3 says where it would go, not that it will.
