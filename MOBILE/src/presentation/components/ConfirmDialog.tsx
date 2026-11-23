import React from 'react';
import {Modal, StyleSheet, View} from 'react-native';
import {radius, shadow, space, useTheme} from '../theme';
import {AppText} from './AppText';
import {Button} from './Button';

interface Props {
  /** Microcopy key prefix in kebab case: testIDs `dialog-<name>`, `-confirm`, `-cancel` (README §2.1). */
  name: string;
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
  /** Extra content between body and actions (e.g. a radio group, bill.adjust.basis). */
  children?: React.ReactNode;
  confirmDisabled?: boolean;
}

/** COMPONENTS #35: alert role, Cancel first in focus order, buttons stacked (safe at 200% font). */
export function ConfirmDialog({
  name,
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  destructive,
  children,
  confirmDisabled,
}: Props) {
  const {colors} = useTheme();
  return (
    <Modal transparent visible={visible} onRequestClose={onCancel} animationType="none">
      <View style={[styles.scrim, {backgroundColor: colors.scrim}]}>
        <View
          testID={`dialog-${name}`}
          accessibilityRole="alert"
          accessibilityViewIsModal
          style={[styles.card, shadow('sheet'), {backgroundColor: colors.surfaceContainerHigh}]}>
          <AppText variant="headlineSm" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="bodyMd" color="onSurfaceVariant">
            {body}
          </AppText>
          {children}
          <View style={styles.actions}>
            <Button testID={`dialog-${name}-cancel`} label={cancelLabel} onPress={onCancel} variant="text" />
            <Button
              testID={`dialog-${name}-confirm`}
              label={confirmLabel}
              onPress={onConfirm}
              disabled={confirmDisabled}
              variant={destructive ? 'destructive' : 'primary'}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {flex: 1, justifyContent: 'center', padding: space.xl},
  card: {borderRadius: radius.lg, padding: space.xl, gap: space.md},
  actions: {gap: space.sm, marginTop: space.sm},
});
