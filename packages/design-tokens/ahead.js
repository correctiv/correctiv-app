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
 * The day upstream defines one of these names, the generator throws. That is the
 * good outcome: delete the entry here and re-vendor. Upstream pending.
 */
export const ahead = {
  '--var-radius-lg': '0.75rem', // 12px
  '--var-radius-xl': '1.25rem', // 20px
  '--var-radius-2xl': '1.75rem', // 28px
};
