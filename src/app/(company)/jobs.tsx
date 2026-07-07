import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { JobCard } from '@/components/job-card';
import { ThemedText } from '@/components/themed-text';
import { Button, EmptyState, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Job } from '@/lib/types';

export default function CompanyJobs() {
  const { userId } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (userId) {
        api.listCompanyJobs(userId).then((data) => active && setJobs(data));
      }
      return () => {
        active = false;
      };
    }, [userId]),
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <ThemedText type="subtitle">Mis ofertas</ThemedText>
      </View>

      <Button title="+ Publicar oferta" onPress={() => router.push('/job-form')} />

      {jobs === null ? (
        <Loading />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="Aún no tienes ofertas"
          subtitle="Publica tu primera oferta para empezar a recibir candidaturas."
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onPress={() => router.push(`/job-form?id=${job.id}`)} />
          ))}
        </View>
      )}
    </Screen>
  );
}
