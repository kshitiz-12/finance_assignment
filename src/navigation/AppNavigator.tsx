import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { BalancesScreen } from '../screens/BalancesScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AddPlaceholderScreen } from '../screens/AddPlaceholderScreen';
import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { ManageCategoriesScreen } from '../screens/ManageCategoriesScreen';
import { SignInScreen } from '../screens/SignInScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { PremiumTabBar } from '../components/PremiumTabBar';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';
import { AuthStackParamList, MainAppStackParamList, MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<MainAppStackParamList>();

function MainTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      tabBar={(props) => <PremiumTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Add" component={AddPlaceholderScreen} options={{ tabBarLabel: 'Add' }} />
      <Tab.Screen name="Balances" component={BalancesScreen} options={{ tabBarLabel: 'Balances' }} />
    </Tab.Navigator>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: Platform.OS === 'ios' ? 'fade' : 'slide_from_right',
      }}
    >
      <AuthStack.Screen name="SignIn" component={SignInScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    </AuthStack.Navigator>
  );
}

function SignedInNavigator() {
  const { colors } = useTheme();
  return (
    <AppStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: Platform.OS === 'ios' ? 'fade' : 'slide_from_right',
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <AppStack.Screen name="MainTabs" component={MainTabs} />
      <AppStack.Screen name="Profile" component={ProfileScreen} />
      <AppStack.Screen
        name="AddModal"
        component={AddTransactionScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <AppStack.Screen name="EditProfile" component={EditProfileScreen} />
      <AppStack.Screen name="ManageCategories" component={ManageCategoriesScreen} />
      <AppStack.Screen
        name="EditTransaction"
        component={AddTransactionScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
    </AppStack.Navigator>
  );
}

export function AppNavigator() {
  const { mode, colors } = useTheme();
  const { isReady, isSignedIn } = useAuth();

  const navTheme =
    mode === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: colors.bg,
            card: colors.bgElevated,
            text: colors.text,
            border: colors.cardBorder,
            primary: '#3B82F6',
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: colors.bg,
            card: colors.bgElevated,
            text: colors.text,
            border: colors.cardBorder,
            primary: '#3B82F6',
          },
        };

  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isSignedIn ? <SignedInNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
