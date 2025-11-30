import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Modal,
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
import { Route, Schedule, Fare, Stop } from '../../types';
import { Ionicons } from '@expo/vector-icons';

type ScheduleFareManagementScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'ScheduleFareManagement'>;

interface Props {
  navigation: ScheduleFareManagementScreenNavigationProp;
  route?: any;
}

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ScheduleFareManagementScreen: React.FC<Props> = ({ navigation, route: navRoute }) => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [fares, setFares] = useState<Fare[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [fareModalVisible, setFareModalVisible] = useState(false);
  const [scheduleFormData, setScheduleFormData] = useState({
    weekdays: [] as string[],
    departureTime: '',
    busId: '',
  });
  const [fareFormData, setFareFormData] = useState({
    fromStopId: '',
    toStopId: '',
    seatClass: '',
    amount: '',
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  useEffect(() => {
    if (selectedRoute) {
      loadScheduleAndFares();
    }
  }, [selectedRoute]);

  const loadRoutes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getRoutes();
      setRoutes(data);
      if (data.length > 0) {
        setSelectedRoute(data[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load routes');
    } finally {
      setLoading(false);
    }
  };

  const loadScheduleAndFares = async () => {
    if (!selectedRoute) return;

    try {
      const [scheduleData, faresData] = await Promise.all([
        adminApi.getSchedule(selectedRoute._id!),
        adminApi.getFares(selectedRoute._id!),
      ]);
      setSchedule(scheduleData);
      setFares(faresData);
    } catch (err: any) {
      // Mock data for now
      setSchedule({
        _id: '1',
        routeId: selectedRoute._id!,
        busId: 'bus1',
        weekdays: ['Monday', 'Tuesday', 'Wednesday'],
        departureTime: '08:00',
      });
      setFares([]);
    }
  };

  const handleToggleWeekday = (day: string) => {
    const weekdays = scheduleFormData.weekdays.includes(day)
      ? scheduleFormData.weekdays.filter((d) => d !== day)
      : [...scheduleFormData.weekdays, day];
    setScheduleFormData({ ...scheduleFormData, weekdays });
  };

  const handleSaveSchedule = async () => {
    if (!selectedRoute || scheduleFormData.weekdays.length === 0 || !scheduleFormData.departureTime) {
      setError('Please select weekdays and departure time');
      return;
    }

    setError('');
    try {
      await adminApi.updateSchedule(selectedRoute._id!, scheduleFormData);
      setScheduleModalVisible(false);
      loadScheduleAndFares();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save schedule');
    }
  };

  const handleSaveFare = async () => {
    if (!selectedRoute || !fareFormData.fromStopId || !fareFormData.toStopId || !fareFormData.amount) {
      setError('All fields are required');
      return;
    }

    setError('');
    try {
      await adminApi.createFare(selectedRoute._id!, {
        ...fareFormData,
        amount: parseFloat(fareFormData.amount),
      });
      setFareModalVisible(false);
      loadScheduleAndFares();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save fare');
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {error && <ErrorMessage message={error} />}

      <Card style={styles.routeSelector}>
        <Text style={styles.label}>Select Route</Text>
        <View style={styles.routeButtons}>
          {routes.map((route) => (
            <TouchableOpacity
              key={route._id}
              style={[
                styles.routeButton,
                selectedRoute?._id === route._id && styles.routeButtonSelected,
              ]}
              onPress={() => setSelectedRoute(route)}
            >
              <Text
                style={[
                  styles.routeButtonText,
                  selectedRoute?._id === route._id && styles.routeButtonTextSelected,
                ]}
              >
                {route.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {selectedRoute && (
        <>
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Weekly Schedule</Text>
              <Button
                title={schedule ? 'Edit Schedule' : 'Add Schedule'}
                onPress={() => {
                  if (schedule) {
                    setScheduleFormData({
                      weekdays: schedule.weekdays,
                      departureTime: schedule.departureTime,
                      busId: schedule.busId,
                    });
                  }
                  setScheduleModalVisible(true);
                }}
              />
            </View>

            {schedule ? (
              <View style={styles.scheduleInfo}>
                <Text style={styles.scheduleText}>
                  <Text style={styles.bold}>Days:</Text> {schedule.weekdays.join(', ')}
                </Text>
                <Text style={styles.scheduleText}>
                  <Text style={styles.bold}>Departure:</Text> {schedule.departureTime}
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>No schedule set</Text>
            )}
          </Card>

          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Fare Table</Text>
              <Button title="Add Fare" onPress={() => setFareModalVisible(true)} />
            </View>

            {fares.length > 0 ? (
              <FlatList
                data={fares}
                keyExtractor={(item) => item._id || ''}
                renderItem={({ item }) => (
                  <View style={styles.fareRow}>
                    <Text style={styles.fareText}>
                      Stop {item.fromStopId} → Stop {item.toStopId}
                    </Text>
                    <Text style={styles.fareAmount}>Rs. {item.amount}</Text>
                  </View>
                )}
              />
            ) : (
              <Text style={styles.emptyText}>No fares set</Text>
            )}
          </Card>
        </>
      )}

      {/* Schedule Modal */}
      <Modal
        visible={scheduleModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setScheduleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Weekly Schedule</Text>

            <Text style={styles.label}>Select Days</Text>
            <View style={styles.weekdaysContainer}>
              {WEEKDAYS.map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.weekdayButton,
                    scheduleFormData.weekdays.includes(day) && styles.weekdayButtonSelected,
                  ]}
                  onPress={() => handleToggleWeekday(day)}
                >
                  <Text
                    style={[
                      styles.weekdayText,
                      scheduleFormData.weekdays.includes(day) && styles.weekdayTextSelected,
                    ]}
                  >
                    {day.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              label="Departure Time"
              value={scheduleFormData.departureTime}
              onChangeText={(text) => setScheduleFormData({ ...scheduleFormData, departureTime: text })}
              placeholder="08:00"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setScheduleModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSaveSchedule}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Fare Modal */}
      <Modal
        visible={fareModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFareModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Fare</Text>

            <TextInput
              label="From Stop ID"
              value={fareFormData.fromStopId}
              onChangeText={(text) => setFareFormData({ ...fareFormData, fromStopId: text })}
              placeholder="Stop ID"
            />

            <TextInput
              label="To Stop ID"
              value={fareFormData.toStopId}
              onChangeText={(text) => setFareFormData({ ...fareFormData, toStopId: text })}
              placeholder="Stop ID"
            />

            <TextInput
              label="Amount (Rs.)"
              value={fareFormData.amount}
              onChangeText={(text) => setFareFormData({ ...fareFormData, amount: text })}
              placeholder="500"
              keyboardType="numeric"
            />

            <TextInput
              label="Seat Class (Optional)"
              value={fareFormData.seatClass}
              onChangeText={(text) => setFareFormData({ ...fareFormData, seatClass: text })}
              placeholder="Economy, Business"
            />

            {error && <ErrorMessage message={error} />}

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setFareModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSaveFare}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  routeSelector: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textMain,
    marginBottom: spacing.sm,
    fontWeight: '500',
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
  section: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textMain,
  },
  scheduleInfo: {
    gap: spacing.sm,
  },
  scheduleText: {
    ...typography.body,
    color: colors.textMain,
  },
  bold: {
    fontWeight: '600',
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  fareText: {
    ...typography.body,
    color: colors.textMain,
  },
  fareAmount: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    padding: spacing.lg,
  },
  weekdaysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  weekdayButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
  },
  weekdayButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  weekdayText: {
    ...typography.bodySmall,
    color: colors.textMain,
  },
  weekdayTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: spacing.lg,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    ...typography.h2,
    color: colors.textMain,
    marginBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
  },
});

