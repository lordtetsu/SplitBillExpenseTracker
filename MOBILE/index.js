/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);

if (__DEV__) {
  // Replays money golden vectors on Hermes; logs IDs and PASS/FAIL only (MO-012).
  require('./src/app/devMoneySelfCheck').logMoneySelfCheck();
}
