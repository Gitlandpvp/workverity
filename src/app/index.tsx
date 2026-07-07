import { Redirect } from 'expo-router';

import { Loading } from '@/components/ui/kit';
import { useAuth } from '@/lib/auth';
import { homeHref } from '@/lib/nav';

// Punto de entrada: redirige según el estado de sesión y el rol.
export default function Index() {
  const { loading, userId, profile } = useAuth();

  if (loading) return <Loading />;
  if (!userId) return <Redirect href="/(auth)/sign-in" />;
  if (!profile) return <Loading />;
  return <Redirect href={homeHref(profile)} />;
}
