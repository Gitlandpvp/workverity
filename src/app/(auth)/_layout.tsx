import { Redirect, Stack } from 'expo-router';

import { Loading } from '@/components/ui/kit';
import { useAuth } from '@/lib/auth';
import { homeHref } from '@/lib/nav';

export default function AuthLayout() {
  const { loading, userId, profile } = useAuth();

  if (loading) return <Loading />;
  // Si ya hay sesión, fuera de las pantallas de login.
  if (userId && profile) return <Redirect href={homeHref(profile)} />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
