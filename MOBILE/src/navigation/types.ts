import {NavigatorScreenParams, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

// Params carry IDs only, never amounts or receipt content (ADR-MO-002 Decision 4).
export type MainTabParamList = {
  Home: undefined;
  Transactions: undefined;
  Split: undefined; // center FAB: opens ReceiptSource, never shows its own screen
  Settlements: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingNotice: undefined;
  OnboardingPrefs: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  PeriodOverview: undefined;
  TransactionForm: {transactionId?: string} | undefined;
  CurrencyPicker: undefined;
  PrefPicker: {pref: 'language' | 'formatLocale' | 'timeZone' | 'weekStart'};
  ReceiptSource: undefined;
  BillItems: {draftId?: string} | undefined;
  BillPeople: {draftId?: string} | undefined;
  BillSplit: {draftId?: string} | undefined;
  BillReview: {draftId?: string} | undefined;
  BillDetail: {billId: string};
  RecordPayment: {billId: string; personId?: string; paymentId?: string};
  Export: undefined;
  SettingsCategories: undefined;
  SettingsDeleteStep2: undefined;
};

export function useRootNavigation() {
  return useNavigation<NativeStackNavigationProp<RootStackParamList>>();
}
