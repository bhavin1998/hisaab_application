import React, {useState, useEffect} from 'react';
import {View, ActivityIndicator, StatusBar} from 'react-native';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import TransactionListScreen from './src/screens/TransactionListScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import {getUser, clearUser} from './src/auth';
import {colors} from './src/theme';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

const screenOptions = {
  headerStyle: {backgroundColor: colors.bg},
  headerTintColor: colors.text,
  headerTitleStyle: {fontWeight: '700'},
  contentStyle: {backgroundColor: colors.bg},
};

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    getUser().then(u => {
      setUser(u);
      setBooting(false);
    });
  }, []);

  async function logout() {
    await clearUser();
    setUser(null);
  }

  if (booting) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={screenOptions}>
          {!user ? (
            <Stack.Screen name="Login" options={{headerShown: false}}>
              {props => <LoginScreen {...props} onLogin={setUser} />}
            </Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="List" options={{headerShown: false}}>
                {props => (
                  <TransactionListScreen {...props} onLogout={logout} />
                )}
              </Stack.Screen>
              <Stack.Screen
                name="AddTransaction"
                component={AddTransactionScreen}
                options={({route}) => ({
                  title: route.params?.transaction
                    ? 'Edit transaction'
                    : 'Add transaction',
                })}
              />
              <Stack.Screen
                name="Detail"
                component={TransactionDetailScreen}
                options={{title: 'Detail'}}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
