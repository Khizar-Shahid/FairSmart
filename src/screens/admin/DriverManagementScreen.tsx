import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Modal,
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
import { Driver } from '../../types';
import { Ionicons } from '@expo/vector-icons';

type DriverManagementScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'DriverManagement'>;

interface Props {
  navigation: DriverManagementScreenNavigationProp;
}

export const DriverManagementScreen: React.FC<Props> = ({ navigation }) => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    cnic: '',
    phone: '',
    licenseNo: '',
  });

  useEffect(() => {
    loadDrivers();
  }, []);

  const loadDrivers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getDrivers();
      setDrivers(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load drivers');
      // Mock data for now
      setDrivers([
        {
          _id: '1',
          name: 'Ahmed Khan',
          cnic: '42101-1234567-1',
          phone: '0300-1234567',
          licenseNo: 'DL-12345',
          status: 'active',
          providerId: 'provider1',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDriver = () => {
    setEditingDriver(null);
    setFormData({ name: '', cnic: '', phone: '', licenseNo: '' });
    setModalVisible(true);
  };

  const handleEditDriver = (driver: Driver) => {
    setEditingDriver(driver);
    setFormData({
      name: driver.name,
      cnic: driver.cnic,
      phone: driver.phone,
      licenseNo: driver.licenseNo,
    });
    setModalVisible(true);
  };

  const handleSaveDriver = async () => {
    if (!formData.name || !formData.cnic || !formData.phone || !formData.licenseNo) {
      setError('All fields are required');
      return;
    }

    // CNIC validation (basic)
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    if (!cnicRegex.test(formData.cnic)) {
      setError('Invalid CNIC format (should be XXXXX-XXXXXXX-X)');
      return;
    }

    setError('');
    try {
      if (editingDriver) {
        await adminApi.updateDriver(editingDriver._id!, formData);
      } else {
        await adminApi.createDriver({
          ...formData,
          status: 'active',
          providerId: 'current-provider-id', // This should come from auth context
        });
      }
      setModalVisible(false);
      loadDrivers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save driver');
    }
  };

  const handleToggleStatus = async (driver: Driver) => {
    const newStatus = driver.status === 'active' ? 'inactive' : 'active';
    Alert.alert(
      'Change Status',
      `Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} this driver?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await adminApi.updateDriverStatus(driver._id!, newStatus);
              loadDrivers();
            } catch (err: any) {
              setError(err.response?.data?.message || 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const filteredDrivers = drivers.filter(
    (driver) =>
      driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.phone.includes(searchQuery) ||
      driver.cnic.includes(searchQuery)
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
          placeholder="Search by name, phone, or CNIC"
        />
      </View>

      {error && <ErrorMessage message={error} />}

      <FlatList
        data={filteredDrivers}
        keyExtractor={(item) => item._id || ''}
        renderItem={({ item }) => (
          <Card style={styles.driverCard}>
            <View style={styles.driverHeader}>
              <View>
                <Text style={styles.driverName}>{item.name}</Text>
                <Text style={styles.driverInfo}>Phone: {item.phone}</Text>
                <Text style={styles.driverInfo}>CNIC: {item.cnic}</Text>
                <Text style={styles.driverInfo}>License: {item.licenseNo}</Text>
              </View>
              <View style={styles.driverActions}>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'active' ? styles.statusActive : styles.statusInactive,
                  ]}
                >
                  <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                </View>
                <TouchableOpacity onPress={() => handleEditDriver(item)} style={styles.iconButton}>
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

      <TouchableOpacity style={styles.fab} onPress={handleAddDriver}>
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
              {editingDriver ? 'Edit Driver' : 'Add Driver'}
            </Text>

            <TextInput
              label="Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter driver name"
            />

            <TextInput
              label="CNIC"
              value={formData.cnic}
              onChangeText={(text) => setFormData({ ...formData, cnic: text })}
              placeholder="XXXXX-XXXXXXX-X"
            />

            <TextInput
              label="Phone"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="0300-1234567"
              keyboardType="phone-pad"
            />

            <TextInput
              label="License No"
              value={formData.licenseNo}
              onChangeText={(text) => setFormData({ ...formData, licenseNo: text })}
              placeholder="DL-12345"
            />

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
                onPress={handleSaveDriver}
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
  driverCard: {
    marginBottom: spacing.md,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  driverName: {
    ...typography.h3,
    color: colors.textDark,
    marginBottom: spacing.xs,
    fontWeight: '700',
  },
  driverInfo: {
    ...typography.bodySmall,
    color: colors.textDarkMuted,
    marginBottom: spacing.xs,
  },
  driverActions: {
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

