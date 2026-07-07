import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/kit';
import { Spacing } from '@/constants/theme';
import { employmentLabel, salaryLabel, timeAgo } from '@/lib/format';
import type { Job } from '@/lib/types';

export function JobCard({ job, onPress }: { job: Job; onPress?: () => void }) {
  const salary = salaryLabel(job);
  return (
    <Card onPress={onPress}>
      <ThemedText type="smallBold" themeColor="primary">
        {job.company_name ?? 'Empresa'}
      </ThemedText>
      <ThemedText style={{ fontSize: 18, fontWeight: '700' }}>{job.title}</ThemedText>
      <ThemedText themeColor="textSecondary" type="small">
        {job.location}
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, marginTop: Spacing.one }}>
        <Badge label={employmentLabel(job.employment_type)} />
        {salary ? <Badge label={salary} /> : null}
      </View>
      <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: Spacing.one }}>
        {timeAgo(job.created_at)}
      </ThemedText>
    </Card>
  );
}
