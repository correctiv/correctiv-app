/**
 * The "Grafik des Tages" out of a Spotlight issue's body.
 *
 * Dependency-free like the rest of `lib/`. The section is found by its anchor,
 * `id="grafik-des-tages"`, which the table of contents links to as well, and not by
 * the block classes around it: those are the theme's and change with it, while the
 * anchor is what the newsroom's own contents list depends on.
 *
 * The section is a heading, a figure, and a paragraph whose last link is the
 * article. Saturday's issue has none of it, so this answers null and the caller
 * moves on to an earlier issue.
 */

import { plainText } from './html';

export interface ParsedGraphic {
  title: string;
  imageUrl: string;
  width: number;
  height: number;
  caption: string;
  articleUrl: string | null;
}

const ANCHOR = 'grafik-des-tages';
const LEAD = /^Grafik des Tages:\s*/i;

function attr(tag: string, name: string): string | null {
  // `\b` and the quote together keep `src` from matching inside `srcset`.
  return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
}

function size(tag: string, name: string): number | null {
  const n = Number(attr(tag, name));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function parseSpotlightGraphic(html: string): ParsedGraphic | null {
  const at = html.indexOf(`id="${ANCHOR}"`);
  if (at < 0) return null;
  const headingStart = html.lastIndexOf('<h2', at);
  const headingEnd = html.indexOf('</h2>', at);
  if (headingStart < 0 || headingEnd < 0) return null;

  const rest = html.slice(headingEnd + 5);
  const next = rest.indexOf('<h2');
  const section = next < 0 ? rest : rest.slice(0, next);

  const figure = /<figure[\s\S]*?<\/figure>/.exec(section);
  const img = figure ? /<img\b[^>]*>/.exec(figure[0]) : null;
  if (!figure || !img) return null;
  const imageUrl = attr(img[0], 'src');
  const width = size(img[0], 'width');
  const height = size(img[0], 'height');
  if (!imageUrl || !width || !height) return null;

  const heading = plainText(html.slice(headingStart, headingEnd));
  const toc = new RegExp(`<a\\b[^>]*href="#${ANCHOR}"[^>]*>([\\s\\S]*?)</a>`).exec(html);
  const title = (toc ? plainText(toc[1]).replace(LEAD, '') : '') || heading;

  const after = section.slice(figure.index + figure[0].length);
  const paragraph = /<p\b[^>]*>([\s\S]*?)<\/p>/.exec(after)?.[1] ?? '';
  const links = [...paragraph.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>[\s\S]*?<\/a>/g)];
  const last = links.at(-1);
  const articleUrl = last && /^https?:\/\//.test(last[1]) ? last[1] : null;
  const caption = plainText(last ? paragraph.replace(last[0], '') : paragraph);

  return { title, imageUrl, width, height, caption, articleUrl };
}
