import React, {useState, useEffect} from 'react';
import {View, Text, ActivityIndicator, StatusBar} from 'react-native';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import TransactionListScreen from './src/screens/TransactionListScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import {getUser, clearUser} from './src/auth';
import {colors} from './src/theme';
import {ToastProvider} from './src/components/Toast';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
  headerShadowVisible: false,
  contentStyle: {backgroundColor: colors.bg},
};

// Transactions tab = its own stack (list -> detail -> add/edit)
function TransactionsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="List"
        component={TransactionListScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={({route}) => ({
          title: route.params?.transaction ? 'Edit transaction' : 'Add transaction',
        })}
      />
      <Stack.Screen
        name="Detail"
        component={TransactionDetailScreen}
        options={{title: 'Detail'}}
      />
    </Stack.Navigator>
  );
}

function TabIcon({label, focused}) {
  return (
    <Text style={{fontSize: 20, opacity: focused ? 1 : 0.5}}>{label}</Text>
  );
}

function MainTabs({onLogout}) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {fontSize: 11, fontWeight: '700'},
      }}>
      <Tab.Screen
        name="TransactionsTab"
        component={TransactionsStack}
        options={{
          title: 'Ledger',
          tabBarIcon: ({focused}) => <TabIcon label="📒" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SummaryTab"
        component={SummaryScreen}
        options={{
          title: 'Summary',
          tabBarIcon: ({focused}) => <TabIcon label="📊" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        options={{
          title: 'Settings',
          tabBarIcon: ({focused}) => <TabIcon label="⚙️" focused={focused} />,
        }}>
        {props => <SettingsScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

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
      <ToastProvider>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <NavigationContainer theme={navTheme}>
          {!user ? (
            <Stack.Navigator screenOptions={screenOptions}>
              <Stack.Screen name="Login" options={{headerShown: false}}>
                {props => <LoginScreen {...props} onLogin={setUser} />}
              </Stack.Screen>
            </Stack.Navigator>
          ) : (
            <MainTabs onLogout={logout} />
          )}
        </NavigationContainer>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
