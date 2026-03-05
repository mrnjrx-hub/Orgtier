import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DrawerProvider } from '@/contexts/DrawerContext';
import { AppProvider } from '@/contexts/AppContext';
import Drawer from '@/components/Drawer';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <AppProvider>
            <DrawerProvider>
              <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="dashboard" />
                <Stack.Screen name="goals/index" />
                <Stack.Screen name="goals/[id]" />
                <Stack.Screen name="goals/new" />
                <Stack.Screen name="activities/index" />
                <Stack.Screen name="activities/[id]" />
                <Stack.Screen name="activities/new" />
                <Stack.Screen name="tasks/new" />
                <Stack.Screen name="procurement/index" />
                <Stack.Screen name="procurement/[id]" />
                <Stack.Screen name="procurement/new" />
                <Stack.Screen name="analytics" />
                <Stack.Screen name="gantt" />
                <Stack.Screen name="reports" />
                <Stack.Screen name="admin" />
              </Stack>
              <Drawer />
            </DrawerProvider>
          </AppProvider>
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
