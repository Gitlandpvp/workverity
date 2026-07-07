import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Field, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { isSupabaseConfigured } from '@/lib/config';
import { toastError } from '@/lib/toast';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    if (!email || !password) {
      toastError('Introduce tu email y contraseña.');
      return;
    }
    setLoading(true);
    try {
      await api.signIn(email.trim(), password);
      // La redirección la maneja el layout al cambiar la sesión.
    } catch (e: any) {
      toastError(e.message ?? 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: Spacing.two, marginTop: Spacing.five, marginBottom: Spacing.three }}>
        <ThemedText type="title">Empleos</ThemedText>
        <ThemedText themeColor="textSecondary">
          Encuentra tu próximo trabajo o publica ofertas para tu empresa.
        </ThemedText>
      </View>

      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="tucorreo@ejemplo.com"
      />
      <Field
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="••••••••"
      />

      <Button title="Iniciar sesión" onPress={handleSignIn} loading={loading} />

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText themeColor="textSecondary">¿No tienes cuenta?</ThemedText>
        <Link href="/(auth)/sign-up">
          <ThemedText style={{ fontWeight: '700' }} themeColor="primary">
            Regístrate
          </ThemedText>
        </Link>
      </View>

      {!isSupabaseConfigured && (
        <View style={{ marginTop: Spacing.four, gap: Spacing.one, opacity: 0.9 }}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            MODO DEMO (sin backend configurado)
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Empresa: empresa@demo.com · demo1234{'\n'}
            Candidato: candidato@demo.com · demo1234
          </ThemedText>
        </View>
      )}
    </Screen>
  );
}
