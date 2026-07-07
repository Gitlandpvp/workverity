import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Field, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Profile } from '@/lib/types';

export function ProfileScreen() {
  const { userId, profile, refreshProfile, signOut } = useAuth();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  if (!profile || !userId) return <Loading />;
  const isCompany = profile.role === 'company';

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      const patch: Partial<Profile> = isCompany
        ? {
            full_name: form.full_name ?? '',
            company_name: form.company_name ?? '',
            company_website: form.company_website ?? '',
          }
        : {
            full_name: form.full_name ?? '',
            headline: form.headline ?? '',
            location: form.location ?? '',
            bio: form.bio ?? '',
          };
      await api.updateProfile(userId!, patch);
      await refreshProfile();
      toastSuccess('Perfil actualizado.');
    } catch (e: any) {
      toastError(e.message ?? 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={{ marginTop: Spacing.two, marginBottom: Spacing.one }}>
        <ThemedText type="subtitle">{isCompany ? 'Perfil de empresa' : 'Mi perfil'}</ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          {profile.email}
        </ThemedText>
      </View>

      {isCompany ? (
        <>
          <Field
            label="Nombre de la empresa"
            value={form.company_name ?? ''}
            onChangeText={(v) => set('company_name', v)}
          />
          <Field
            label="Persona de contacto"
            value={form.full_name ?? ''}
            onChangeText={(v) => set('full_name', v)}
          />
          <Field
            label="Sitio web"
            value={form.company_website ?? ''}
            onChangeText={(v) => set('company_website', v)}
            autoCapitalize="none"
            placeholder="https://..."
          />
        </>
      ) : (
        <>
          <Field
            label="Nombre completo"
            value={form.full_name ?? ''}
            onChangeText={(v) => set('full_name', v)}
          />
          <Field
            label="Titular profesional"
            value={form.headline ?? ''}
            onChangeText={(v) => set('headline', v)}
            placeholder="Ej. Desarrolladora Frontend"
          />
          <Field
            label="Ubicación"
            value={form.location ?? ''}
            onChangeText={(v) => set('location', v)}
            placeholder="Ciudad"
          />
          <Field
            label="Sobre mí"
            value={form.bio ?? ''}
            onChangeText={(v) => set('bio', v)}
            multiline
            numberOfLines={4}
            style={{ minHeight: 100, textAlignVertical: 'top' }}
          />
        </>
      )}

      <Button title="Guardar cambios" onPress={save} loading={saving} />
      <Button title="Cerrar sesión" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
