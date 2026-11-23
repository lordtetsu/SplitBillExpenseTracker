import React, {useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {AppUiProvider} from '../presentation/appUi';
import {DarkTheme, DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {BottomTabNavigationOptions, createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Icon, IconName} from '../presentation/components';
import {I18nProvider, MessageKey, resolveLanguage, useI18n} from '../presentation/i18n';
import {HomeScreen} from '../presentation/screens/expense/HomeScreen';
import {PeriodOverviewScreen} from '../presentation/screens/expense/PeriodOverviewScreen';
import {TransactionFormScreen} from '../presentation/screens/expense/TransactionFormScreen';
import {TransactionsScreen} from '../presentation/screens/expense/TransactionsScreen';
import {SettingsScreen, SettlementsScreen} from '../presentation/screens/main/MainScreens';
import {EMPTY_PREFS_DRAFT, OnboardingDraft, PrefPickerScreen, PrefsDraft} from '../presentation/screens/prefs/PrefScreens';
import {
  BillDetailScreen,
  BillItemsScreen,
  BillPeopleScreen,
  BillReviewScreen,
  BillSplitScreen,
  CategoriesScreen,
  CurrencyPickerScreen,
  DeleteStep2Screen,
  ExportScreen,
  ReceiptSourceScreen,
  RecordPaymentScreen,
} from '../presentation/screens/flows/FlowScreens';
import {NoticeScreen, PrefsScreen, WelcomeScreen} from '../presentation/screens/onboarding/OnboardingScreens';
import {useSession} from '../presentation/session';
import {BillEditorProvider} from '../presentation/screens/bill/BillEditorContext';
import {badgeTintAlpha, layout, radius, typography, useLargeText, useTheme, withAlpha} from '../presentation/theme';
import {MainTabParamList, RootStackParamList, useRootNavigation} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TABS = {
  Home: {icon: 'home', label: 'nav.tab.home', testID: 'tab-home'},
  Transactions: {icon: 'receipt_long', label: 'nav.tab.transactions', testID: 'tab-transactions'},
  Split: {icon: 'call_split', label: 'nav.tab.splitBill', testID: 'tab-split'},
  Settlements: {icon: 'account_balance_wallet', label: 'nav.tab.settlements', testID: 'tab-settlements'},
  Settings: {icon: 'settings', label: 'nav.tab.settings', testID: 'tab-settings'},
} as const satisfies Record<keyof MainTabParamList, {icon: IconName; label: MessageKey; testID: string}>;

// Module-level renderer, not an inline component (MO-002a: react/no-unstable-nested-components).
// COMPONENTS L2: an active pill behind the icon, so selection is never color-only.
function tabIcon(name: IconName): BottomTabNavigationOptions['tabBarIcon'] {
  return ({color, focused}) => <TabIcon name={name} color={color} focused={focused} />;
}

function TabIcon({name, color, focused}: {name: IconName; color: string; focused: boolean}) {
  const {colors} = useTheme();
  return (
    <View
      style={[
        styles.pill,
        focused ? {backgroundColor: withAlpha(colors.primary, badgeTintAlpha)} : null,
      ]}>
      <Icon name={name} size={24} color={color} allowFontScaling={false} />
    </View>
  );
}

// The Split tab is the FAB entry: it opens the receipt-source sheet and never renders.
const SplitPlaceholder = () => null;

function MainTabs() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const rootNav = useRootNavigation();
  const large = useLargeText();
  const option = (name: keyof MainTabParamList): BottomTabNavigationOptions => ({
    title: t(TABS[name].label),
    tabBarAccessibilityLabel: t(TABS[name].label),
    tabBarButtonTestID: TABS[name].testID,
    tabBarIcon: tabIcon(TABS[name].icon),
  });
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarLabelStyle: typography.caption,
        // L2: icon-only at large text; the label stays as tabBarAccessibilityLabel.
        tabBarShowLabel: !large,
        tabBarIconStyle: styles.icon,
        tabBarStyle: {
          minHeight: layout.tabBarHeight,
          backgroundColor: colors.surfaceContainerLowest,
          borderTopColor: colors.outlineVariant,
        },
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={option('Home')} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={option('Transactions')} />
      <Tab.Screen
        name="Split"
        component={SplitPlaceholder}
        options={option('Split')}
        listeners={{
          tabPress: e => {
            e.preventDefault();
            rootNav.navigate('ReceiptSource');
          },
        }}
      />
      <Tab.Screen name="Settlements" component={SettlementsScreen} options={option('Settlements')} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={option('Settings')} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const {scheme, colors} = useTheme();
  // Completion and base currency are read from the vault DB preferences row (MO-054).
  const {prefs} = useSession();
  const onboarded = prefs.onboardedAt != null;
  const [values, setValues] = useState<PrefsDraft>(EMPTY_PREFS_DRAFT);
  const draft = useMemo(
    () => ({values, set: (patch: Partial<PrefsDraft>) => setValues(v => ({...v, ...patch}))}),
    [values],
  );
  // UI language: the saved (or onboarding) choice, else the device with English fallback (LOC-007).
  const chosen = onboarded ? prefs.language : values.language;
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.surface,
      card: colors.surfaceContainerLowest,
      text: colors.onSurface,
      border: colors.outlineVariant,
    },
  };
  return (
    <I18nProvider language={chosen ? resolveLanguage(chosen) : undefined}>
      <OnboardingDraft.Provider value={draft}>
        <AppUiProvider>
          <BillEditorProvider>
          <NavigationContainer theme={navTheme}>
            <Stack.Navigator screenOptions={{headerShown: false}}>
              {onboarded ? (
                <>
                  <Stack.Screen name="MainTabs" component={MainTabs} />
                  <Stack.Screen name="PeriodOverview" component={PeriodOverviewScreen} />
                  <Stack.Screen name="TransactionForm" component={TransactionFormScreen} />
                  <Stack.Screen name="BillItems" component={BillItemsScreen} />
                  <Stack.Screen name="BillPeople" component={BillPeopleScreen} />
                  <Stack.Screen name="BillSplit" component={BillSplitScreen} />
                  <Stack.Screen name="BillReview" component={BillReviewScreen} />
                  <Stack.Screen name="BillDetail" component={BillDetailScreen} />
                  <Stack.Screen name="Export" component={ExportScreen} />
                  <Stack.Screen name="SettingsCategories" component={CategoriesScreen} />
                  <Stack.Screen name="SettingsDeleteStep2" component={DeleteStep2Screen} />
                  <Stack.Group screenOptions={{presentation: 'modal'}}>
                    <Stack.Screen name="ReceiptSource" component={ReceiptSourceScreen} />
                    <Stack.Screen name="RecordPayment" component={RecordPaymentScreen} />
                  </Stack.Group>
                </>
              ) : (
                <>
                  <Stack.Screen name="OnboardingWelcome" component={WelcomeScreen} />
                  <Stack.Screen name="OnboardingNotice" component={NoticeScreen} />
                  <Stack.Screen name="OnboardingPrefs" component={PrefsScreen} />
                </>
              )}
              {/* Reachable from onboarding (base currency) and Settings. */}
              <Stack.Screen name="CurrencyPicker" component={CurrencyPickerScreen} options={{presentation: 'modal'}} />
              <Stack.Screen name="PrefPicker" component={PrefPickerScreen} options={{presentation: 'modal'}} />
            </Stack.Navigator>
          </NavigationContainer>
          </BillEditorProvider>
        </AppUiProvider>
      </OnboardingDraft.Provider>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  pill: {width: 56, height: 32, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center'},
  icon: {width: 56, height: 32},
});
