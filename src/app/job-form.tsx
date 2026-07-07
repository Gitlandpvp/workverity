import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Field, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toastError } from '@/lib/toast';
import { EMPLOYMENT_TYPES, type EmploymentType } from '@/lib/types';

function confirmDelete(onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('¿Eliminar esta oferta? No se puede deshacer.')) onYes();
  } else {
    Alert.alert('Eliminar oferta', '¿Seguro? No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: onYes },
    ]);
  }
}

export default function JobForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const router = useRouter();
  const theme = useTheme();
  const { userId, profile, loading: authLoading } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<EmploymentType>('full_time');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [ready, setReady] = useState(!isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      api.getJob(id).then((job) => {
        if (job) {
          setTitle(job.title);
          setDescription(job.description);
          setLocation(job.location);
          setType(job.employment_type);
          setSalaryMin(job.salary_min ? String(job.salary_min) : '');
          setSalaryMax(job.salary_max ? String(job.salary_max) : '');
        }
        setReady(true);
      });
    }
  }, [id, isEdit]);

  if (authLoading) return <Loading />;
  if (!userId) return <Redirect href="/(auth)/sign-in" />;
  if (profile && profile.role !== 'company') return <Redirect href="/(candidate)/explore" />;
  if (!ready) return <Loading />;

  async function save() {
    if (!title.trim()) {
      toastError('El título es obligatorio.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        company_id: userId!,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        employment_type: type,
        salary_min: salaryMin ? parseInt(salaryMin, 10) : null,
        salary_max: salaryMax ? parseInt(salaryMax, 10) : null,
      };
      if (isEdit && id) await api.updateJob(id, payload);
      else await api.createJob(payload);
      router.back();
    } catch (e: any) {
      toastError(e.message ?? 'No se pudo guardar la oferta.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    confirmDelete(async () => {
      await api.deleteJob(id);
      router.back();
    });
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: isEdit ? 'Editar oferta' : 'Nueva oferta' }} />

      <Field label="Título del puesto" value={title} onChangeText={setTitle} placeholder="Ej. Desarrollador/a React" />
      <Field
        label="Descripción"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={6}
        style={{ minHeight: 140, textAlignVertical: 'top' }}
        placeholder="Responsabilidades, requisitos, beneficios..."
      />
      <Field label="Ubicación" value={location} onChangeText={setLocation} placeholder="Ciudad o 'Remoto'" />

      {/* Tipo de empleo */}
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Tipo de empleo
        </ThemedText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one }}>
          {EMPLOYMENT_TYPES.map((t) => {
            const selected = type === t.value;
            return (
              <Pressable
                key={t.value}
                onPress={() => setType(t.value)}
                style={{
                  borderRadius: 999,
                  borderWidth: 1.5,
                  borderColor: selected ? theme.primary : theme.border,
                  backgroundColor: selected ? theme.primary : theme.backgroundElement,
                  paddingHorizontal: Spacing.three,
                  paddingVertical: Spacing.two,
                }}>
                <ThemedText type="small" style={{ color: selected ? theme.primaryText : theme.text, fontWeight: '600' }}>
                  {t.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Salario */}
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        <View style={{ flex: 1 }}>
          <Field
            label="Salario mín. (€/año)"
            value={salaryMin}
            onChangeText={setSalaryMin}
            keyboardType="numeric"
            placeholder="28000"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Salario máx. (€/año)"
            value={salaryMax}
            onChangeText={setSalaryMax}
            keyboardType="numeric"
            placeholder="40000"
          />
        </View>
      </View>

      <Button title={isEdit ? 'Guardar cambios' : 'Publicar oferta'} onPress={save} loading={saving} />
      {isEdit && <Button title="Eliminar oferta" variant="danger" onPress={remove} />}
    </Screen>
  );
}
