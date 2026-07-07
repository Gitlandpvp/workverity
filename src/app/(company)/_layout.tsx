import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Text, type ColorValue } from 'react-native';

import { Loading } from '@/components/ui/kit';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';

function TabIcon({ emoji, color }: { emoji: string; color: ColorValue }) {
  return <Text style={{ fontSize: 22, color }}>{emoji}</Text>;
}

export default function CompanyLayout() {
  const { loading, userId, profile } = useAuth();
  const theme = useTheme();

  if (loading) return <Loading />;
  if (!userId) return <Redirect href="/(auth)/sign-in" />;
  if (profile && profile.role !== 'company') return <Redirect href="/(candidate)/explore" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: { backgroundColor: theme.background, borderTopColor: theme.border },
      }}>
      <Tabs.Screen
        name="jobs"
        options={{
          title: 'Mis ofertas',
          tabBarIcon: ({ color }) => <TabIcon emoji="💼" color={color} />,
        }}
      />
      <Tabs.Screen
        name="applications"
        options={{
          title: 'Candidaturas',
          tabBarIcon: ({ color }) => <TabIcon emoji="📥" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <TabIcon emoji="🏢" color={color} />,
        }}
      />
    </Tabs>
  );
}
