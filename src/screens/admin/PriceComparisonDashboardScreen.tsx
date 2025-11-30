import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { Loader } from '../../components/common/Loader';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { colors, spacing, typography } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import { PriceComparison, Route, Stop } from '../../types';
import { format } from 'date-fns';

type PriceComparisonDashboardScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'PriceComparisonDashboard'>;

interface Props {
  navigation: PriceComparisonDashboardScreenNavigationProp;
}

export const PriceComparisonDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [comparisons, setComparisons] = useState<PriceComparison[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    fromStopId: '',
    toStopId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      const data = await adminApi.getRoutes();
      setRoutes(data);
      if (data.length > 0 && data[0].stops) {
        setStops(data[0].stops);
        if (data[0].stops.length >= 2) {
          setFilters({
            ...filters,
            fromStopId: data[0].stops[0]._id || '',
            toStopId: data[0].stops[data[0].stops.length - 1]._id || '',
          });
        }
      }
    } catch (err: any) {
      // Mock data
      setRoutes([
        {
          _id: '1',
          name: 'Lahore to Islamabad',
          providerId: 'provider1',
          isActive: true,
          stops: [
            { _id: 'stop1', routeId: '1', name: 'Lahore', latitude: 31.5204, longitude: 74.3587, sequenceOrder: 1 },
            { _id: 'stop2', routeId: '1', name: 'Islamabad', latitude: 33.6844, longitude: 73.0479, sequenceOrder: 2 },
          ],
        },
      ]);
    }
  };

  const handleCompare = async () => {
    if (!filters.fromStopId || !filters.toStopId || !filters.date) {
      setError('Please select source, destination, and date');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getPriceComparison(filters);
      setComparisons(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load comparison');
      // Mock data
      setComparisons([
        { operator: 'FareSmart', departureTime: '08:00', fare: 500, rating: 4.5, availableSeats: 15 },
        { operator: 'Express Bus', departureTime: '09:00', fare: 550, rating: 4.2, availableSeats: 8 },
        { operator: 'Luxury Lines', departureTime: '10:00', fare: 600, rating: 4.8, availableSeats: 20 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: comparisons.map((c) => c.operator.substring(0, 8)),
    datasets: [
      {
        data: comparisons.map((c) => c.fare),
      },
    ],
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {error && <ErrorMessage message={error} />}

      <Card style={styles.filtersCard}>
        <Text style={styles.label}>Source Stop</Text>
        <View style={styles.stopsContainer}>
          {stops.map((stop) => (
            <Button
              key={stop._id}
              title={stop.name}
              onPress={() => setFilters({ ...filters, fromStopId: stop._id || '' })}
              variant={filters.fromStopId === stop._id ? 'primary' : 'outline'}
              style={styles.stopButton}
            />
          ))}
        </View>

        <Text style={[styles.label, { marginTop: spacing.md }]}>Destination Stop</Text>
        <View style={styles.stopsContainer}>
          {stops.map((stop) => (
            <Button
              key={stop._id}
              title={stop.name}
              onPress={() => setFilters({ ...filters, toStopId: stop._id || '' })}
              variant={filters.toStopId === stop._id ? 'primary' : 'outline'}
              style={styles.stopButton}
            />
          ))}
        </View>

        <TextInput
          label="Date"
          value={filters.date}
          onChangeText={(text) => setFilters({ ...filters, date: text })}
          placeholder="YYYY-MM-DD"
          style={styles.dateInput}
        />

        <Button title="Compare Prices" onPress={handleCompare} loading={loading} />
      </Card>

      {comparisons.length > 0 && (
        <>
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>Fare Comparison</Text>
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

          <Card style={styles.tableCard}>
            <Text style={styles.tableTitle}>Detailed Comparison</Text>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>Operator</Text>
              <Text style={styles.tableHeaderText}>Time</Text>
              <Text style={styles.tableHeaderText}>Fare</Text>
              <Text style={styles.tableHeaderText}>Rating</Text>
              <Text style={styles.tableHeaderText}>Seats</Text>
            </View>
            <FlatList
              data={comparisons}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={styles.tableRow}>
                  <Text style={styles.tableCell}>{item.operator}</Text>
                  <Text style={styles.tableCell}>{item.departureTime}</Text>
                  <Text style={styles.tableCell}>Rs. {item.fare}</Text>
                  <Text style={styles.tableCell}>{item.rating} ⭐</Text>
                  <Text style={styles.tableCell}>{item.availableSeats}</Text>
                </View>
              )}
            />
          </Card>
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
  label: {
    ...typography.bodySmall,
    color: colors.textMain,
    marginBottom: spacing.sm,
    fontWeight: '500',
  },
  stopsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  stopButton: {
    flex: 1,
    minWidth: '30%',
  },
  dateInput: {
    marginBottom: spacing.md,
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
  tableCard: {
    marginBottom: spacing.md,
  },
  tableTitle: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.md,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    marginBottom: spacing.sm,
  },
  tableHeaderText: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.textMain,
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableCell: {
    ...typography.bodySmall,
    color: colors.textMain,
    flex: 1,
  },
});

