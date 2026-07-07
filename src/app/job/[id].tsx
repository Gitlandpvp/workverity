import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, Button, Card, EmptyState, Field, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { employmentLabel, salaryLabel, timeAgo } from '@/lib/format';
import { toastError, toastSuccess } from '@/lib/toast';
import type { Job } from '@/lib/types';

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { userId, profile } = useAuth();

  const [job, setJob] = useState<Job | null | undefined>(undefined);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getJob(id).then(setJob);
  }, [id]);

  useEffect(() => {
    if (id && userId && profile?.role === 'candidate') {
      api.hasApplied(id, userId).then(setApplied);
    }
  }, [id, userId, profile]);

  if (job === undefined) return <Loading />;
  if (job === null)
    return (
      <Screen>
        <EmptyState title="Oferta no encontrada" subtitle="Puede que se haya eliminado." />
      </Screen>
    );

  const isOwner = userId === job.company_id;
  const isCandidate = profile?.role === 'candidate';
  const salary = salaryLabel(job);

  async function submitApplication() {
    if (!userId || !id) return;
    setSubmitting(true);
    try {
      await api.applyToJob({ jobId: id, candidateId: userId, coverLetter: coverLetter.trim() });
      setApplied(true);
      setShowForm(false);
      toastSuccess('¡Candidatura enviada!');
    } catch (e: any) {
      toastError(e.message ?? 'No se pudo enviar la candidatura.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: job.company_name ?? 'Oferta' }} />

      <View style={{ gap: Spacing.one }}>
        <ThemedText type="smallBold" themeColor="primary">
          {job.company_name ?? 'Empresa'}
        </ThemedText>
        <ThemedText type="title" style={{ fontSize: 30, lineHeight: 36 }}>
          {job.title}
        </ThemedText>
        <ThemedText themeColor="textSecondary">📍 {job.location}</ThemedText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, marginTop: Spacing.one }}>
          <Badge label={employmentLabel(job.employment_type)} color={theme.primary} />
          {salary ? <Badge label={salary} color={theme.success} /> : null}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Publicada {timeAgo(job.created_at).toLowerCase()}
        </ThemedText>
      </View>

      <Card>
        <ThemedText type="smallBold" themeColor="textSecondary">
          DESCRIPCIÓN
        </ThemedText>
        <ThemedText style={{ lineHeight: 24 }}>
          {job.description || 'Sin descripción.'}
        </ThemedText>
      </Card>

      {/* Acciones según el rol */}
      {isOwner && (
        <Button title="Editar esta oferta" variant="secondary" onPress={() => router.push(`/job-form?id=${job.id}`)} />
      )}

      {isCandidate && !isOwner && (
        <>
          {applied ? (
            <Card style={{ borderColor: theme.success }}>
              <ThemedText style={{ fontWeight: '700', color: theme.success }}>
                ✓ Ya has aplicado a esta oferta
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Sigue el estado en la pestaña «Candidaturas».
              </ThemedText>
            </Card>
          ) : showForm ? (
            <View style={{ gap: Spacing.two }}>
              <Field
                label="Carta de presentación (opcional)"
                value={coverLetter}
                onChangeText={setCoverLetter}
                multiline
                numberOfLines={5}
                style={{ minHeight: 120, textAlignVertical: 'top' }}
                placeholder="Cuéntale a la empresa por qué encajas en el puesto..."
              />
              <Button title="Enviar candidatura" onPress={submitApplication} loading={submitting} />
              <Button title="Cancelar" variant="ghost" onPress={() => setShowForm(false)} />
            </View>
          ) : (
            <Button title="Aplicar a esta oferta" onPress={() => setShowForm(true)} />
          )}
        </>
      )}

      {!userId && (
        <Button title="Inicia sesión para aplicar" onPress={() => router.push('/(auth)/sign-in')} />
      )}
    </Screen>
  );
}
