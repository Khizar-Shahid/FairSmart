import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { Loader } from '../../components/common/Loader';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { adminApi } from '../../api/adminApi';
import { colors, spacing, typography } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';
import { Trip, Seat, Route } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

type BookingSeatMonitoringScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'BookingSeatMonitoring'>;

interface Props {
  navigation: BookingSeatMonitoringScreenNavigationProp;
}

export const BookingSeatMonitoringScreen: React.FC<Props> = ({ navigation }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    routeId: '',
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  useEffect(() => {
    if (filters.date) {
      loadTrips();
    }
  }, [filters]);

  useEffect(() => {
    if (selectedTrip) {
      loadSeatMap();
    }
  }, [selectedTrip]);

  const loadRoutes = async () => {
    try {
      const data = await adminApi.getRoutes();
      setRoutes(data);
      if (data.length > 0) {
        setFilters({ ...filters, routeId: data[0]._id || '' });
      }
    } catch (err: any) {
      // Mock data
      setRoutes([
        { _id: '1', name: 'Lahore to Islamabad', providerId: 'provider1', isActive: true },
      ]);
    }
  };

  const loadTrips = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getTrips(filters);
      setTrips(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load trips');
      // Mock data
      setTrips([
        {
          _id: '1',
          routeId: '1',
          busId: 'bus1',
          scheduleId: 'schedule1',
          date: filters.date,
          status: 'scheduled',
          departureTime: '08:00',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadSeatMap = async () => {
    if (!selectedTrip) return;

    try {
      const data = await adminApi.getSeatMap(selectedTrip._id!);
      setSeats(data);
    } catch (err: any) {
      // Mock seat map (2x2 layout, 40 seats)
      const mockSeats: Seat[] = [];
      for (let i = 1; i <= 40; i++) {
        mockSeats.push({
          _id: `seat-${i}`,
          tripId: selectedTrip._id!,
          seatNo: i.toString(),
          status: i % 3 === 0 ? 'booked' : i % 3 === 1 ? 'held' : 'available',
        });
      }
      setSeats(mockSeats);
    }
  };

  const handleSeatPress = (seat: Seat) => {
    if (seat.status === 'booked') {
      Alert.alert('Seat Booked', `Seat ${seat.seatNo} is already booked.`);
      return;
    }

    Alert.alert(
      'Seat Action',
      `Seat ${seat.seatNo} is currently ${seat.status}. What would you like to do?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: seat.status === 'available' ? 'Mark as Booked' : 'Mark as Available',
          onPress: async () => {
            try {
              const newStatus = seat.status === 'available' ? 'booked' : 'available';
              await adminApi.updateSeat(seat.tripId, seat._id!, { status: newStatus });
              loadSeatMap();
            } catch (err: any) {
              setError(err.response?.data?.message || 'Failed to update seat');
            }
          },
        },
      ]
    );
  };

  const getSeatColor = (status: string) => {
    switch (status) {
      case 'available':
        return colors.success;
      case 'held':
        return colors.warning;
      case 'booked':
        return colors.error;
      default:
        return colors.border;
    }
  };

  const getAvailableSeats = () => seats.filter((s) => s.status === 'available').length;
  const getReservedSeats = () => seats.filter((s) => s.status === 'held' || s.status === 'booked').length;

  if (loading && !selectedTrip) {
    return <Loader />;
  }

  return (
    <View style={styles.container}>
      {!selectedTrip ? (
        <ScrollView style={styles.tripsList} contentContainerStyle={styles.tripsContent}>
          {error && <ErrorMessage message={error} />}

          <Card style={styles.filtersCard}>
            <TextInput
              label="Date"
              value={filters.date}
              onChangeText={(text) => setFilters({ ...filters, date: text })}
              placeholder="YYYY-MM-DD"
            />

            <View style={styles.routeSelector}>
              <Text style={styles.label}>Route</Text>
              <View style={styles.routeButtons}>
                {routes.map((route) => (
                  <TouchableOpacity
                    key={route._id}
                    style={[
                      styles.routeButton,
                      filters.routeId === route._id && styles.routeButtonSelected,
                    ]}
                    onPress={() => setFilters({ ...filters, routeId: route._id || '' })}
                  >
                    <Text
                      style={[
                        styles.routeButtonText,
                        filters.routeId === route._id && styles.routeButtonTextSelected,
                      ]}
                    >
                      {route.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Card>

          <FlatList
            data={trips}
            keyExtractor={(item) => item._id || ''}
            renderItem={({ item }) => {
              const reserved = 26; // Mock
              const total = 40; // Mock
              return (
                <Card
                  style={styles.tripCard}
                  onPress={() => setSelectedTrip(item)}
                >
                  <View style={styles.tripHeader}>
                    <View>
                      <Text style={styles.tripTime}>{item.departureTime || '08:00'}</Text>
                      <Text style={styles.tripInfo}>Bus: {item.bus?.registrationNo || 'ABC-123'}</Text>
                    </View>
                    <View style={styles.tripStats}>
                      <Text style={styles.tripSeats}>
                        {reserved} / {total} seats
                      </Text>
                      <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
                    </View>
                  </View>
                </Card>
              );
            }}
            contentContainerStyle={styles.listContent}
          />
        </ScrollView>
      ) : (
        <View style={styles.seatMapView}>
          <View style={styles.seatMapHeader}>
            <TouchableOpacity onPress={() => setSelectedTrip(null)}>
              <Ionicons name="arrow-back" size={24} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.seatMapTitle}>Seat Map</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.seatMapStats}>
            <View style={styles.statItem}>
              <View style={[styles.colorIndicator, { backgroundColor: colors.success }]} />
              <Text style={styles.statText}>Available: {getAvailableSeats()}</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.colorIndicator, { backgroundColor: colors.warning }]} />
              <Text style={styles.statText}>Held: {seats.filter((s) => s.status === 'held').length}</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.colorIndicator, { backgroundColor: colors.error }]} />
              <Text style={styles.statText}>Booked: {seats.filter((s) => s.status === 'booked').length}</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.seatMapGrid}>
            {seats.map((seat) => (
              <TouchableOpacity
                key={seat._id}
                style={[
                  styles.seat,
                  { backgroundColor: getSeatColor(seat.status) },
                ]}
                onPress={() => handleSeatPress(seat)}
              >
                <Text style={styles.seatNumber}>{seat.seatNo}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  tripsList: {
    flex: 1,
  },
  tripsContent: {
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
  routeSelector: {
    marginTop: spacing.md,
  },
  routeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  routeButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
  },
  routeButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  routeButtonText: {
    ...typography.bodySmall,
    color: colors.textMain,
  },
  routeButtonTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: spacing.md,
  },
  tripCard: {
    marginBottom: spacing.md,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripTime: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.xs,
  },
  tripInfo: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  tripStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tripSeats: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  seatMapView: {
    flex: 1,
  },
  seatMapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.cardBg,
  },
  seatMapTitle: {
    ...typography.h2,
    color: colors.textMain,
  },
  seatMapStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: spacing.md,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statText: {
    ...typography.bodySmall,
    color: colors.textMain,
  },
  seatMapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  seat: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: spacing.xs,
  },
  seatNumber: {
    ...typography.bodySmall,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

