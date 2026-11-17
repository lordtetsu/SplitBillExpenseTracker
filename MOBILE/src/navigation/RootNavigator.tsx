
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

type RootTabParamList = {
  Dashboard: undefined;
  Expenses: undefined;
  SplitBill: undefined;
  Settlements: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

type PlaceholderProps = {
  title: string;
  description: string;
};

function PlaceholderScreen({title, description}: PlaceholderProps) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

function DashboardScreen() {
  return (
    <PlaceholderScreen
      title="Dashboard"
      description="Ringkasan saldo dan pengeluaran Anda akan tampil di sini."
    />
  );
}

function ExpensesScreen() {
  return (
    <PlaceholderScreen
      title="Expenses"
      description="Daftar transaksi pengeluaran Anda."
    />
  );
}

function SplitBillScreen() {
  return (
    <PlaceholderScreen
      title="Split Bill"
      description="Buat dan kelola pembagian tagihan."
    />
  );
}

function SettlementsScreen() {
  return (
    <PlaceholderScreen
      title="Settlements"
      description="Pantau dan selesaikan utang piutang."
    />
  );
}

function SettingsScreen() {
  return (
    <PlaceholderScreen
      title="Settings"
      description="Pengaturan akun, mata uang, dan aplikasi."
    />
  );
}

const tabIcons: Record<keyof RootTabParamList, string> = {
  Dashboard: '⌂',
  Expenses: '↕',
  SplitBill: '⇄',
  Settlements: '✓',
  Settings: '⚙',
};

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarActiveTintColor: '#2563EB',
          tabBarInactiveTintColor: '#94A3B8',
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '500',
          },
          tabBarStyle: {
            height: 64,
            paddingTop: 6,
            paddingBottom: 6,
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E2E8F0',
          },
          tabBarIcon: ({color, size}) => (
            <Text style={{color, fontSize: size}}>
              {tabIcons[route.name]}
            </Text>
          ),
        })}>
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{title: 'Dashboard'}}
        />
        <Tab.Screen
          name="Expenses"
          component={ExpensesScreen}
          options={{title: 'Expenses'}}
        />
        <Tab.Screen
          name="SplitBill"
          component={SplitBillScreen}
          options={{title: 'Split Bill'}}
        />
        <Tab.Screen
          name="Settlements"
          component={SettlementsScreen}
          options={{title: 'Settlements'}}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{title: 'Settings'}}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
});
