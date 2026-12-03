import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { createIntl } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { REPO, ROOT } from '../../plugin/collect.ts';
import { de as appGerman } from '../../../../packages/catalogue/src/de/index.ts';
import { readWordings } from '../../scripts/submission-strings.ts';
import { readSubmission } from '../../scripts/submission.ts';
import { de } from '../../src/i18n/catalogue/de';
import { HOME_LAYOUT_FILE, SHIPPED, withHidden } from '../../src/preview/home/document';
import { copyNow } from '../../src/preview/clipboard';
import { submission } from '../../src/preview/home/write';
import { stringsSubmission } from '../../src/preview/strings/submit';
import {
  issueAddress,
  issueFor,
  kindOfTitle,
  SUBMISSION_ADDRESS_LIMIT,
  SUBMISSION_KINDS,
  VIA_LINK,
} from '../../src/preview/submission';

/**
 * Submit changes (ADR 0061 §1) ends on github.com, so the address is the whole of what the
 * workbench contributes and the one thing here that can quietly point at nothing, or at
 * a page GitHub refuses.
 */
const intl = createIntl({ locale: 'de', defaultLocale: 'en', messages: de });
const format = (
  message: Parameters<typeof intl.formatMessage>[0],
  values?: Record<string, string>,
) => intl.formatMessage(message, values);

const EDITED = withHidden(SHIPPED, null, 'latest-research', true);

describe('a draft that arrived by a link, submitted', () => {
  it('says so in the block the workflow reads, and the workflow reads it back', () => {
    const { body } = submission(EDITED, format, 'home', 'demo', VIA_LINK);
    const read = readSubmission('[layout] Änderungen am Bildschirm home im Layout demo', body);
    expect(JSON.parse(read.payload)).toMatchObject({ via: 'link', layout: 'demo' });
  });

  it('says nothing for a draft that was the person’s own', () => {
    const { body } = submission(EDITED, format, 'home', 'demo');
    expect(body).not.toContain('"via"');
  });
});

describe('where Submit changes sends a person', () => {
  it('is a new issue on this repository, titled with the layout kind’s prefix and the layout it is about', () => {
    const { href, fits } = submission(EDITED, format, 'home', 'ship');
    expect(fits).toBe(true);
    const url = new URL(href);
    expect(`${url.origin}${url.pathname}`).toBe(`${REPO}/issues/new`);
    const title = url.searchParams.get('title') ?? '';
    expect(kindOfTitle(title)).toBe('layout');
    expect(title).toBe('[layout] Änderungen am Bildschirm home im Layout ship');
  });

  it('carries the document exactly as Save would write it, in the one fenced block', () => {
    const { href, body } = submission(EDITED, format, 'home', 'demo');
    expect(new URL(href).searchParams.get('body')).toBe(body);
    const fenced = /```json\n([\s\S]*?)```/.exec(body);
    expect(fenced?.[1]).toBeDefined();
    expect(JSON.parse(fenced?.[1] ?? '')).toMatchObject({
      layout: 'demo',
      target: 'home',
      document: { version: SHIPPED.version },
    });
  });

  /*
   * The kind's file is where the workflow writes. A move of the file done in one place would
   * leave the workflow writing a path that has gone, and the dev server's Save writing a
   * new file beside it. Both read HOME_LAYOUT_FILE, so asking the disk once covers both.
   */
  it('names a file the repository actually has', () => {
    expect(SUBMISSION_KINDS.home.file).toBe(HOME_LAYOUT_FILE);
    expect(existsSync(join(ROOT, HOME_LAYOUT_FILE))).toBe(true);
  });
});

describe('an address too long for GitHub', () => {
  const issue = issueFor('home', `{"filler":"${'x'.repeat(SUBMISSION_ADDRESS_LIMIT)}"}`, {
    heading: 'Heading',
    lead: 'Lead.',
  });

  it('keeps the title and carries the help sentence in place of the body', () => {
    const { href, fits } = issueAddress(REPO, issue, 'Paste it here.');
    expect(fits).toBe(false);
    expect(href.length).toBeLessThanOrEqual(SUBMISSION_ADDRESS_LIMIT);
    const url = new URL(href);
    expect(url.searchParams.get('title')).toBe(issue.title);
    expect(url.searchParams.get('body')).toBe('Paste it here.');
  });

  it('fits right up to the limit, and not one character past it', () => {
    const base = `${REPO}/issues/new?title=${encodeURIComponent('t')}&body=`;
    const room = SUBMISSION_ADDRESS_LIMIT - base.length;
    expect(issueAddress(REPO, { title: 't', body: 'a'.repeat(room) }, 'h').fits).toBe(true);
    expect(issueAddress(REPO, { title: 't', body: 'a'.repeat(room + 1) }, 'h').fits).toBe(false);
  });

  it('answers false rather than throwing where there is no clipboard', () => {
    // Node has no `document` in this suite, which is the refused case.
    expect(copyNow('text')).toBe(false);
  });
});

describe('where Submit texts sends a person (ADR 0062)', () => {
  const WORDINGS = {
    'home.viewAll': 'Alle zeigen',
    'home.latestResearch': 'Unsere neuesten Recherchen',
  };

  it('is a new issue on this repository, titled with the strings kind’s prefix', () => {
    const { href, fits } = stringsSubmission(WORDINGS, format, REPO);
    expect(fits).toBe(true);
    const url = new URL(href);
    expect(`${url.origin}${url.pathname}`).toBe(`${REPO}/issues/new`);
    const title = url.searchParams.get('title') ?? '';
    expect(kindOfTitle(title)).toBe('strings');
    expect(title).toBe('[texte] Änderungen an den Texten der App');
  });

  /*
   * The two ends of one format: what the workbench opens is what the workflow reads. A
   * change on either side that the other did not follow is a submission that fails on
   * GitHub, which is the one place nobody sees it fail before a person does.
   */
  it('carries the wordings one per line, in id order, as the workflow reads them back', () => {
    const { href, body } = stringsSubmission(WORDINGS, format, REPO);
    const url = new URL(href);
    expect(url.searchParams.get('body')).toBe(body);
    const { kind, payload } = readSubmission(url.searchParams.get('title') ?? '', body);
    expect(kind).toBe('strings');
    expect(payload).toBe(
      '{\n  "home.latestResearch": "Unsere neuesten Recherchen",\n  "home.viewAll": "Alle zeigen"\n}\n',
    );
    expect(readWordings(payload)).toEqual(WORDINGS);
  });

  it('goes by the clipboard past the address limit, keeping the title', () => {
    const many = Object.fromEntries(
      Object.entries(appGerman)
        .slice(0, 60)
        .map(([id, wording]) => [id, `${wording} (überarbeitet)`]),
    );
    const { href, fits, body } = stringsSubmission(many, format, REPO);
    expect(fits).toBe(false);
    expect(href.length).toBeLessThanOrEqual(SUBMISSION_ADDRESS_LIMIT);
    expect(kindOfTitle(new URL(href).searchParams.get('title') ?? '')).toBe('strings');
    expect(readWordings(readSubmission('[texte] x', body).payload)).toEqual(many);
  });
});
