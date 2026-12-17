/**
 * Tokens the app carries before wp-design-tokens does.
 *
 * The design system's own scale names six radii, `xs` 1 · `s` 2 · `md` 5 · `lg` 12 ·
 * `xl` 20 · `2xl` 28, and theme.css has the first three. The app's next layout draws
 * cards, sheets and pills with the other three, and the website draws none of them
 * yet, so they live here until upstream wants them.
 *
 * The values are spelled the way theme.css spells a radius, as `--var-radius-*` in
 * rem, and the generator adds them to the parsed variables before anything else reads
 * them: every artefact treats them as tokens, and none of them knows the difference.
 * The reader CSS for the article WebView is the exception, because it is theme.css as
 * written, and nothing in an article draws these.
 *
 * One colour has the same reason. The design marks what is new to the reader with a
 * highlighter in `accent-container`, a pale tint of the accent, and the website marks
 * nothing as new. It is a role, so it has a dark value in palette.js like every other.
 *
 * A second colour: the rare divider the design draws more subtly than `stroke`, which
 * stays for the outlines of controls. Its dark value is in palette.js.
 *
 * Three more colours have the same reason: the verdict of a fact check, `rating-false`,
 * `rating-mixed` and `rating-true`. The website draws its plaques from images, so it has
 * no colour for them. Each is a FILL that carries a label in `canvas`, and the light
 * values are the tones that keep white text at 4.5:1 or more (6.42, 6.84, 4.95). The dark
 * values are in palette.js.
 *
 * The day upstream defines one of these names, the generator throws. That is the
 * good outcome: delete the entry here and re-vendor. Upstream pending.
 */
export const ahead = {
  '--var-radius-lg': '0.75rem', // 12px
  '--var-radius-xl': '1.25rem', // 20px
  '--var-radius-2xl': '1.75rem', // 28px
  '--var-color-accent-container': '#ffe4e7',
  '--var-color-surface-sunken': '#d5d5d5',
  '--var-color-rating-false': '#c10007',
  '--var-color-rating-mixed': '#894b00',
  '--var-color-rating-true': '#008236',
};
