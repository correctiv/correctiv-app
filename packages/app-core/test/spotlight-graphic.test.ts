import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/http', () => ({ fetchJson: vi.fn() }));

import { parseSpotlightGraphic } from '../src/lib/spotlight-graphic';
import { fetchSpotlightGraphic } from '../src/services/spotlight.service';
import { fetchJson } from '../src/services/http';

/**
 * Real issues from 2026-11-28 to 2026-12-03, trimmed to the table of contents entry
 * and the graphic's section: the newest, a wide chart; the one after, a tall one; and
 * a Saturday with none.
 */
const issues = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('./__fixtures__/spotlight/issues.json', import.meta.url)),
    'utf8',
  ),
) as { id: number; date: string; link: string; content: { rendered: string } }[];

const body = (id: number) => issues.find((i) => i.id === id)!.content.rendered;
const fetchMock = vi.mocked(fetchJson);

describe('parsing the graphic of the day', () => {
  it('reads a wide chart, its title and its article', () => {
    const graphic = parseSpotlightGraphic(body(302038));

    expect(graphic).toEqual({
      title: 'Immer mehr Beratungen wegen Medikamentenmissbrauch an der Charité',
      imageUrl:
        'https://correctiv.org/wp-content/uploads/2026/12/XYAsr-giftnotruf-der-charite-berlin-.png',
      width: 1240,
      height: 526,
      caption: expect.stringMatching(/^Eine Abfrage bei der Charité .* Was dahinter steht:$/),
      articleUrl:
        'https://correctiv.org/aktuelles/gesundheit/2026/11/27/pregabalin-wird-zur-droge-und-aerzte-verschreiben-es-weiter/',
    });
  });

  it('keeps the size of a tall chart, so a screen can cap it', () => {
    const graphic = parseSpotlightGraphic(body(301850));

    expect(graphic?.title).toBe('Gewalt im Bundestag');
    expect(graphic).toMatchObject({ width: 1954, height: 2560 });
    expect(graphic?.imageUrl).toMatch(/Bundestag_Voerlage.*-scaled\.png$/);
  });

  it('leaves the closing link out of the caption', () => {
    for (const { id } of issues.slice(0, 4)) {
      const graphic = parseSpotlightGraphic(body(id));
      expect(graphic?.caption).not.toContain('correctiv.org');
      expect(graphic?.articleUrl).toMatch(/^https:\/\/correctiv\.org\/(aktuelles|faktencheck)\//);
    }
  });

  it('answers null for an issue without the section, as Saturday has none', () => {
    expect(parseSpotlightGraphic(body(300867))).toBeNull();
  });

  it('answers null for a section without a picture, and for nothing at all', () => {
    expect(
      parseSpotlightGraphic('<h2 id="grafik-des-tages">Grafik des Tages</h2><p>x</p>'),
    ).toBeNull();
    expect(parseSpotlightGraphic('')).toBeNull();
  });

  it('falls back to the heading when the contents list does not name it', () => {
    const html =
      '<h2 id="grafik-des-tages"><strong>Grafik des Tages</strong></h2>' +
      '<figure><img width="10" height="5" src="https://x.test/a.png"></figure><p>Text</p>';

    expect(parseSpotlightGraphic(html)).toMatchObject({
      title: 'Grafik des Tages',
      caption: 'Text',
      articleUrl: null,
    });
  });
});

describe('fetching it', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('takes the newest issue that has one, whatever order the archive answers in', async () => {
    fetchMock.mockResolvedValue([...issues].reverse());

    const graphic = await fetchSpotlightGraphic();

    expect(graphic.issueId).toBe('nl-302038');
    expect(graphic.issueUrl).toBe(
      'https://correctiv.org/spotlight-newsletter/betrug-mit-nebenkosten/',
    );
    expect(fetchMock.mock.calls[0][0]).toContain('_fields=id%2Cdate%2Clink%2Ccontent');
  });

  it('skips Saturday and goes on to the one before', async () => {
    fetchMock.mockResolvedValue(issues.filter((i) => i.id === 300867 || i.id === 301382));

    expect((await fetchSpotlightGraphic()).issueId).toBe('nl-301382');
  });

  it('throws when none of the issues has a graphic', async () => {
    fetchMock.mockResolvedValue(issues.filter((i) => i.id === 300867));

    await expect(fetchSpotlightGraphic()).rejects.toThrow('No Spotlight issue with a graphic');
  });
});
