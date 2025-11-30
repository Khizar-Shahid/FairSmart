import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { store } from './src/store';
import AdminStackNavigator from './src/navigation/AdminStackNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <AdminStackNavigator />
      </NavigationContainer>
    </Provider>
  );
}

