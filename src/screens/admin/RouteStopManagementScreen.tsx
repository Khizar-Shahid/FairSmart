import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Modal,
  Switch,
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
import { Route, Stop } from '../../types';
import { Ionicons } from '@expo/vector-icons';

type RouteStopManagementScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'RouteStopManagement'>;

interface Props {
  navigation: RouteStopManagementScreenNavigationProp;
}

export const RouteStopManagementScreen: React.FC<Props> = ({ navigation }) => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [routeModalVisible, setRouteModalVisible] = useState(false);
  const [stopModalVisible, setStopModalVisible] = useState(false);
  const [routeFormData, setRouteFormData] = useState({ name: '', isActive: true });
  const [stopFormData, setStopFormData] = useState({
    name: '',
    latitude: '',
    longitude: '',
  });

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getRoutes();
      setRoutes(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load routes');
      // Mock data
      setRoutes([
        {
          _id: '1',
          name: 'Lahore to Islamabad',
          providerId: 'provider1',
          isActive: true,
          stops: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoute = () => {
    setRouteFormData({ name: '', isActive: true });
    setRouteModalVisible(true);
  };

  const handleSaveRoute = async () => {
    if (!routeFormData.name) {
      setError('Route name is required');
      return;
    }

    setError('');
    try {
      await adminApi.createRoute({
        ...routeFormData,
        providerId: 'current-provider-id',
      });
      setRouteModalVisible(false);
      loadRoutes();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save route');
    }
  };

  const handleAddStop = () => {
    if (!selectedRoute) {
      setError('Please select a route first');
      return;
    }
    setStopFormData({ name: '', latitude: '', longitude: '' });
    setStopModalVisible(true);
  };

  const handleSaveStop = async () => {
    if (!selectedRoute || !stopFormData.name || !stopFormData.latitude || !stopFormData.longitude) {
      setError('All fields are required');
      return;
    }

    setError('');
    try {
      const stops = selectedRoute.stops || [];
      await adminApi.addStop(selectedRoute._id!, {
        ...stopFormData,
        latitude: parseFloat(stopFormData.latitude),
        longitude: parseFloat(stopFormData.longitude),
        sequenceOrder: stops.length + 1,
      });
      setStopModalVisible(false);
      loadRoutes();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save stop');
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <View style={styles.container}>
      {error && <ErrorMessage message={error} />}

      {!selectedRoute ? (
        <View style={styles.routesList}>
          <View style={styles.header}>
            <Text style={styles.title}>Routes</Text>
            <Button title="Add Route" onPress={handleAddRoute} />
          </View>

          <FlatList
            data={routes}
            keyExtractor={(item) => item._id || ''}
            renderItem={({ item }) => (
              <Card
                style={styles.routeCard}
                onPress={() => setSelectedRoute(item)}
              >
                <View style={styles.routeHeader}>
                  <View>
                    <Text style={styles.routeName}>{item.name}</Text>
                    <Text style={styles.routeInfo}>
                      {item.stops?.length || 0} stops •{' '}
                      {item.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
                </View>
              </Card>
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      ) : (
        <ScrollView style={styles.routeDetail}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => setSelectedRoute(null)}>
              <Ionicons name="arrow-back" size={24} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.detailTitle}>{selectedRoute.name}</Text>
            <View style={{ width: 24 }} />
          </View>

          <Card style={styles.stopsCard}>
            <View style={styles.stopsHeader}>
              <Text style={styles.stopsTitle}>Stops</Text>
              <Button title="Add Stop" onPress={handleAddStop} />
            </View>

            {selectedRoute.stops && selectedRoute.stops.length > 0 ? (
              <FlatList
                data={selectedRoute.stops.sort((a, b) => a.sequenceOrder - b.sequenceOrder)}
                keyExtractor={(item) => item._id || ''}
                renderItem={({ item }) => (
                  <View style={styles.stopItem}>
                    <View style={styles.stopNumber}>
                      <Text style={styles.stopNumberText}>{item.sequenceOrder}</Text>
                    </View>
                    <View style={styles.stopInfo}>
                      <Text style={styles.stopName}>{item.name}</Text>
                      <Text style={styles.stopCoords}>
                        {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                      </Text>
                    </View>
                  </View>
                )}
              />
            ) : (
              <Text style={styles.emptyText}>No stops added yet</Text>
            )}
          </Card>
        </ScrollView>
      )}

      {/* Route Modal */}
      <Modal
        visible={routeModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setRouteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Route</Text>

            <TextInput
              label="Route Name"
              value={routeFormData.name}
              onChangeText={(text) => setRouteFormData({ ...routeFormData, name: text })}
              placeholder="Lahore to Islamabad"
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Active</Text>
              <Switch
                value={routeFormData.isActive}
                onValueChange={(value) => setRouteFormData({ ...routeFormData, isActive: value })}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setRouteModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSaveRoute}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Stop Modal */}
      <Modal
        visible={stopModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setStopModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Stop</Text>

            <TextInput
              label="Stop Name"
              value={stopFormData.name}
              onChangeText={(text) => setStopFormData({ ...stopFormData, name: text })}
              placeholder="Lahore Bus Station"
            />

            <TextInput
              label="Latitude"
              value={stopFormData.latitude}
              onChangeText={(text) => setStopFormData({ ...stopFormData, latitude: text })}
              placeholder="31.5204"
              keyboardType="numeric"
            />

            <TextInput
              label="Longitude"
              value={stopFormData.longitude}
              onChangeText={(text) => setStopFormData({ ...stopFormData, longitude: text })}
              placeholder="74.3587"
              keyboardType="numeric"
            />

            {error && <ErrorMessage message={error} />}

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setStopModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSaveStop}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  routesList: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.cardBg,
  },
  title: {
    ...typography.h2,
    color: colors.textMain,
  },
  listContent: {
    padding: spacing.md,
  },
  routeCard: {
    marginBottom: spacing.md,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeName: {
    ...typography.h3,
    color: colors.textMain,
    marginBottom: spacing.xs,
  },
  routeInfo: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  routeDetail: {
    flex: 1,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.cardBg,
  },
  detailTitle: {
    ...typography.h2,
    color: colors.textMain,
  },
  stopsCard: {
    margin: spacing.md,
  },
  stopsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  stopsTitle: {
    ...typography.h3,
    color: colors.textMain,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stopNumberText: {
    ...typography.bodySmall,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  stopInfo: {
    flex: 1,
  },
  stopName: {
    ...typography.body,
    color: colors.textMain,
    marginBottom: spacing.xs,
  },
  stopCoords: {
    ...typography.caption,
    color: colors.textMuted,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    padding: spacing.lg,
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
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  switchLabel: {
    ...typography.body,
    color: colors.textMain,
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

