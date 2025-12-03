import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { StackNavigationProp } from '@react-navigation/stack';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../../components/common/Card';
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
    // Navigate to login screen and reset navigation stack
    navigation.reset({
      index: 0,
      routes: [{ name: 'AdminLogin' }],
    });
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
        color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {error && <ErrorMessage message={error} />}

        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Hi, {admin?.companyName || 'Admin'}</Text>
            <Text style={styles.dateText}>{format(new Date(), 'EEEE, MMMM dd, yyyy')}</Text>
          </View>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.logoutButtonGradient}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.textMain} />
              <Text style={styles.logoutButtonText}> Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="car-outline" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Total Trips Today</Text>
            <Text style={styles.statValue}>{summary.totalTripsToday}</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="ticket-outline" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Total Bookings Today</Text>
            <Text style={styles.statValue}>{summary.totalBookingsToday}</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="people-outline" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>Occupancy Rate</Text>
            <Text style={styles.statValue}>{summary.occupancyRate}%</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="cash-outline" size={24} color={colors.primary} />
            </View>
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
                color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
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
              activeOpacity={0.7}
            >
              <Ionicons name="person-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Drivers</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('BusManagement')}
              activeOpacity={0.7}
            >
              <Ionicons name="bus-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Buses</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('RouteStopManagement')}
              activeOpacity={0.7}
            >
              <Ionicons name="map-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Routes & Stops</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('ScheduleFareManagement')}
              activeOpacity={0.7}
            >
              <Ionicons name="time-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Schedule & Fares</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('BookingSeatMonitoring')}
              activeOpacity={0.7}
            >
              <Ionicons name="calendar-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Bookings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('PriceComparisonDashboard')}
              activeOpacity={0.7}
            >
              <Ionicons name="stats-chart-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Price Comparison</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkCard}
              onPress={() => navigation.navigate('ReportsAnalytics')}
              activeOpacity={0.7}
            >
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
              <Text style={styles.linkText}>Reports</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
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
    marginTop: spacing.sm,
  },
  welcomeText: {
    ...typography.h2,
    fontSize: 24,
    color: colors.textDark,
    fontWeight: '700',
  },
  dateText: {
    ...typography.bodySmall,
    color: colors.textDarkMuted,
    marginTop: spacing.xs,
  },
  logoutButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  logoutButtonText: {
    ...typography.bodySmall,
    color: colors.textMain,
    fontWeight: '600',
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
  statIconContainer: {
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.bodySmall,
    color: colors.textDarkMuted,
    marginBottom: spacing.xs,
    fontSize: 12,
  },
  statValue: {
    ...typography.h2,
    fontSize: 28,
    color: colors.primary,
    fontWeight: '700',
  },
  chartCard: {
    marginBottom: spacing.lg,
  },
  chartTitle: {
    ...typography.h3,
    color: colors.textDark,
    marginBottom: spacing.md,
    fontWeight: '600',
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
    color: colors.textDark,
    marginBottom: spacing.md,
    fontWeight: '600',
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
    justifyContent: 'center',
    minHeight: 100,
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
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
