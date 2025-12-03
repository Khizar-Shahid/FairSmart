import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { Button } from '../../components/common/Button';
import { EnhancedTextInput } from '../../components/common/EnhancedTextInput';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Loader } from '../../components/common/Loader';
import { adminApi } from '../../api/adminApi';
import { colors, spacing, typography } from '../../theme';
import { AdminStackParamList } from '../../navigation/types';

type SignUpScreenNavigationProp = StackNavigationProp<AdminStackParamList, 'SignUp'>;

interface Props {
  navigation: SignUpScreenNavigationProp;
}

export const SignUpScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'serviceProvider'>('admin');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setError('');

    // Validation
    if (!email || !password || !name) {
      setError('Email, password, and name are required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (role === 'serviceProvider' && !companyName) {
      setError('Company name is required for service providers');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await adminApi.signup({
        email,
        password,
        name,
        role,
        companyName: role === 'serviceProvider' ? companyName : undefined,
      });

      // Navigate to OTP verification screen
      navigation.navigate('OTPVerification', { email });
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Signup failed. Please try again.';
      setError(errorMessage.replace('ERROR: ', ''));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="person-circle-outline" size={80} color={colors.textMain} />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Sign up to get started with <Text style={styles.brandText}>FareSmart</Text>
            </Text>
          </View>

          <View style={styles.form}>
            {error && <ErrorMessage message={error} />}

            <EnhancedTextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              autoCapitalize="words"
              icon="person-outline"
            />

            <EnhancedTextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              icon="mail-outline"
            />

            <EnhancedTextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <EnhancedTextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <View style={styles.roleContainer}>
              <View style={styles.roleLabelContainer}>
                <Ionicons name="people-outline" size={16} color={colors.textMain} style={styles.roleIcon} />
                <Text style={styles.roleLabel}>Role</Text>
              </View>
              <View style={styles.roleButtons}>
                <TouchableOpacity
                  style={[styles.roleButton, role === 'admin' && styles.roleButtonActive]}
                  onPress={() => {
                    setRole('admin');
                    setCompanyName('');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.roleButtonText, role === 'admin' && styles.roleButtonTextActive]}>
                    Admin
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.roleButton, role === 'serviceProvider' && styles.roleButtonActive]}
                  onPress={() => setRole('serviceProvider')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.roleButtonText, role === 'serviceProvider' && styles.roleButtonTextActive]}>
                    Service Provider
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {role === 'serviceProvider' && (
              <EnhancedTextInput
                label="Company Name"
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Enter your company name"
                autoCapitalize="words"
                icon="business-outline"
              />
            )}

            <TouchableOpacity
              style={styles.signUpButton}
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signUpButtonGradient}
              >
                <Text style={styles.signUpButtonText}>Sign Up</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminLogin')} activeOpacity={0.7}>
                <Text style={styles.loginLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    paddingTop: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  iconContainer: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 32,
    color: colors.textMain,
    marginBottom: spacing.xs,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.bodyMedium,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
  },
  brandText: {
    fontWeight: '700',
    color: colors.textMain,
  },
  form: {
    width: '100%',
  },
  roleContainer: {
    marginBottom: spacing.lg,
  },
  roleLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  roleIcon: {
    marginRight: spacing.xs,
  },
  roleLabel: {
    ...typography.bodySmall,
    color: colors.textMain,
    fontWeight: '500',
  },
  roleButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  roleButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.glassBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleButtonActive: {
    borderColor: colors.textMain,
    backgroundColor: colors.glassBgDark,
  },
  roleButtonText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    fontWeight: '500',
  },
  roleButtonTextActive: {
    color: colors.textMain,
    fontWeight: '600',
  },
  signUpButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: spacing.md,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  signUpButtonGradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  signUpButtonText: {
    ...typography.body,
    fontSize: 18,
    color: colors.textMain,
    fontWeight: '700',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  loginText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  loginLink: {
    ...typography.bodySmall,
    color: colors.textMain,
    fontWeight: '700',
  },
});
