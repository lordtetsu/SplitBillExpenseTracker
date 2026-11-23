import {useEffect, useState} from 'react';
import {AccessibilityInfo, useColorScheme} from 'react-native';
import {ColorRoles, ColorScheme, colors, motion} from './tokens';

export * from './tokens';
export {shadow} from './shadow';

// v1.0 follows the system theme; no user override (DEC-T-048).
export function useTheme(): {scheme: ColorScheme; colors: ColorRoles} {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return {scheme, colors: colors[scheme]};
}

/** TOKENS §4.3: true when the OS "remove animations" setting is on. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => alive && setReduced(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/** Duration to animate with: 0 under reduced motion. */
export function useMotionDuration(kind: 'fast' | 'base' | 'slow'): number {
  return useReducedMotion() ? motion.reduced.duration : motion.duration[kind];
}
