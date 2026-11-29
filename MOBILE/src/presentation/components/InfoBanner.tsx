import React from 'react';
import {StyleSheet, View} from 'react-native';
import {badgeTintAlpha, radius, space, useTheme, withAlpha} from '../theme';
import {AppText} from './AppText';
import {Icon} from './Icon';

/** InfoBanner #6, warning recipe (UX-005 F9): tertiary at 15%, onSurface text, announced once. */
export function InfoBanner({testID, text}: {testID?: string; text: string}) {
  const {colors} = useTheme();
  return (
    <View
      testID={testID}
      accessible
      accessibilityLiveRegion="polite"
      style={[styles.banner, {backgroundColor: withAlpha(colors.tertiary, badgeTintAlpha)}]}>
      <Icon name="warning" color={colors.tertiary} />
      <AppText style={styles.text}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md, alignItems: 'flex-start'},
  text: {flex: 1},
});
