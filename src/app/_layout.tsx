import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const dark = colorScheme === 'dark';
  const theme = dark ? Colors.dark : Colors.light;

  const navTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.background,
      card: theme.background,
      text: theme.text,
      primary: theme.accent,
      border: theme.border,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: theme.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Routine' }} />
        <Stack.Screen
          name="exercise-picker"
          options={{ title: 'Add Exercise', presentation: 'modal' }}
        />
        <Stack.Screen
          name="schedule-day"
          options={{ title: 'Assign Routine', presentation: 'modal' }}
        />
        <Stack.Screen
          name="workout/active"
          options={{ title: 'Workout', headerBackVisible: true, gestureEnabled: false }}
        />
        <Stack.Screen name="session/[id]" options={{ title: 'Session' }} />
        <Stack.Screen name="progress/[exerciseId]" options={{ title: 'Progress' }} />
      </Stack>
    </ThemeProvider>
  );
}
