import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { Loader } from '../../components/common/Loader';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { colors, spacing, typography } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import { RevenueReport, UtilizationReport, RatingsReport, Route } from '../../types';
import { format, subDays } from 'date-fns';

type ReportsAnalyticsScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'ReportsAnalytics'>;

interface Props {
  navigation: ReportsAnalyticsScreenNavigationProp;
}

type ReportTab = 'revenue' | 'utilization' | 'ratings';

export const ReportsAnalyticsScreen: React.FC<Props> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('revenue');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [filters, setFilters] = useState({
    from: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd'),
    routeId: '',
  });
  const [revenueReport, setRevenueReport] = useState<RevenueReport | null>(null);
  const [utilizationReport, setUtilizationReport] = useState<UtilizationReport | null>(null);
  const [ratingsReport, setRatingsReport] = useState<RatingsReport | null>(null);

  useEffect(() => {
    loadRoutes();
  }, []);

  useEffect(() => {
    loadReport();
  }, [activeTab, filters]);

  const loadRoutes = async () => {
    try {
      const data = await adminApi.getRoutes();
      setRoutes(data);
    } catch (err: any) {
      // Mock data
      setRoutes([
        { _id: '1', name: 'Lahore to Islamabad', providerId: 'provider1', isActive: true },
      ]);
    }
  };

  const loadReport = async () => {
    setLoading(true);
    setError('');
    try {
      switch (activeTab) {
        case 'revenue':
          const revenue = await adminApi.getRevenueReport(filters);
          setRevenueReport(revenue);
          break;
        case 'utilization':
          const utilization = await adminApi.getUtilizationReport(filters);
          setUtilizationReport(utilization);
          break;
        case 'ratings':
          const ratings = await adminApi.getRatingsReport(filters);
          setRatingsReport(ratings);
          break;
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load report');
      // Mock data
      if (activeTab === 'revenue') {
        setRevenueReport({
          totalRevenue: 250000,
          averageRevenuePerTrip: 5000,
          revenueOverTime: [
            { date: '2024-01-01', revenue: 12000 },
            { date: '2024-01-02', revenue: 15000 },
            { date: '2024-01-03', revenue: 18000 },
          ],
        });
      } else if (activeTab === 'utilization') {
        setUtilizationReport({
          avgOccupancy: 68,
          tripsRun: 150,
          cancelledTrips: 5,
          utilizationPerDay: [
            { date: '2024-01-01', utilization: 65 },
            { date: '2024-01-02', utilization: 70 },
            { date: '2024-01-03', utilization: 68 },
          ],
        });
      } else {
        setRatingsReport({
          averageDriverRating: 4.5,
          topDrivers: [
            { driverId: '1', driverName: 'Ahmed Khan', averageRating: 4.8 },
            { driverId: '2', driverName: 'Ali Hassan', averageRating: 4.6 },
          ],
          topRoutes: [
            { routeId: '1', routeName: 'Lahore to Islamabad', averageRating: 4.7 },
          ],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: 'csv' | 'pdf') => {
    try {
      await adminApi.exportReport(type, activeTab, filters);
      // In a real app, this would trigger a download
      alert(`Export ${type.toUpperCase()} initiated`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to export report');
    }
  };

  const renderRevenueReport = () => {
    if (!revenueReport) return null;

    const chartData = {
      labels: revenueReport.revenueOverTime.map((d) => format(new Date(d.date), 'MMM dd')),
      datasets: [
        {
          data: revenueReport.revenueOverTime.map((d) => d.revenue),
          color: (opacity = 1) => `rgba(59, 124, 255, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };

    return (
      <View>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Total Revenue</Text>
            <Text style={styles.statValue}>Rs. {revenueReport.totalRevenue.toLocaleString()}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Avg per Trip</Text>
            <Text style={styles.statValue}>Rs. {revenueReport.averageRevenuePerTrip.toLocaleString()}</Text>
          </Card>
        </View>

        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Revenue Over Time</Text>
          <LineChart
            data={chartData}
            width={Dimensions.get('window').width - spacing.xl * 2}
            height={220}
            chartConfig={{
              backgroundColor: colors.cardBg,
              backgroundGradientFrom: colors.cardBg,
              backgroundGradientTo: colors.cardBg,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(59, 124, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
            }}
            style={styles.chart}
          />
        </Card>
      </View>
    );
  };

  const renderUtilizationReport = () => {
    if (!utilizationReport) return null;

    const chartData = {
      labels: utilizationReport.utilizationPerDay.map((d) => format(new Date(d.date), 'MMM dd')),
      datasets: [
        {
          data: utilizationReport.utilizationPerDay.map((d) => d.utilization),
        },
      ],
    };

    return (
      <View>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Avg Occupancy</Text>
            <Text style={styles.statValue}>{utilizationReport.avgOccupancy}%</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Trips Run</Text>
            <Text style={styles.statValue}>{utilizationReport.tripsRun}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Cancelled</Text>
            <Text style={styles.statValue}>{utilizationReport.cancelledTrips}</Text>
          </Card>
        </View>

        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Utilization % Per Day</Text>
          <BarChart
            data={chartData}
            width={Dimensions.get('window').width - spacing.xl * 2}
            height={220}
            chartConfig={{
              backgroundColor: colors.cardBg,
              backgroundGradientFrom: colors.cardBg,
              backgroundGradientTo: colors.cardBg,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(59, 124, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
            }}
            style={styles.chart}
          />
        </Card>
      </View>
    );
  };

  const renderRatingsReport = () => {
    if (!ratingsReport) return null;

    return (
      <View>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Average Driver Rating</Text>
          <Text style={styles.statValue}>{ratingsReport.averageDriverRating} ⭐</Text>
        </Card>

        <Card style={styles.listCard}>
          <Text style={styles.listTitle}>Top 5 Drivers</Text>
          {ratingsReport.topDrivers.map((driver, index) => (
            <View key={driver.driverId} style={styles.listItem}>
              <Text style={styles.listNumber}>{index + 1}</Text>
              <View style={styles.listContent}>
                <Text style={styles.listName}>{driver.driverName}</Text>
                <Text style={styles.listRating}>{driver.averageRating} ⭐</Text>
              </View>
            </View>
          ))}
        </Card>

        <Card style={styles.listCard}>
          <Text style={styles.listTitle}>Top 5 Routes</Text>
          {ratingsReport.topRoutes.map((route, index) => (
            <View key={route.routeId} style={styles.listItem}>
              <Text style={styles.listNumber}>{index + 1}</Text>
              <View style={styles.listContent}>
                <Text style={styles.listName}>{route.routeName}</Text>
                <Text style={styles.listRating}>{route.averageRating} ⭐</Text>
              </View>
            </View>
          ))}
        </Card>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {error && <ErrorMessage message={error} />}

      <Card style={styles.filtersCard}>
        <TextInput
          label="From Date"
          value={filters.from}
          onChangeText={(text) => setFilters({ ...filters, from: text })}
          placeholder="YYYY-MM-DD"
        />
        <TextInput
          label="To Date"
          value={filters.to}
          onChangeText={(text) => setFilters({ ...filters, to: text })}
          placeholder="YYYY-MM-DD"
        />
      </Card>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'revenue' && styles.tabActive]}
          onPress={() => setActiveTab('revenue')}
        >
          <Text style={[styles.tabText, activeTab === 'revenue' && styles.tabTextActive]}>
            Revenue
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'utilization' && styles.tabActive]}
          onPress={() => setActiveTab('utilization')}
        >
          <Text style={[styles.tabText, activeTab === 'utilization' && styles.tabTextActive]}>
            Utilization
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'ratings' && styles.tabActive]}
          onPress={() => setActiveTab('ratings')}
        >
          <Text style={[styles.tabText, activeTab === 'ratings' && styles.tabTextActive]}>
            Ratings
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loader />
      ) : (
        <>
          {activeTab === 'revenue' && renderRevenueReport()}
          {activeTab === 'utilization' && renderUtilizationReport()}
          {activeTab === 'ratings' && renderRatingsReport()}

          <View style={styles.exportButtons}>
            <Button
              title="Export CSV"
              onPress={() => handleExport('csv')}
              variant="outline"
              style={styles.exportButton}
            />
            <Button
              title="Export PDF"
              onPress={() => handleExport('pdf')}
              variant="outline"
              style={styles.exportButton}
            />
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.md,
  },
  filtersCard: {
    marginBottom: spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderRadius: 8,
    padding: spacing.xs,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
  },
  statLabel: {
    ...typography.bodySmall,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  statValue: {
    ...typography.h2,
    color: colors.primary,
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  chartTitle: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.md,
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: 16,
  },
  listCard: {
    marginBottom: spacing.md,
  },
  listTitle: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listNumber: {
    ...typography.h3,
    color: colors.primary,
    width: 32,
    textAlign: 'center',
    marginRight: spacing.md,
  },
  listContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listName: {
    ...typography.body,
    color: colors.textMain,
  },
  listRating: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  exportButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  exportButton: {
    flex: 1,
  },
});

