import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { LoadingState, ErrorState } from '@/components/StateViews';
import { useDatabaseStats, useSyncStatus } from '@/hooks/usePhotos';
import { useTheme } from '@/hooks/useTheme';
import { formatFileSize } from '@/utils/formatting';

export default function DashboardScreen() {
  const { colors, accent } = useTheme();
  const { data: stats, isLoading, isError, refetch, isRefetching } = useDatabaseStats();
  const { data: syncStatus } = useSyncStatus();

  if (isLoading) return <LoadingState message="Loading dashboard..." />;
  if (isError || !stats) return <ErrorState message="Failed to load stats" onRetry={() => refetch()} />;

  const chartData = Object.entries(stats.fileTypes || {})
    .slice(0, 8)
    .map(([label, value]) => ({
      value,
      label: label.slice(0, 6),
      frontColor: accent,
    }));

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.statsRow}>
        <StatCard label="Photos" value={String(stats.totalPhotos)} colors={colors} accent={accent} />
        <StatCard label="Folders" value={String(stats.totalFolders)} colors={colors} accent={accent} />
      </View>
      <View style={styles.statsRow}>
        <StatCard label="Tags" value={String(stats.totalTags)} colors={colors} accent={accent} />
        <StatCard
          label="Total Size"
          value={formatFileSize(stats.totalSize || 0)}
          colors={colors}
          accent={accent}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Sync Status</Text>
        <Text style={{ color: colors.textSecondary }}>
          Watcher: {syncStatus?.active ? 'Active' : 'Inactive'}
        </Text>
        {syncStatus?.lastReconcile ? (
          <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
            Last reconcile: {new Date(syncStatus.lastReconcile).toLocaleString()}
          </Text>
        ) : null}
      </View>

      {chartData.length > 0 ? (
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>File Types</Text>
          <BarChart
            data={chartData}
            barWidth={28}
            spacing={16}
            roundedTop
            hideRules
            xAxisColor={colors.border}
            yAxisColor={colors.border}
            yAxisTextStyle={{ color: colors.textSecondary }}
            xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
            noOfSections={4}
          />
        </View>
      ) : null}

      {stats.analytics?.topFolders?.length ? (
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Top Folders</Text>
          {stats.analytics.topFolders.slice(0, 5).map((folder) => (
            <View key={folder.folderId} style={styles.folderRow}>
              <Text style={[styles.folderName, { color: colors.text }]} numberOfLines={1}>
                {folder.name}
              </Text>
              <Text style={{ color: colors.textSecondary }}>{folder.count}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  colors,
  accent,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  accent: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 13, marginTop: 4 },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  folderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 12,
  },
  folderName: { flex: 1, fontSize: 14 },
});
