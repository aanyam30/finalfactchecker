import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onAuthStateChanged } from 'firebase/auth';

// 🚨 IMPORT YOUR FIREBASE AUTH INSTANCE
import { auth } from './config'; 

// 🚨 IMPORT YOUR SCREENS
import AuthScreen from './screens/auth'; 
import HomeScreen from './screens/homescreen'; 

const Stack = createNativeStackNavigator();

// --- 1. Loading Component ---
const LoadingScreen = () => (
  <View style={styles.center}>
    <ActivityIndicator size="large" color="#2962ff" />
    <Text style={styles.loadingText}>Checking authentication status...</Text>
  </View>
);

// --- 2. Main Router Logic ---
const RootNavigator = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listener to check if a user is logged in or out
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser); 
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return unsubscribe;
  }, []);

  if (loading) {
    // ⬅️ Show this while Firebase checks for cached login status
    return <LoadingScreen />; 
  }

  return (
    <Stack.Navigator 
      // Set the initial route name dynamically
      initialRouteName={user ? "Home" : "Profile"} 
      screenOptions={{ headerShown: false }}
    >
      {user ? (
        /* User is logged in: Only show the Home screen */
        <Stack.Screen name="Home" component={HomeScreen} />
      ) : (
        /* User is logged out: Only show the Auth/Login screen */
        // We use 'Profile' since your logout logic uses 'navigation.replace("Profile")'
        <Stack.Screen name="Profile" component={AuthScreen} />
      )}
    </Stack.Navigator>
  );
};

// --- 3. App Entry Point ---
export default function App() {
  return (
    // SafeAreaProvider is necessary for your <Header> component
    <SafeAreaProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// --- 4. Styles ---
const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#2962ff',
  },
});