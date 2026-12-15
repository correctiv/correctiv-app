jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

import { topicGroups } from '@correctiv/app-core/data/topic-groups';
import { interests } from '@correctiv/app-core/data/interests';

import { parseHomeLayout } from '@correctiv/app-core/lib/home-layout';

import { press, render, renderedText } from './support/rendering';

import { TopicAccordion } from '@/components/discover/TopicAccordion';
import { ScreenBlocks } from '@/lib/home/ScreenBlocks';
import { HOME_MODULES } from '@/lib/home/modules';

const [first, second] = topicGroups;

/** The topic list of the search screen: parents from data, one open at a time. */
describe('the topic list', () => {
  it('draws every parent topic with its summary and no subtopic', () => {
    const text = renderedText(render(<TopicAccordion groups={topicGroups} onOpen={() => {}} />));
    for (const group of topicGroups) {
      expect(text).toContain(group.title);
      expect(text).toContain(group.summary);
    }
    expect(text).not.toContain(first.subtopics.at(-1)!.title);
  });

  it('shows the subtopics of the opened topic and closes the other one', () => {
    const tree = render(<TopicAccordion groups={topicGroups} onOpen={() => {}} />);
    press(tree, first.title);
    expect(renderedText(tree)).toContain(first.subtopics.at(-1)!.title);
    press(tree, second.title);
    const text = renderedText(tree);
    expect(text).toContain(second.subtopics.at(-1)!.title);
    expect(text).not.toContain(first.subtopics.at(-1)!.title);
  });

  it('closes an open topic when its head is pressed again', () => {
    const tree = render(<TopicAccordion groups={topicGroups} onOpen={() => {}} />);
    press(tree, first.title);
    press(tree, first.title);
    expect(renderedText(tree)).not.toContain(first.subtopics.at(-1)!.title);
  });

  it('exposes the expanded state on the head', () => {
    const tree = render(<TopicAccordion groups={topicGroups} onOpen={() => {}} />);
    const head = () =>
      tree.root.findAll(
        (node) =>
          typeof node.type === 'string' &&
          node.props.accessibilityLabel === first.title &&
          node.props.accessibilityRole === 'button',
      )[0];
    expect(head().props.accessibilityState).toEqual({ expanded: false });
    press(tree, first.title);
    expect(head().props.accessibilityState).toEqual({ expanded: true });
  });

  it('hands the pressed subtopic to whoever opens it', () => {
    const onOpen = jest.fn();
    const tree = render(<TopicAccordion groups={topicGroups} onOpen={onOpen} />);
    press(tree, first.title);
    press(tree, first.subtopics[1].title);
    expect(onOpen).toHaveBeenCalledWith(first.subtopics[1]);
  });
});

describe('the topic data', () => {
  it('points every subtopic at an app topic or an https address of correctiv.org', () => {
    const known = new Set(interests.map((interest) => interest.id));
    const hosts = topicGroups.flatMap((group) =>
      group.subtopics.map((sub) =>
        sub.interest
          ? known.has(sub.interest)
            ? 'correctiv.org'
            : 'unknown interest'
          : new URL(sub.url ?? 'about:blank').hostname,
      ),
    );
    expect(new Set(hosts)).toEqual(new Set(['correctiv.org']));
  });

  it('has unique ids inside each topic', () => {
    for (const group of topicGroups) {
      const ids = group.subtopics.map((sub) => sub.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('the topic list as a block', () => {
  const placed = (settings?: Record<string, unknown>) =>
    parseHomeLayout(
      {
        version: 4,
        title: { de: 'Bildschirm' },
        sections: [{ id: 'topics', module: 'topic-accordion', ...(settings ? { settings } : {}) }],
        moments: [],
      },
      new Set(Object.keys(HOME_MODULES)),
    ).layout!;

  it('draws the Themen heading when the heading setting is on', () => {
    const tree = render(<ScreenBlocks screen="entdecken" layout={placed({ heading: true })} />);
    expect(renderedText(tree)).toContain('Themen');
  });

  it('draws no heading by default', () => {
    const tree = render(<ScreenBlocks screen="entdecken" layout={placed()} />);
    expect(renderedText(tree)).not.toMatch(/Themen(?!\w)/);
  });
});
