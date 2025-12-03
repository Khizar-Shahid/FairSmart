import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  Picker,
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
import { Bus } from '../../types';
import { Ionicons } from '@expo/vector-icons';

type BusManagementScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'BusManagement'>;

interface Props {
  navigation: BusManagementScreenNavigationProp;
}

export const BusManagementScreen: React.FC<Props> = ({ navigation }) => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [formData, setFormData] = useState({
    registrationNo: '',
    model: '',
    capacity: '',
    seatMapType: '2x2' as '2x2' | '2x1' | '3x2',
  });

  useEffect(() => {
    loadBuses();
  }, []);

  const loadBuses = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getBuses();
      setBuses(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load buses');
      // Mock data
      setBuses([
        {
          _id: '1',
          registrationNo: 'ABC-123',
          model: 'Hino',
          capacity: 40,
          seatMapType: '2x2',
          status: 'active',
          providerId: 'provider1',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBus = () => {
    setEditingBus(null);
    setFormData({ registrationNo: '', model: '', capacity: '', seatMapType: '2x2' });
    setModalVisible(true);
  };

  const handleEditBus = (bus: Bus) => {
    setEditingBus(bus);
    setFormData({
      registrationNo: bus.registrationNo,
      model: bus.model,
      capacity: bus.capacity.toString(),
      seatMapType: bus.seatMapType,
    });
    setModalVisible(true);
  };

  const handleSaveBus = async () => {
    if (!formData.registrationNo || !formData.model || !formData.capacity) {
      setError('All fields are required');
      return;
    }

    setError('');
    try {
      if (editingBus) {
        await adminApi.updateBus(editingBus._id!, {
          ...formData,
          capacity: parseInt(formData.capacity),
        });
      } else {
        await adminApi.createBus({
          ...formData,
          capacity: parseInt(formData.capacity),
          status: 'active',
          providerId: 'current-provider-id',
        });
      }
      setModalVisible(false);
      loadBuses();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save bus');
    }
  };

  const handleToggleStatus = async (bus: Bus) => {
    const newStatus = bus.status === 'active' ? 'inactive' : 'active';
    Alert.alert(
      'Change Status',
      `Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} this bus?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await adminApi.updateBusStatus(bus._id!, newStatus);
              loadBuses();
            } catch (err: any) {
              setError(err.response?.data?.message || 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const filteredBuses = buses.filter(
    (bus) =>
      bus.registrationNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bus.model.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <Loader />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by registration or model"
        />
      </View>

      {error && <ErrorMessage message={error} />}

      <FlatList
        data={filteredBuses}
        keyExtractor={(item) => item._id || ''}
        renderItem={({ item }) => (
          <Card style={styles.busCard}>
            <View style={styles.busHeader}>
              <View>
                <Text style={styles.busReg}>{item.registrationNo}</Text>
                <Text style={styles.busInfo}>Model: {item.model}</Text>
                <Text style={styles.busInfo}>Capacity: {item.capacity} seats</Text>
                <Text style={styles.busInfo}>Seat Map: {item.seatMapType}</Text>
              </View>
              <View style={styles.busActions}>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'active' ? styles.statusActive : styles.statusInactive,
                  ]}
                >
                  <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                </View>
                <TouchableOpacity onPress={() => handleEditBus(item)} style={styles.iconButton}>
                  <Ionicons name="pencil" size={20} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleToggleStatus(item)} style={styles.iconButton}>
                  <Ionicons
                    name={item.status === 'active' ? 'pause-circle' : 'play-circle'}
                    size={20}
                    color={item.status === 'active' ? colors.warning : colors.success}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity style={styles.fab} onPress={handleAddBus}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingBus ? 'Edit Bus' : 'Add Bus'}
            </Text>

            <TextInput
              label="Registration Number"
              value={formData.registrationNo}
              onChangeText={(text) => setFormData({ ...formData, registrationNo: text })}
              placeholder="ABC-123"
            />

            <TextInput
              label="Model"
              value={formData.model}
              onChangeText={(text) => setFormData({ ...formData, model: text })}
              placeholder="Hino, Volvo, etc."
            />

            <TextInput
              label="Capacity"
              value={formData.capacity}
              onChangeText={(text) => setFormData({ ...formData, capacity: text })}
              placeholder="40"
              keyboardType="numeric"
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Seat Map Type</Text>
              <View style={styles.pickerRow}>
                {(['2x2', '2x1', '3x2'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.pickerOption,
                      formData.seatMapType === type && styles.pickerOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, seatMapType: type })}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        formData.seatMapType === type && styles.pickerOptionTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {error && <ErrorMessage message={error} />}

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setModalVisible(false)}
                variant="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSaveBus}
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
  searchContainer: {
    padding: spacing.md,
    backgroundColor: colors.cardBg,
  },
  listContent: {
    padding: spacing.md,
  },
  busCard: {
    marginBottom: spacing.md,
  },
  busHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  busReg: {
    ...typography.h3,
    color: colors.textDark,
    marginBottom: spacing.xs,
    fontWeight: '700',
  },
  busInfo: {
    ...typography.bodySmall,
    color: colors.textDarkMuted,
    marginBottom: spacing.xs,
  },
  busActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: colors.success + '20',
  },
  statusInactive: {
    backgroundColor: colors.error + '20',
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
    fontSize: 10,
  },
  iconButton: {
    padding: spacing.xs,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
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
    color: colors.textDark,
    marginBottom: spacing.lg,
    fontWeight: '700',
  },
  pickerContainer: {
    marginBottom: spacing.md,
  },
  pickerLabel: {
    ...typography.bodySmall,
    color: colors.textDark,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  pickerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pickerOption: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.borderLight,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  pickerOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  pickerOptionText: {
    ...typography.bodySmall,
    color: colors.textDark,
    fontWeight: '500',
  },
  pickerOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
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

