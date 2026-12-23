import { memo, type ComponentProps } from 'react';
import {
  BottomSheetScrollView,
  createBottomSheetScrollableComponent,
  SCROLLABLE_TYPE,
  type BottomSheetScrollViewMethods,
} from '@gorhom/bottom-sheet';
import { KeyboardAwareScrollView, type KeyboardAwareScrollViewProps } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';

type Props = ComponentProps<typeof BottomSheetScrollView> & KeyboardAwareScrollViewProps;

// Keep sheet gestures while letting Keyboard Controller reveal the focused
// input when switching between groups or inserting more option rows.
const AnimatedScrollView = Animated.createAnimatedComponent(KeyboardAwareScrollView);
const ScrollView = createBottomSheetScrollableComponent<BottomSheetScrollViewMethods, Props>(
  SCROLLABLE_TYPE.SCROLLVIEW, AnimatedScrollView,
);
export const ProductSheetScrollView = memo(ScrollView);
ProductSheetScrollView.displayName = 'ProductSheetScrollView';
