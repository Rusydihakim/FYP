import React from 'react';
import { StatusBar, AppRegistry } from 'react-native';
import { registerRootComponent } from 'expo';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';

function AppShell() {
  const { mode } = useTheme();
  return (
    <>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

// Register the root component with both Expo and React Native AppRegistry to ensure 'main' is registered
registerRootComponent(App);
AppRegistry.registerComponent('main', () => App);
