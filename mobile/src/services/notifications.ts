import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

interface NotificationData {
    title: string;
    body: string;
    data?: any;
}

class NotificationService {
    private expoPushToken: string | null = null;

    async initialize(): Promise<string | null> {
        try {
            // Check if device supports push notifications
            if (!Device.isDevice) {
                console.log('Must use physical device for Push Notifications');
                return null;
            }

            // Request permissions
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                console.log('Failed to get push token for push notification!');
                return null;
            }

            // Get the push token
            const token = await Notifications.getExpoPushTokenAsync({
                projectId: 'your-expo-project-id', // Replace with your actual project ID
            });

            this.expoPushToken = token.data;

            // Store token for later use
            await AsyncStorage.setItem('expoPushToken', this.expoPushToken);

            console.log('Expo push token:', this.expoPushToken);
            return this.expoPushToken;
        } catch (error) {
            console.error('Error initializing notifications:', error);
            return null;
        }
    }

    async getStoredToken(): Promise<string | null> {
        try {
            const token = await AsyncStorage.getItem('expoPushToken');
            this.expoPushToken = token;
            return token;
        } catch (error) {
            console.error('Error getting stored token:', error);
            return null;
        }
    }

    async sendLocalNotification(data: NotificationData): Promise<void> {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: data.title,
                    body: data.body,
                    data: data.data,
                    sound: 'default',
                },
                trigger: null, // Show immediately
            });
        } catch (error) {
            console.error('Error sending local notification:', error);
        }
    }

    async sendPaymentReceivedNotification(amount: number, currency: string = 'MYR'): Promise<void> {
        await this.sendLocalNotification({
            title: '💰 Payment Received!',
            body: `You received ${currency} ${amount.toFixed(2)}`,
            data: {
                type: 'payment_received',
                amount,
                currency,
            },
        });
    }

    async sendPaymentFailedNotification(reason: string): Promise<void> {
        await this.sendLocalNotification({
            title: '❌ Payment Failed',
            body: `Payment failed: ${reason}`,
            data: {
                type: 'payment_failed',
                reason,
            },
        });
    }

    async sendLowStockNotification(productName: string, currentStock: number): Promise<void> {
        await this.sendLocalNotification({
            title: '⚠️ Low Stock Alert',
            body: `${productName} is running low (${currentStock} remaining)`,
            data: {
                type: 'low_stock',
                productName,
                currentStock,
            },
        });
    }

    async sendDailySummaryNotification(totalSales: number, transactionCount: number): Promise<void> {
        await this.sendLocalNotification({
            title: '📊 Daily Summary',
            body: `${transactionCount} transactions, MYR ${totalSales.toFixed(2)} total`,
            data: {
                type: 'daily_summary',
                totalSales,
                transactionCount,
            },
        });
    }

    // Set up notification listeners
    addNotificationReceivedListener(listener: (notification: Notifications.Notification) => void) {
        return Notifications.addNotificationReceivedListener(listener);
    }

    addNotificationResponseReceivedListener(listener: (response: Notifications.NotificationResponse) => void) {
        return Notifications.addNotificationResponseReceivedListener(listener);
    }

    // Badge management
    async setBadgeCount(count: number): Promise<void> {
        if (Platform.OS === 'ios') {
            await Notifications.setBadgeCountAsync(count);
        }
    }

    async clearBadge(): Promise<void> {
        await this.setBadgeCount(0);
    }

    // Cancel notifications
    async cancelAllNotifications(): Promise<void> {
        await Notifications.cancelAllScheduledNotificationsAsync();
    }

    async cancelNotification(notificationId: string): Promise<void> {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
    }

    // Get notification settings
    async getNotificationSettings(): Promise<Notifications.NotificationPermissionsStatus> {
        return await Notifications.getPermissionsAsync();
    }

    // Check if notifications are enabled
    async areNotificationsEnabled(): Promise<boolean> {
        const settings = await this.getNotificationSettings();
        return settings.status === 'granted';
    }
}

export const notificationService = new NotificationService();

// Convenience functions
export const initializeNotifications = () => notificationService.initialize();
export const sendPaymentReceivedNotification = (amount: number, currency?: string) =>
    notificationService.sendPaymentReceivedNotification(amount, currency);
export const sendPaymentFailedNotification = (reason: string) =>
    notificationService.sendPaymentFailedNotification(reason);
export const sendLowStockNotification = (productName: string, currentStock: number) =>
    notificationService.sendLowStockNotification(productName, currentStock);
export const sendDailySummaryNotification = (totalSales: number, transactionCount: number) =>
    notificationService.sendDailySummaryNotification(totalSales, transactionCount);
