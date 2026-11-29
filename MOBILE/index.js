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
  // MO-010 debug-only persistence evidence harness (ADR-MO-004). Logs codes/counts only.
  require('./src/app/debug/persistenceSpike')
    .runPersistenceSpike()
    .catch(e => console.log('[MO-010] harness error', String(e && e.message).slice(0, 200)));
  // MO-030 debug-only receipt intake/OCR harness (ADR-MO-005). ltdebug:// deep links + share-in.
  require('./src/app/debug/receiptSpike').startReceiptSpike();
}
