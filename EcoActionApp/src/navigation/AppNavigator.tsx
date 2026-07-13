import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

import EventsListScreen from '../screens/EventsListScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';
import RewardsScreen from '../screens/RewardsScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import PartnersScreen from '../screens/PartnersScreen';

export type EventsStackParamList = {
  EventsList: undefined;
  EventDetails: { eventId: string };
};

const Stack = createNativeStackNavigator<EventsStackParamList>();
const Tab = createBottomTabNavigator();

const GREEN = '#2e7d32';
const GREEN_LIGHT = '#e8f5e9';

function EventsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: GREEN },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen name="EventsList" component={EventsListScreen} options={{ title: 'Мероприятия' }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} options={{ title: 'Мероприятие' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: GREEN,
          tabBarInactiveTintColor: '#9e9e9e',
          tabBarStyle: { backgroundColor: '#fff' },
          tabBarIcon: ({ color, size }) => {
            const icons: Record<string, string> = {
              Events: 'leaf',
              Rewards: 'gift',
              Leaderboard: 'trophy',
              Partners: 'storefront',
            };
            return <Icon name={icons[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Events" component={EventsStack} options={{ title: 'Мероприятия' }} />
        <Tab.Screen name="Rewards" component={RewardsScreen} options={{ title: 'Баллы' }} />
        <Tab.Screen name="Leaderboard" component={LeaderboardScreen} options={{ title: 'Рейтинг' }} />
        <Tab.Screen name="Partners" component={PartnersScreen} options={{ title: 'Партнёры' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}