import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import type { SpotlightGraphic as Graphic } from '@correctiv/app-core/data/spotlight';

import { SafeAreaView, SectionHeader, SplitRow, Typo } from '@/components/ui';
import { sizes } from '@/lib/theme';

/**
 * The card's own words, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/home.ts` (ADR 0026 §6). `SPOTLIGHT` is the newsletter's
 * name and a mark, so it carries no id.
 */
const COPY = defineMessages({
  heading: { id: 'home.graphic.heading', defaultMessage: 'Graphic of the day' },
  from: {
    id: 'home.graphic.from',
    defaultMessage: 'from',
    description:
      'The small word before the newsletter name in the heading row of the graphic of the day, as in: Graphic of the day, from SPOTLIGHT.',
  },
  fullscreen: {
    id: 'home.graphic.fullscreen',
    defaultMessage: 'Full screen',
    description:
      'The button that opens the graphic of the day full screen, and its accessible name. `video.clipFullscreen` is the same English on a clip.',
  },
  share: {
    id: 'home.graphic.share',
    defaultMessage: 'Share',
    description:
      'The button that hands the graphic of the day to the system share sheet, and its accessible name. `video.clipShare` is the same English on a clip.',
  },
  close: { id: 'home.graphic.close', defaultMessage: 'Close the graphic' },
});

/**
 * Colours the design draws and no token names. The newsletter's blue is its own
 * brand, and the full-screen stage is black whatever the scheme, like the video
 * frame's.
 */
const SPOTLIGHT_BLUE = '#2c63da';
const STAGE = '#000000';

/**
 * The tallest the picture gets, as width over height: the design's 367 × 470 frame.
 * A taller chart is shown whole inside it, on white.
 */
const TALLEST = 367 / 470;

/**
 * Wider than this, the buttons leave the picture and sit in a row under it. The design
 * lays them over a portrait chart; on a wide one (the newsletter also sends 1240 × 526)
 * the picture is shorter than the two buttons stacked, and they would cover the data.
 */
const OVERLAY_UP_TO = 1;

/** The most a pinch magnifies, where the platform pinches at all. */
const MAX_ZOOM = 4;

/**
 * The newsletter's chart of the day: the picture at its own proportions on a white
 * ground, with the two things a reader does to a chart laid over its edge.
 *
 * **The ground stays white in the dark scheme.** The charts are drawn on white, so a
 * dark surface would put a white rectangle on a dark frame anyway, and the labels
 * beside the buttons are dark for the same reason (`always-dark`).
 */
export function SpotlightGraphic({
  graphic,
  onShare,
}: {
  graphic: Graphic;
  onShare: (graphic: Graphic) => void;
}) {
  const intl = useIntl();
  const [open, setOpen] = useState(false);
  const ratio = Math.max(graphic.width / graphic.height, TALLEST);
  const overlay = ratio <= OVERLAY_UP_TO;
  const actions = (
    <>
      <RoundAction
        icon="expand-outline"
        label={intl.formatMessage(COPY.fullscreen)}
        onPress={() => setOpen(true)}
      />
      <RoundAction
        icon="share-outline"
        label={intl.formatMessage(COPY.share)}
        onPress={() => onShare(graphic)}
      />
    </>
  );

  return (
    <View>
      <SplitRow className="mb-s">
        <SectionHeader title={intl.formatMessage(COPY.heading)} />
        <View className="flex-row items-center gap-2xs">
          <Typo variant="body-s" color="on-canvas-muted">
            {intl.formatMessage(COPY.from)}
          </Typo>
          <View className="h-[12px] w-[12px] rounded-full bg-accent" />
          <Typo variant="body-m" style={{ color: SPOTLIGHT_BLUE }}>
            SPOTLIGHT
          </Typo>
        </View>
      </SplitRow>
      <View className="bg-always-light">
        <View className="overflow-hidden" style={{ aspectRatio: ratio }}>
          <Pressable
            onPress={() => setOpen(true)}
            accessibilityRole="imagebutton"
            accessibilityLabel={graphic.title}
            accessibilityHint={intl.formatMessage(COPY.fullscreen)}
            style={{ width: '100%', height: '100%' }}
          >
            <Image
              source={{ uri: graphic.imageUrl }}
              contentFit="contain"
              style={{ width: '100%', height: '100%' }}
              accessible={false}
            />
          </Pressable>
          {overlay ? (
            <View
              className="absolute bottom-sm right-xs items-center gap-sm"
              pointerEvents="box-none"
            >
              {actions}
            </View>
          ) : null}
        </View>
        {overlay ? null : (
          <View className="flex-row justify-end gap-sm px-xs pb-xs pt-xs">{actions}</View>
        )}
      </View>
      <Fullscreen graphic={graphic} visible={open} onClose={() => setOpen(false)} />
    </View>
  );
}

/** A black disc with a white glyph and its word underneath. */
function RoundAction({
  icon,
  label,
  onPress,
}: {
  icon: 'expand-outline' | 'share-outline';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="items-center gap-3xs"
    >
      <View
        className="items-center justify-center rounded-full"
        style={{ width: sizes.playButton, height: sizes.playButton, backgroundColor: STAGE }}
      >
        <Ionicons name={icon} size={22} color="#ffffff" />
      </View>
      <Typo variant="caption" weight="semibold" color="always-dark">
        {label}
      </Typo>
    </Pressable>
  );
}

/**
 * The chart alone, on black. A pinch zooms where the platform gives it for nothing
 * (a `ScrollView`'s zoom is iOS's); elsewhere the picture is simply contained. The
 * modal's own close request is Android's back button.
 */
function Fullscreen({
  graphic,
  visible,
  onClose,
}: {
  graphic: Graphic;
  visible: boolean;
  onClose: () => void;
}) {
  const intl = useIntl();
  const { width, height } = useWindowDimensions();
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1" style={{ backgroundColor: STAGE }}>
        <ScrollView
          maximumZoomScale={MAX_ZOOM}
          minimumZoomScale={1}
          centerContent
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        >
          <Image
            source={{ uri: graphic.imageUrl }}
            contentFit="contain"
            style={{ width, height }}
            accessibilityLabel={graphic.title}
          />
        </ScrollView>
        <SafeAreaView edges={['top']} className="absolute right-0 top-0" pointerEvents="box-none">
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.close)}
            className="items-center justify-center"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <Ionicons name="close" size={28} color="#ffffff" />
          </Pressable>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
