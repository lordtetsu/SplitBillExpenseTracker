import React from 'react';
import {I18nManager, StyleSheet, Text} from 'react-native';
import {iconFontFamily, iconSize} from '../theme';

// Codepoints in the bundled MaterialSymbolsOutlined subset (scripts/fonts/build_fonts.py ICONS).
// Adding an icon = add it here and to ICONS, then rebuild the subset. A test keeps both lists equal.
export const iconCodepoints = {
  account_balance_wallet: 0xe850, add: 0xe145, arrow_back: 0xe5c4, arrow_drop_down: 0xe5c5,
  arrow_forward: 0xe5c8, call_made: 0xe0b2, call_received: 0xe0b5, call_split: 0xe0b6, check: 0xe668,
  check_circle: 0xf0be, chevron_left: 0xe5cb, chevron_right: 0xe5cc, close: 0xe5cd, delete: 0xe92e,
  delete_forever: 0xe92b, document_scanner: 0xe5fa, download: 0xf090, edit: 0xf097, edit_note: 0xe745,
  error: 0xf8b6, expand_less: 0xe5ce, expand_more: 0xe5cf, filter_list: 0xe152, group: 0xea21,
  history: 0xe8b3, home: 0xe9b2, image: 0xe3f4, info: 0xe88e, lock: 0xe899, lock_open: 0xe898,
  lock_reset: 0xeade, more_vert: 0xe5d4, open_in_new: 0xe89e, pending: 0xef64, percent: 0xeb58,
  person: 0xf0d3, photo_camera: 0xe412, picture_as_pdf: 0xe415, receipt_long: 0xef6e, schedule: 0xefd6,
  search: 0xef7a, send: 0xe163, settings: 0xe8b8, smartphone: 0xe7ba, timelapse: 0xe422, warning: 0xf083,
} as const;
export type IconName = keyof typeof iconCodepoints;

const DIRECTIONAL: ReadonlySet<IconName> = new Set<IconName>([
  'arrow_back', 'arrow_forward', 'chevron_left', 'chevron_right', 'call_made', 'call_received', 'send',
]);

interface Props {
  name: IconName;
  size?: number;
  color: string;
  /** false for an icon that is the whole visual of a fixed 48dp button (TOKENS §2.4). */
  allowFontScaling?: boolean;
}

/** Decorative glyph; meaning comes from the parent's label, so it is hidden from TalkBack. */
export function Icon({name, size = iconSize.md, color, allowFontScaling = true}: Props) {
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      allowFontScaling={allowFontScaling}
      style={[
        styles.icon,
        {fontSize: size, lineHeight: size, color},
        I18nManager.isRTL && DIRECTIONAL.has(name) ? styles.mirror : null,
      ]}>
      {String.fromCodePoint(iconCodepoints[name])}
    </Text>
  );
}

const styles = StyleSheet.create({
  icon: {fontFamily: iconFontFamily, textAlign: 'center', includeFontPadding: false},
  mirror: {transform: [{scaleX: -1}]},
});
