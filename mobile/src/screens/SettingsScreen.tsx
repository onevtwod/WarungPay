import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import {
  isBiometricAvailable,
  isBiometricEnabled,
  enableBiometric,
  disableBiometric,
  getBiometricTypeName,
} from '@/services/biometric';
import { areNotificationsEnabled } from '@/services/notifications';

interface SettingsScreenProps {
  navigation: any;
  merchantData?: any;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation, merchantData }) => {
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [businessName, setBusinessName] = useState(merchantData?.business_name || '');
  const [businessType, setBusinessType] = useState(merchantData?.business_type || '');
  const [walletAddress, setWalletAddress] = useState(merchantData?.wallet_address || '');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [biometricAvailable, biometricEnabled, notificationsEnabled, biometricType] = await Promise.all([
        isBiometricAvailable(),
        isBiometricEnabled(),
        areNotificationsEnabled(),
        getBiometricTypeName(),
      ]);

      setBiometricAvailable(biometricAvailable);
      setBiometricEnabled(biometricEnabled);
      setNotificationsEnabled(notificationsEnabled);
      setBiometricType(biometricType);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    try {
      if (value) {
        const success = await enableBiometric();
        if (success) {
          setBiometricEnabled(true);
          Alert.alert('Success', `${biometricType} authentication enabled`);
        } else {
          Alert.alert('Error', 'Failed to enable biometric authentication');
        }
      } else {
        const success = await disableBiometric();
        if (success) {
          setBiometricEnabled(false);
          Alert.alert('Success', 'Biometric authentication disabled');
        } else {
          Alert.alert('Error', 'Failed to disable biometric authentication');
        }
      }
    } catch (error) {
      console.error('Error toggling biometric:', error);
      Alert.alert('Error', 'An error occurred while updating biometric settings');
    }
  };

  const handleNotificationsToggle = (value: boolean) => {
    setNotificationsEnabled(value);
    // In a real app, you would update notification settings here
    Alert.alert('Info', 'Notification settings updated');
  };

  const handleSaveBusinessInfo = () => {
    // In a real app, you would save this to the backend
    Alert.alert('Success', 'Business information updated');
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This will export your transaction data as a CSV file.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => {
          // Implement data export
          Alert.alert('Success', 'Data exported successfully');
        }},
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          // Implement logout logic
          navigation.navigate('Onboarding');
        }},
      ]
    );
  };

  const SettingItem: React.FC<{
    title: string;
    subtitle?: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
  }> = ({ title, subtitle, icon, onPress, rightComponent }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color="#6B7280" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent || (onPress && <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />)}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Business Information */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Business Information</Text>
          
          <Input
            label="Business Name"
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Enter business name"
          />
          
          <Input
            label="Business Type"
            value={businessType}
            onChangeText={setBusinessType}
            placeholder="e.g., Restaurant, Retail"
          />
          
          <Input
            label="Wallet Address"
            value={walletAddress}
            onChangeText={setWalletAddress}
            placeholder="Solana wallet address"
            multiline
          />
          
          <Button
            title="Save Changes"
            onPress={handleSaveBusinessInfo}
            style={styles.saveButton}
          />
        </Card>

        {/* Security Settings */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <SettingItem
            title={`${biometricType} Authentication`}
            subtitle={biometricAvailable ? 'Use biometric authentication for secure access' : 'Not available on this device'}
            icon="finger-print"
            rightComponent={
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                disabled={!biometricAvailable}
                trackColor={{ false: '#E5E7EB', true: '#2563EB' }}
                thumbColor={biometricEnabled ? '#FFFFFF' : '#FFFFFF'}
              />
            }
          />
          
          <SettingItem
            title="Notifications"
            subtitle="Receive payment and system notifications"
            icon="notifications"
            rightComponent={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleNotificationsToggle}
                trackColor={{ false: '#E5E7EB', true: '#2563EB' }}
                thumbColor={notificationsEnabled ? '#FFFFFF' : '#FFFFFF'}
              />
            }
          />
        </Card>

        {/* Data & Privacy */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Privacy</Text>
          
          <SettingItem
            title="Export Data"
            subtitle="Download your transaction data"
            icon="download"
            onPress={handleExportData}
          />
          
          <SettingItem
            title="Privacy Policy"
            subtitle="Read our privacy policy"
            icon="shield-checkmark"
            onPress={() => {
              // Navigate to privacy policy
              Alert.alert('Privacy Policy', 'Privacy policy would open here');
            }}
          />
          
          <SettingItem
            title="Terms of Service"
            subtitle="Read our terms of service"
            icon="document-text"
            onPress={() => {
              // Navigate to terms of service
              Alert.alert('Terms of Service', 'Terms of service would open here');
            }}
          />
        </Card>

        {/* Support */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <SettingItem
            title="Help Center"
            subtitle="Get help and support"
            icon="help-circle"
            onPress={() => {
              Alert.alert('Help Center', 'Help center would open here');
            }}
          />
          
          <SettingItem
            title="Contact Support"
            subtitle="Get in touch with our team"
            icon="mail"
            onPress={() => {
              Alert.alert('Contact Support', 'Contact support would open here');
            }}
          />
          
          <SettingItem
            title="App Version"
            subtitle="Version 1.0.0"
            icon="information-circle"
          />
        </Card>

        {/* Logout */}
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="danger"
          style={styles.logoutButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 16,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  saveButton: {
    marginTop: 16,
  },
  logoutButton: {
    marginTop: 20,
    marginBottom: 40,
  },
});
