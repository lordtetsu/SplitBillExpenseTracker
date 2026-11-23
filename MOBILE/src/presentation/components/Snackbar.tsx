import React, {useEffect, useState} from 'react';
import {AccessibilityInfo, Pressable, StyleSheet, View} from 'react-native';
import {layout, radius, shadow, space, useTheme} from '../theme';
import {AppText} from './AppText';

interface Props {
  message: string | null;
  onDismiss: () => void;
  action?: {label: string; onPress: () => void};
}

/** COMPONENTS #36: 4 s, 10 s with an action while TalkBack is on. Polite live region. */
export function Snackbar({message, onDismiss, action}: Props) {
  const {colors} = useTheme();
  const [screenReader, setScreenReader] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled().then(v => alive && setScreenReader(v));
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = setTimeout(onDismiss, action && screenReader ? 10000 : 4000);
    return () => clearTimeout(timer);
  }, [message, action, screenReader, onDismiss]);
  if (!message) {
    return null;
  }
  return (
    <View
      testID="snackbar"
      accessibilityLiveRegion="polite"
      style={[styles.bar, shadow('sheet'), {backgroundColor: colors.inverseSurface}]}>
      <AppText variant="bodyMd" style={[styles.text, {color: colors.inverseOnSurface}]}>
        {message}
      </AppText>
      {action ? (
        <Pressable
          testID="snackbar-action"
          accessibilityRole="button"
          onPress={() => {
            action.onPress();
            onDismiss();
          }}
          style={styles.action}>
          <AppText variant="bodyMdStrong" style={{color: colors.inversePrimary}}>
            {action.label}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    start: space.lg,
    end: space.lg,
    bottom: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    paddingStart: space.lg,
    minHeight: layout.minTouchTarget,
  },
  text: {flex: 1, paddingVertical: space.md},
  action: {minHeight: layout.minTouchTarget, justifyContent: 'center', paddingHorizontal: space.lg},
});
