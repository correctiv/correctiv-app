import { Ionicons } from '@expo/vector-icons';
import { defineMessages, type IntlShape } from 'react-intl';

import type { DossierKind } from '@correctiv/app-core/types/models';

/**
 * What a post of a dossier is called, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/dossier.ts` (ADR 0026 §6).
 */
export const KIND_COPY = defineMessages({
  research: {
    id: 'dossier.kind.research',
    defaultMessage: 'Investigation',
    description: 'The type of one piece in a dossier, on a card: a piece of research.',
  },
  factcheck: {
    id: 'dossier.kind.factcheck',
    defaultMessage: 'Fact check',
    description: 'The type of one piece in a dossier, on a card: a fact check.',
  },
});

export const KIND_ICONS: Record<DossierKind, React.ComponentProps<typeof Ionicons>['name']> = {
  research: 'newspaper-outline',
  factcheck: 'checkmark-circle-outline',
};

export function kindLabel(intl: IntlShape, kind: DossierKind): string {
  return intl.formatMessage(KIND_COPY[kind]);
}
