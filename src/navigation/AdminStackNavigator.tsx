import React, { useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AdminLoginScreen } from '../screens/admin/AdminLoginScreen';
import { SignUpScreen } from '../screens/admin/SignUpScreen';
import { OTPVerificationScreen } from '../screens/admin/OTPVerificationScreen';
import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { DriverManagementScreen } from '../screens/admin/DriverManagementScreen';
import { BusManagementScreen } from '../screens/admin/BusManagementScreen';
import { RouteStopManagementScreen } from '../screens/admin/RouteStopManagementScreen';
import { ScheduleFareManagementScreen } from '../screens/admin/ScheduleFareManagementScreen';
import { BookingSeatMonitoringScreen } from '../screens/admin/BookingSeatMonitoringScreen';
import { PriceComparisonDashboardScreen } from '../screens/admin/PriceComparisonDashboardScreen';
import { ReportsAnalyticsScreen } from '../screens/admin/ReportsAnalyticsScreen';
import { AdminStackParamList } from './types';
import { restoreSession, setLoading } from '../store/authSlice';
import { RootState } from '../store';
import { Loader } from '../components/common/Loader';
import { colors } from '../theme';

const Stack = createStackNavigator<AdminStackParamList>();

const AdminStackNavigator: React.FC = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const restoreAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('adminToken');
        const adminProfile = await AsyncStorage.getItem('adminProfile');
        
        if (token && adminProfile) {
          dispatch(restoreSession({ admin: JSON.parse(adminProfile), token }));
        }
      } catch (error) {
        console.error('Error restoring session:', error);
      } finally {
        dispatch(setLoading(false));
      }
    };

    restoreAuth();
  }, [dispatch]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? 'AdminDashboard' : 'AdminLogin'}
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primaryDark,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="AdminLogin"
        component={AdminLoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SignUp"
        component={SignUpScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OTPVerification"
        component={OTPVerificationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Stack.Screen
        name="DriverManagement"
        component={DriverManagementScreen}
        options={{ title: 'Driver Management' }}
      />
      <Stack.Screen
        name="BusManagement"
        component={BusManagementScreen}
        options={{ title: 'Bus Management' }}
      />
      <Stack.Screen
        name="RouteStopManagement"
        component={RouteStopManagementScreen}
        options={{ title: 'Routes & Stops' }}
      />
      <Stack.Screen
        name="ScheduleFareManagement"
        component={ScheduleFareManagementScreen}
        options={{ title: 'Schedule & Fares' }}
      />
      <Stack.Screen
        name="BookingSeatMonitoring"
        component={BookingSeatMonitoringScreen}
        options={{ title: 'Bookings & Seats' }}
      />
      <Stack.Screen
        name="PriceComparisonDashboard"
        component={PriceComparisonDashboardScreen}
        options={{ title: 'Price Comparison' }}
      />
      <Stack.Screen
        name="ReportsAnalytics"
        component={ReportsAnalyticsScreen}
        options={{ title: 'Reports & Analytics' }}
      />
    </Stack.Navigator>
  );
};

export default AdminStackNavigator;

