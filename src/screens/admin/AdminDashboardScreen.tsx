import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { StackNavigationProp } from '@react-navigation/stack';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { logout } from '../../store/authSlice';
import { colors, spacing, typography } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import { RootState } from '../../store';
import { format } from 'date-fns';
import { sanitizeChartData } from '../../utils/chartHelpers';

type AdminDashboardScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'AdminDashboard'>;

interface Props {
  navigation: AdminDashboardScreenNavigationProp;
}

export const AdminDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { admin } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({
    totalTripsToday: 0,
    totalBookingsToday: 0,
    occupancyRate: 0,
    revenueToday: 0,
    bookingsLast7Days: [] as Array<{ date: string; count: number }>,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getDashboardSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      // Use mock data for now
      setSummary({
        totalTripsToday: 12,
        totalBookingsToday: 45,
        occupancyRate: 68,
        revenueToday: 12500,
        bookingsLast7Days: [
          { date: '2024-01-01', count: 35 },
          { date: '2024-01-02', count: 42 },
          { date: '2024-01-03', count: 38 },
          { date: '2024-01-04', count: 45 },
          { date: '2024-01-05', count: 50 },
          { date: '2024-01-06', count: 48 },
          { date: '2024-01-07', count: 45 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  if (loading) {
    return <Loader />;
  }

  // Ensure chart data is valid (no NaN, Infinity, or negative values)
  const chartLabels = summary.bookingsLast7Days.length > 0
    ? summary.bookingsLast7Days.map((d) => format(new Date(d.date), 'MMM dd'))
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  const chartValues = summary.bookingsLast7Days.length > 0
    ? sanitizeChartData(summary.bookingsLast7Days.map((d) => Number(d.count) || 0))
    : [0, 0, 0, 0, 0, 0, 0];
  
  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        data: chartValues,
        color: (opacity = 1) => `rgba(59, 124, 255, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {error && <ErrorMessage message={error} />}

      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hi, {admin?.companyName || 'Admin'}</Text>
          <Text style={styles.dateText}>{format(new Date(), 'EEEE, MMMM dd, yyyy')}</Text>
        </View>
        <Button title="Logout" onPress={handleLogout} variant="outline" />
      </View>

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Total Trips Today</Text>
          <Text style={styles.statValue}>{summary.totalTripsToday}</Text>
        </Card>

        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Total Bookings Today</Text>
          <Text style={styles.statValue}>{summary.totalBookingsToday}</Text>
        </Card>

        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Occupancy Rate</Text>
          <Text style={styles.statValue}>{summary.occupancyRate}%</Text>
        </Card>

        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Revenue Today</Text>
          <Text style={styles.statValue}>Rs. {summary.revenueToday.toLocaleString()}</Text>
        </Card>
      </View>

      {summary.bookingsLast7Days.length > 0 && (
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Bookings Last 7 Days</Text>
          <LineChart
            data={chartData}
            width={Math.max(Dimensions.get('window').width - spacing.xl * 2, 300)}
            height={220}
            chartConfig={{
              backgroundColor: colors.cardBg,
              backgroundGradientFrom: colors.cardBg,
              backgroundGradientTo: colors.cardBg,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(59, 124, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
              style: {
                borderRadius: 16,
              },
            }}
            bezier
            style={styles.chart}
            fromZero
          />
        </Card>
      )}

      <View style={styles.quickLinks}>
        <Text style={styles.quickLinksTitle}>Quick Links</Text>
        <View style={styles.linksGrid}>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('DriverManagement')}
          >
            <Text style={styles.linkText}>Drivers</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('BusManagement')}
          >
            <Text style={styles.linkText}>Buses</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('RouteStopManagement')}
          >
            <Text style={styles.linkText}>Routes & Stops</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('ScheduleFareManagement')}
          >
            <Text style={styles.linkText}>Schedule & Fares</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('BookingSeatMonitoring')}
          >
            <Text style={styles.linkText}>Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('PriceComparisonDashboard')}
          >
            <Text style={styles.linkText}>Price Comparison</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => navigation.navigate('ReportsAnalytics')}
          >
            <Text style={styles.linkText}>Reports</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  welcomeText: {
    ...typography.h2,
    color: colors.textMain,
  },
  dateText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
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
    marginBottom: spacing.lg,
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
  quickLinks: {
    marginBottom: spacing.lg,
  },
  quickLinksTitle: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.md,
  },
  linksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  linkCard: {
    width: '48%',
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  linkText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
});

