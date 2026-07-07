import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { loginCustomer, registerCustomer } from '../api/customer';
import { useCustomer } from '../context/CustomerContext';
import { colors, spacing, typography, radius } from '../theme';

export default function LoginScreen({ navigation }) {
  const { customer, isLoggedIn, saveSession, logout, loading } = useCustomer();
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [submitting, setSubmitting] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const handleLogin = async () => {
    if (!loginEmail.trim() || !loginPassword) {
      Alert.alert('Missing info', 'Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const tokenData = await loginCustomer({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      await saveSession(tokenData.accessToken);
      Alert.alert('Welcome back!', 'You are now signed in.');
    } catch (e) {
      Alert.alert('Sign in failed', e.message || 'Please check your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async () => {
    if (!firstName || !regEmail || !regPassword || !regConfirm) {
      Alert.alert('Missing info', 'Please fill in all fields.');
      return;
    }
    if (regPassword !== regConfirm) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }
    if (regPassword.length < 5) {
      Alert.alert('Weak password', 'Password must be at least 5 characters.');
      return;
    }
    setSubmitting(true);
    try {
      // Step 1: create account
      await registerCustomer({
        firstName,
        lastName,
        email: regEmail.trim(),
        password: regPassword,
      });
      // Step 2: immediately log them in
      const tokenData = await loginCustomer({
        email: regEmail.trim(),
        password: regPassword,
      });
      await saveSession(tokenData.accessToken);
      Alert.alert('Account created!', `Welcome, ${firstName}!`);
    } catch (e) {
      Alert.alert('Registration failed', e.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => { await logout(); },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  // ── LOGGED IN: show profile ──────────────────────────────────────
  if (isLoggedIn && customer) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>My Account</Text>
        </View>
        <ScrollView contentContainerStyle={styles.profileContent}>
          {/* Avatar */}
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {customer.firstName?.[0]?.toUpperCase()}
              {customer.lastName?.[0]?.toUpperCase()}
            </Text>
          </View>

          <Text style={styles.profileName}>
            {customer.firstName} {customer.lastName}
          </Text>
          <Text style={styles.profileEmail}>{customer.email}</Text>

          {/* Order history */}
          {customer.orders?.edges?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Orders</Text>
              {customer.orders.edges.map(({ node: order }) => (
                <View key={order.id} style={styles.orderRow}>
                  <View>
                    <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
                    <Text style={styles.orderDate}>
                      {new Date(order.processedAt).toLocaleDateString()}
                    </Text>
                    <Text style={styles.orderItems}>
                      {order.lineItems.edges.map(e => e.node.title).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.orderRight}>
                    <Text style={styles.orderTotal}>
                      ₹{parseFloat(order.totalPrice.amount).toFixed(0)}
                    </Text>
                    <Text style={styles.orderStatus}>
                      {order.fulfillmentStatus}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Default address */}
          {customer.defaultAddress && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Default Address</Text>
              <Text style={styles.addressText}>
                {customer.defaultAddress.address1}{'\n'}
                {customer.defaultAddress.city}, {customer.defaultAddress.country} {customer.defaultAddress.zip}
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={colors.white} />
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── NOT LOGGED IN: show login/register form ──────────────────────
return (
  <SafeAreaView style={styles.container} edges={['top']}>
    <View style={styles.headerBar}>
      <Text style={styles.headerTitle}>My Account</Text>
    </View>

    <ScrollView
      contentContainerStyle={styles.formContent}
      keyboardShouldPersistTaps="always"  // ← "always" not "handled"
    >
      {/* Tab switcher INSIDE ScrollView */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabButton, tab === 'login' && styles.tabButtonActive]}
          onPress={() => {
            console.log('Login tab pressed'); // debug
            setTab('login');
          }}
        >
          <Text style={[styles.tabButtonText, tab === 'login' && styles.tabButtonTextActive]}>
            Sign In
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, tab === 'register' && styles.tabButtonActive]}
          onPress={() => {
            console.log('Register tab pressed'); // debug
            setTab('register');
          }}
        >
          <Text style={[styles.tabButtonText, tab === 'register' && styles.tabButtonTextActive]}>
            Register
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'login' ? (
        <>
          <Text style={styles.formSubtitle}>Existing Customers</Text>

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={loginEmail}
            onChangeText={setLoginEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={loginPassword}
            onChangeText={setLoginPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          <TouchableOpacity>
            <Text style={styles.forgotLink}>Forgotten Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryButton, submitting && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.primaryButtonText}>SIGN IN</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setTab('register')}
          >
            <Text style={styles.secondaryButtonText}>CREATE AN ACCOUNT</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.formSubtitle}>New Customers</Text>

          <Text style={styles.label}>First Name</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="First name"
            autoCapitalize="words"
          />

          <Text style={styles.label}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Last name"
            autoCapitalize="words"
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={regEmail}
            onChangeText={setRegEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={regPassword}
            onChangeText={setRegPassword}
            secureTextEntry
            placeholder="Min 5 characters"
          />

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            value={regConfirm}
            onChangeText={setRegConfirm}
            secureTextEntry
            placeholder="Repeat password"
          />

          <TouchableOpacity
            style={[styles.primaryButton, submitting && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.primaryButtonText}>REGISTER NOW</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setTab('login')}
          >
            <Text style={styles.secondaryButtonText}>ALREADY HAVE AN ACCOUNT?</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  </SafeAreaView>
);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerBar: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderColor: colors.border,
  },
  headerTitle: { ...typography.h2, fontSize: 13, color: colors.textMuted },
  tabRow: {  flexDirection: 'row',  borderBottomWidth: 1,  borderColor: colors.border,
  marginHorizontal: -spacing.md, 
  marginBottom: spacing.md,
},
  tabButton: {
    flex: 1, paddingVertical: spacing.md, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabButtonActive: { borderBottomColor: colors.black },
  tabButtonText: { ...typography.navLink, color: colors.textMuted },
  tabButtonTextActive: { color: colors.black, fontWeight: '700' },
  formContent: { padding: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
  formSubtitle: { ...typography.h2, fontSize: 15, marginBottom: spacing.md, marginTop: spacing.sm },
  label: { ...typography.small, color: colors.textMuted, marginBottom: 6, marginTop: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.borderDark, borderRadius: radius.sm,
    paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15, color: colors.text,
  },
  forgotLink: { ...typography.small, color: colors.textMuted, textDecorationLine: 'underline', marginTop: spacing.sm },
  primaryButton: {
    backgroundColor: colors.black, paddingVertical: 14, borderRadius: radius.md,
    alignItems: 'center', marginTop: spacing.lg,
  },
  buttonDisabled: { backgroundColor: '#999' },
  primaryButtonText: { color: colors.white, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
  secondaryButton: {
    backgroundColor: colors.white, paddingVertical: 14, borderRadius: radius.md,
    alignItems: 'center', marginTop: spacing.sm, borderWidth: 1, borderColor: colors.black,
  },
  secondaryButtonText: { color: colors.black, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },

  // Profile styles
  profileContent: { padding: spacing.md, alignItems: 'center', paddingBottom: spacing.xl },
  avatarCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.black,
    justifyContent: 'center', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.md,
  },
  avatarText: { color: colors.white, fontSize: 24, fontWeight: '700' },
  profileName: { ...typography.h1, fontSize: 20, marginBottom: 4 },
  profileEmail: { ...typography.body, color: colors.textMuted, marginBottom: spacing.lg },
  section: {
    width: '100%', marginBottom: spacing.lg,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md,
  },
  sectionTitle: { ...typography.h2, fontSize: 14, marginBottom: spacing.sm },
  orderRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.border,
  },
  orderNumber: { ...typography.body, fontWeight: '600' },
  orderDate: { ...typography.tiny, color: colors.textMuted },
  orderItems: { ...typography.tiny, color: colors.textMuted, maxWidth: 200 },
  orderRight: { alignItems: 'flex-end' },
  orderTotal: { ...typography.body, fontWeight: '600' },
  orderStatus: { ...typography.tiny, color: colors.textMuted, textTransform: 'capitalize' },
  addressText: { ...typography.body, color: colors.textMuted, lineHeight: 22 },
  logoutButton: {
    flexDirection: 'row', backgroundColor: colors.black, paddingVertical: 14,
    paddingHorizontal: spacing.xl, borderRadius: radius.md, alignItems: 'center',
    gap: spacing.sm, marginTop: spacing.md,
  },
  logoutButtonText: { color: colors.white, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
});