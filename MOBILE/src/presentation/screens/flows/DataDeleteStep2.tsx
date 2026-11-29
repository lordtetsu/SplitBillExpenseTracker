// DAT §3 step 2 (settings spec): type the localized word, then blocking delete. Shared by
// Settings → Delete all and DbKeyMissing → Reset; same test hooks from both entries.
import React, {useState} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {AppText, Button, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';
import {layout, radius, space, typography, useTheme} from '../../theme';

interface Props {
  onCancel: () => void;
  /** Rejects when the wipe fails; the screen then offers a retry. */
  onConfirm: () => Promise<void>;
}

export function DataDeleteStep2({onCancel, onConfirm}: Props) {
  const {t} = useI18n();
  const {colors} = useTheme();
  const [word, setWord] = useState('');
  const [phase, setPhase] = useState<'idle' | 'deleting' | 'failed'>('idle');
  const matches = word.trim().toLocaleLowerCase() === t('dataDelete.step2.word').toLocaleLowerCase();
  const deleting = phase === 'deleting';

  const confirm = async () => {
    setPhase('deleting');
    try {
      await onConfirm();
    } catch {
      setPhase('failed');
    }
  };

  return (
    <ScreenFrame
      testID="settings-delete-step2-screen"
      title={t('dataDelete.step2.title')}
      onBack={deleting ? undefined : onCancel}
      footer={
        <View testID={deleting ? 'settings-delete-step2-state-loading' : undefined} collapsable={false}>
          <Button
            testID="settings-delete-step2-confirm"
            variant="destructive"
            label={phase === 'failed' ? t('common.retry') : t('dataDelete.step2.confirm')}
            disabled={!matches}
            loading={deleting}
            loadingLabel={t('dataDelete.deleting')}
            onPress={confirm}
          />
          {/* F14: a disabled button says why (flows README §2). */}
          {!matches && !deleting ? (
            <AppText variant="caption" color="onSurfaceVariant" style={styles.reason}>
              {t('dataDelete.step2.title')}
            </AppText>
          ) : null}
        </View>
      }>
      <AppText variant="bodyMdStrong" importantForAccessibility="no">
        {t('dataDelete.step2.title')}
      </AppText>
      <TextInput
        testID="settings-delete-step2-field-word"
        value={word}
        onChangeText={setWord}
        editable={!deleting}
        autoCapitalize="characters"
        autoCorrect={false}
        accessibilityLabel={t('dataDelete.step2.title')}
        style={[
          styles.input,
          typography.bodyLg,
          {color: colors.onSurface, borderColor: colors.outline, backgroundColor: colors.surfaceContainerHigh},
        ]}
      />
      {phase === 'failed' ? (
        <View testID="settings-delete-step2-state-error" accessibilityLiveRegion="polite">
          <AppText color="error">{t('dataDelete.failed')}</AppText>
        </View>
      ) : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  reason: {marginTop: space.xs},
  input: {minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md},
});
