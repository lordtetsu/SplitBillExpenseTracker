import React from 'react';
import {Text} from 'react-native';
import {NumberSymbols} from '../../domain/money/decimal';
import {MoneyDigits, formatMoney} from '../format/money';
import {ColorRoles, typography, useTheme} from '../theme';

interface Props {
  minor: number | bigint;
  money: MoneyDigits;
  symbols: NumberSymbols;
  /** Spoken text with direction in words, e.g. t('a11y.money.youOwe', {...}). Required (README §2 a11y). */
  accessibilityLabel: string;
  testID: string;
  tone?: keyof ColorRoles['money'];
  variant?: 'numeralLg' | 'numeralMd' | 'numeralSm';
  signDisplay?: 'auto' | 'exceptZero';
}

/** One <Text> per amount, never truncated (TOKENS §2.3), sign from the formatter, color is not the only cue. */
export function MoneyText({
  minor,
  money,
  symbols,
  accessibilityLabel,
  testID,
  tone = 'neutral',
  variant = 'numeralSm',
  signDisplay = 'auto',
}: Props) {
  const {colors} = useTheme();
  return (
    <Text
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={[typography[variant], {color: colors.money[tone]}]}>
      {formatMoney(minor, money, symbols, signDisplay)}
    </Text>
  );
}
