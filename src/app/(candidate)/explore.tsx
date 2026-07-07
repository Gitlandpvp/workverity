import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { JobCard } from '@/components/job-card';
import { ThemedText } from '@/components/themed-text';
import { EmptyState, Field, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import type { Job } from '@/lib/types';

export default function Explore() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback((q?: string) => {
    api.listJobs(q).then(setJobs);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(search);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [load]),
  );

  return (
    <Screen>
      <View style={{ marginTop: Spacing.two }}>
        <ThemedText type="subtitle">Explorar empleos</ThemedText>
      </View>

      <Field
        placeholder="Buscar por puesto, empresa o ciudad"
        value={search}
        onChangeText={(v) => {
          setSearch(v);
          load(v);
        }}
        autoCapitalize="none"
        returnKeyType="search"
      />

      {jobs === null ? (
        <Loading />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No hay ofertas"
          subtitle={search ? 'Prueba con otra búsqueda.' : 'Vuelve pronto: se publican ofertas nuevas.'}
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onPress={() => router.push(`/job/${job.id}`)} />
          ))}
        </View>
      )}
    </Screen>
  );
}
