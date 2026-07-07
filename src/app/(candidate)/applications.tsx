import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, EmptyState, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { timeAgo } from '@/lib/format';
import { APPLICATION_STATUS_LABEL, type Application, type ApplicationStatus } from '@/lib/types';

export default function MyApplications() {
  const { userId } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [apps, setApps] = useState<Application[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (userId) api.listCandidateApplications(userId).then(setApps);
    }, [userId]),
  );

  function statusColor(status: ApplicationStatus) {
    return status === 'accepted'
      ? theme.success
      : status === 'rejected'
        ? theme.danger
        : status === 'reviewing'
          ? theme.warning
          : theme.textSecondary;
  }

  return (
    <Screen>
      <View style={{ marginTop: Spacing.two }}>
        <ThemedText type="subtitle">Mis candidaturas</ThemedText>
      </View>

      {apps === null ? (
        <Loading />
      ) : apps.length === 0 ? (
        <EmptyState
          title="No has aplicado a nada aún"
          subtitle="Explora ofertas y envía tu primera candidatura."
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {apps.map((app) => (
            <Card key={app.id} onPress={app.job ? () => router.push(`/job/${app.job!.id}`) : undefined}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold" themeColor="primary">
                    {app.job?.company_name ?? 'Empresa'}
                  </ThemedText>
                  <ThemedText style={{ fontSize: 17, fontWeight: '700' }}>
                    {app.job?.title ?? 'Oferta'}
                  </ThemedText>
                </View>
                <Badge label={APPLICATION_STATUS_LABEL[app.status]} color={statusColor(app.status)} />
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                Aplicaste {timeAgo(app.created_at).toLowerCase()}
              </ThemedText>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
