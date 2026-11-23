import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppRoot} from './src/app/AppRoot';
import {I18nProvider} from './src/presentation/i18n';
import {useTheme} from './src/presentation/theme';

function App() {
  const {scheme} = useTheme();
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
        <AppRoot />
      </I18nProvider>
    </SafeAreaProvider>
  );
}

export default App;
