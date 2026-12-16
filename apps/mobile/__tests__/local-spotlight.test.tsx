import { localSpotlightIssue } from '@correctiv/app-core/data/local-spotlight';
import { act } from 'react-test-renderer';

import { LocalSpotlight } from '@/components/home/LocalSpotlight';
import { render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

describe('the local Spotlight card', () => {
  it('names the city in the mark and shows the issue with its date', () => {
    const text = renderedText(
      render(<LocalSpotlight issue={localSpotlightIssue} onPress={jest.fn()} />),
    );
    expect(text).toContain(`SPOTLIGHT ${localSpotlightIssue.city.toUpperCase()}`);
    expect(text).toContain(localSpotlightIssue.kicker);
    expect(text).toContain(localSpotlightIssue.subject);
    expect(text).toContain('23.11.2026');
  });

  it('hands the issue to whoever opens it', () => {
    const onPress = jest.fn();
    const tree = render(<LocalSpotlight issue={localSpotlightIssue} onPress={onPress} />);
    act(() => {
      tree.root.findAll((node) => node.props.accessibilityRole === 'link')[0]!.props.onPress();
    });
    expect(onPress).toHaveBeenCalledWith(localSpotlightIssue);
  });
});
