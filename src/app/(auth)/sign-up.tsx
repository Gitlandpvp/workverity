import { Link, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Field, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { isSupabaseConfigured } from '@/lib/config';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Role } from '@/lib/types';

export default function SignUp() {
  const theme = useTheme();
  const [role, setRole] = useState<Role>('candidate');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!fullName || !email || !password) {
      toastError('Completa nombre, email y contraseña.');
      return;
    }
    if (role === 'company' && !companyName) {
      toastError('Introduce el nombre de la empresa.');
      return;
    }
    if (password.length < 6) {
      toastError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await api.signUp({
        email: email.trim(),
        password,
        role,
        fullName: fullName.trim(),
        companyName: companyName.trim(),
      });
      if (isSupabaseConfigured) {
        toastSuccess('Cuenta creada. Si se pide, revisa tu email para confirmarla.');
      }
    } catch (e: any) {
      toastError(e.message ?? 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ gap: Spacing.two, marginTop: Spacing.four, marginBottom: Spacing.two }}>
        <ThemedText type="subtitle">Crear cuenta</ThemedText>
        <ThemedText themeColor="textSecondary">¿Qué tipo de cuenta necesitas?</ThemedText>
      </View>

      {/* Selector de rol */}
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {(['candidate', 'company'] as Role[]).map((r) => {
          const selected = role === r;
          return (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={{
                flex: 1,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: selected ? theme.primary : theme.backgroundElement,
                paddingVertical: Spacing.three,
                alignItems: 'center',
              }}>
              <ThemedText
                style={{
                  fontWeight: '700',
                  color: selected ? theme.primaryText : theme.text,
                }}>
                {r === 'candidate' ? 'Busco empleo' : 'Soy empresa'}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <Field
        label={role === 'company' ? 'Nombre de contacto' : 'Nombre completo'}
        value={fullName}
        onChangeText={setFullName}
        placeholder="Tu nombre"
      />
      {role === 'company' && (
        <Field
          label="Nombre de la empresa"
          value={companyName}
          onChangeText={setCompanyName}
          placeholder="Mi Empresa S.L."
        />
      )}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="tucorreo@ejemplo.com"
      />
      <Field
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Mínimo 6 caracteres"
      />

      <Button title="Crear cuenta" onPress={handleSignUp} loading={loading} />

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: Spacing.one }}>
        <ThemedText themeColor="textSecondary">¿Ya tienes cuenta?</ThemedText>
        <Link href="/(auth)/sign-in">
          <ThemedText style={{ fontWeight: '700' }} themeColor="primary">
            Inicia sesión
          </ThemedText>
        </Link>
      </View>
    </Screen>
  );
}
