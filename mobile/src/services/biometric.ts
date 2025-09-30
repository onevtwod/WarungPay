import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

interface BiometricResult {
    success: boolean;
    error?: string;
    biometryType?: LocalAuthentication.AuthenticationType;
}

class BiometricService {
    private readonly SECURE_KEY = 'warungpay_biometric_key';

    async isAvailable(): Promise<boolean> {
        try {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            const enrolled = await LocalAuthentication.isEnrolledAsync();
            return compatible && enrolled;
        } catch (error) {
            console.error('Error checking biometric availability:', error);
            return false;
        }
    }

    async getSupportedTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
        try {
            return await LocalAuthentication.supportedAuthenticationTypesAsync();
        } catch (error) {
            console.error('Error getting supported biometric types:', error);
            return [];
        }
    }

    async authenticate(reason: string = 'Authenticate to access WarungPay'): Promise<BiometricResult> {
        try {
            const isAvailable = await this.isAvailable();
            if (!isAvailable) {
                return {
                    success: false,
                    error: 'Biometric authentication is not available on this device',
                };
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: reason,
                cancelLabel: 'Cancel',
                fallbackLabel: 'Use Passcode',
                disableDeviceFallback: false,
            });

            if (result.success) {
                // Store authentication state
                await this.storeAuthenticationState(true);
                return {
                    success: true,
                    biometryType: result.authenticationType,
                };
            } else {
                return {
                    success: false,
                    error: result.error || 'Authentication failed',
                };
            }
        } catch (error) {
            console.error('Biometric authentication error:', error);
            return {
                success: false,
                error: 'Authentication error occurred',
            };
        }
    }

    async authenticateForTransaction(amount: number): Promise<BiometricResult> {
        const reason = `Confirm payment of MYR ${amount.toFixed(2)}`;
        return this.authenticate(reason);
    }

    async authenticateForSettings(): Promise<BiometricResult> {
        return this.authenticate('Authenticate to access settings');
    }

    async authenticateForHistory(): Promise<BiometricResult> {
        return this.authenticate('Authenticate to view transaction history');
    }

    async isBiometricEnabled(): Promise<boolean> {
        try {
            const enabled = await SecureStore.getItemAsync(this.SECURE_KEY);
            return enabled === 'true';
        } catch (error) {
            console.error('Error checking biometric setting:', error);
            return false;
        }
    }

    async enableBiometric(): Promise<boolean> {
        try {
            const isAvailable = await this.isAvailable();
            if (!isAvailable) {
                return false;
            }

            // Test authentication first
            const result = await this.authenticate('Enable biometric authentication for WarungPay');
            if (result.success) {
                await SecureStore.setItemAsync(this.SECURE_KEY, 'true');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error enabling biometric:', error);
            return false;
        }
    }

    async disableBiometric(): Promise<boolean> {
        try {
            await SecureStore.deleteItemAsync(this.SECURE_KEY);
            return true;
        } catch (error) {
            console.error('Error disabling biometric:', error);
            return false;
        }
    }

    private async storeAuthenticationState(authenticated: boolean): Promise<void> {
        try {
            const timestamp = Date.now().toString();
            await SecureStore.setItemAsync('auth_timestamp', timestamp);
        } catch (error) {
            console.error('Error storing authentication state:', error);
        }
    }

    async isRecentlyAuthenticated(timeoutMinutes: number = 5): Promise<boolean> {
        try {
            const timestamp = await SecureStore.getItemAsync('auth_timestamp');
            if (!timestamp) {
                return false;
            }

            const authTime = parseInt(timestamp);
            const now = Date.now();
            const timeoutMs = timeoutMinutes * 60 * 1000;

            return (now - authTime) < timeoutMs;
        } catch (error) {
            console.error('Error checking recent authentication:', error);
            return false;
        }
    }

    async getBiometricTypeName(): Promise<string> {
        try {
            const types = await this.getSupportedTypes();

            if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
                return Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
            } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
                return 'Fingerprint';
            } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
                return 'Iris';
            } else {
                return 'Biometric';
            }
        } catch (error) {
            console.error('Error getting biometric type name:', error);
            return 'Biometric';
        }
    }

    async clearAuthenticationState(): Promise<void> {
        try {
            await SecureStore.deleteItemAsync('auth_timestamp');
        } catch (error) {
            console.error('Error clearing authentication state:', error);
        }
    }
}

export const biometricService = new BiometricService();

// Convenience functions
export const isBiometricAvailable = () => biometricService.isAvailable();
export const authenticateBiometric = (reason?: string) => biometricService.authenticate(reason);
export const authenticateForTransaction = (amount: number) => biometricService.authenticateForTransaction(amount);
export const authenticateForSettings = () => biometricService.authenticateForSettings();
export const authenticateForHistory = () => biometricService.authenticateForHistory();
export const isBiometricEnabled = () => biometricService.isBiometricEnabled();
export const enableBiometric = () => biometricService.enableBiometric();
export const disableBiometric = () => biometricService.disableBiometric();
export const isRecentlyAuthenticated = (timeoutMinutes?: number) =>
    biometricService.isRecentlyAuthenticated(timeoutMinutes);
export const getBiometricTypeName = () => biometricService.getBiometricTypeName();
