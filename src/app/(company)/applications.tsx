import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, Button, Card, EmptyState, Loading, Screen } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { timeAgo } from '@/lib/format';
import { APPLICATION_STATUS_LABEL, type Application, type ApplicationStatus } from '@/lib/types';

export default function CompanyApplications() {
  const { userId } = useAuth();
  const theme = useTheme();
  const [apps, setApps] = useState<Application[] | null>(null);

  const reload = useCallback(() => {
    if (userId) api.listCompanyApplications(userId).then(setApps);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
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

  async function setStatus(id: string, status: ApplicationStatus) {
    await api.updateApplicationStatus(id, status);
    reload();
  }

  return (
    <Screen>
      <ThemedText type="subtitle">Candidaturas recibidas</ThemedText>

      {apps === null ? (
        <Loading />
      ) : apps.length === 0 ? (
        <EmptyState
          title="Sin candidaturas todavía"
          subtitle="Cuando alguien aplique a tus ofertas, aparecerá aquí."
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {apps.map((app) => (
            <Card key={app.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText style={{ fontSize: 17, fontWeight: '700' }}>
                    {app.candidate?.full_name ?? 'Candidato'}
                  </ThemedText>
                  {app.candidate?.headline ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      {app.candidate.headline}
                    </ThemedText>
                  ) : null}
                </View>
                <Badge label={APPLICATION_STATUS_LABEL[app.status]} color={statusColor(app.status)} />
              </View>

              <ThemedText type="small" themeColor="primary">
                {app.job?.title ?? 'Oferta'}
              </ThemedText>

              {app.candidate?.location ? (
                <ThemedText type="small" themeColor="textSecondary">
                  📍 {app.candidate.location}
                </ThemedText>
              ) : null}

              {app.cover_letter ? (
                <ThemedText type="small" style={{ marginTop: Spacing.one }}>
                  {app.cover_letter}
                </ThemedText>
              ) : null}

              <ThemedText type="small" themeColor="textSecondary">
                {timeAgo(app.created_at)}
              </ThemedText>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, marginTop: Spacing.two }}>
                <Button
                  title="En revisión"
                  variant="secondary"
                  onPress={() => setStatus(app.id, 'reviewing')}
                  style={{ flex: 1, minHeight: 44 }}
                />
                <Button
                  title="Aceptar"
                  variant="primary"
                  onPress={() => setStatus(app.id, 'accepted')}
                  style={{ flex: 1, minHeight: 44 }}
                />
                <Button
                  title="Rechazar"
                  variant="danger"
                  onPress={() => setStatus(app.id, 'rejected')}
                  style={{ flex: 1, minHeight: 44 }}
                />
              </View>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
