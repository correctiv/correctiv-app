/**
 * The layout the grammar's tests read: the frozen copy of `demo` (ADR 0088). The app bundles
 * `ship`, which is empty.
 */
import { BASELINE_NAVIGATION, BASELINE_SCREENS } from './baseline-layout/bundle';
import { parseHomeLayout, type HomeLayout } from '../../src/lib/home-layout';

export const DEMO_SCREENS = BASELINE_SCREENS;

export const DEMO_NAVIGATION = BASELINE_NAVIGATION;

export const demoHomeDocument = DEMO_SCREENS.home;

export const DEMO_HOME_LAYOUT: HomeLayout = parseHomeLayout(demoHomeDocument).layout!;
