import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { supabase } from './src/lib/supabase';
import { ActivityIndicator, View } from 'react-native';
import { Edit3, Home, ListTodo } from 'lucide-react-native';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import LandingScreen from './src/screens/LandingScreen';
import NoteViewScreen from './src/screens/NoteViewScreen';
import QuizListScreen from './src/screens/QuizListScreen';
import QuizSessionScreen from './src/screens/QuizSessionScreen';
import QuizResultsScreen from './src/screens/QuizResultsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0f172a',
          borderRadius: 30,
          marginHorizontal: 20,
          marginBottom: 20,
          height: 60,
          position: 'absolute',
          borderTopWidth: 0,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#94a3b8'
      }}
    >
      <Tab.Screen 
        name="Landing" 
        component={LandingScreen} 
        options={{ tabBarIcon: ({ color }) => <Edit3 color={color} size={24} /> }}
      />
      <Tab.Screen 
        name="QuizList" 
        component={QuizListScreen} 
        options={{ tabBarIcon: ({ color }) => <ListTodo color={color} size={24} /> }}
      />
    </Tab.Navigator>
  );
}

import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    }).catch(err => {
      console.error("Auth error:", err);
      setLoading(false);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!session ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="MainTabs" component={MainTabs} />
              <Stack.Screen name="NoteView" component={NoteViewScreen} />
              <Stack.Screen name="QuizSession" component={QuizSessionScreen} />
              <Stack.Screen name="QuizResults" component={QuizResultsScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
