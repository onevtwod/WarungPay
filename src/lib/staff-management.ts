import { supabase } from './supabase';
import { MultiStoreService } from './multi-store';

export interface StaffUser {
    id: string;
    merchant_id: string;
    email: string;
    name: string;
    phone?: string;
    role: 'owner' | 'manager' | 'cashier' | 'staff';
    permissions: StaffPermissions;
    is_active: boolean;
    last_login?: string;
    created_at: string;
    updated_at: string;
}

export interface StaffPermissions {
    // Transaction permissions
    can_process_payments: boolean;
    can_refund_transactions: boolean;
    can_void_transactions: boolean;
    can_view_transaction_history: boolean;

    // Inventory permissions
    can_view_inventory: boolean;
    can_manage_inventory: boolean;
    can_add_products: boolean;
    can_edit_products: boolean;
    can_delete_products: boolean;

    // Customer permissions
    can_view_customers: boolean;
    can_manage_customers: boolean;
    can_view_customer_history: boolean;

    // Reporting permissions
    can_view_basic_reports: boolean;
    can_view_advanced_reports: boolean;
    can_export_reports: boolean;

    // Staff management permissions
    can_view_staff: boolean;
    can_manage_staff: boolean;
    can_assign_roles: boolean;

    // Store management permissions
    can_manage_store_settings: boolean;
    can_view_analytics: boolean;
    can_manage_discounts: boolean;

    // System permissions
    can_access_admin_panel: boolean;
    can_manage_subscriptions: boolean;
    can_view_system_logs: boolean;
}

export interface StaffActivity {
    id: string;
    staff_id: string;
    action: string;
    description: string;
    metadata?: Record<string, any>;
    ip_address?: string;
    user_agent?: string;
    created_at: string;
}

export interface StaffSession {
    id: string;
    staff_id: string;
    session_token: string;
    expires_at: string;
    is_active: boolean;
    created_at: string;
}

export const ROLE_PERMISSIONS: Record<string, Partial<StaffPermissions>> = {
    owner: {
        can_process_payments: true,
        can_refund_transactions: true,
        can_void_transactions: true,
        can_view_transaction_history: true,
        can_view_inventory: true,
        can_manage_inventory: true,
        can_add_products: true,
        can_edit_products: true,
        can_delete_products: true,
        can_view_customers: true,
        can_manage_customers: true,
        can_view_customer_history: true,
        can_view_basic_reports: true,
        can_view_advanced_reports: true,
        can_export_reports: true,
        can_view_staff: true,
        can_manage_staff: true,
        can_assign_roles: true,
        can_manage_store_settings: true,
        can_view_analytics: true,
        can_manage_discounts: true,
        can_access_admin_panel: true,
        can_manage_subscriptions: true,
        can_view_system_logs: true,
    },
    manager: {
        can_process_payments: true,
        can_refund_transactions: true,
        can_void_transactions: false,
        can_view_transaction_history: true,
        can_view_inventory: true,
        can_manage_inventory: true,
        can_add_products: true,
        can_edit_products: true,
        can_delete_products: false,
        can_view_customers: true,
        can_manage_customers: true,
        can_view_customer_history: true,
        can_view_basic_reports: true,
        can_view_advanced_reports: true,
        can_export_reports: true,
        can_view_staff: true,
        can_manage_staff: false,
        can_assign_roles: false,
        can_manage_store_settings: true,
        can_view_analytics: true,
        can_manage_discounts: true,
        can_access_admin_panel: false,
        can_manage_subscriptions: false,
        can_view_system_logs: false,
    },
    cashier: {
        can_process_payments: true,
        can_refund_transactions: false,
        can_void_transactions: false,
        can_view_transaction_history: true,
        can_view_inventory: true,
        can_manage_inventory: false,
        can_add_products: false,
        can_edit_products: false,
        can_delete_products: false,
        can_view_customers: true,
        can_manage_customers: false,
        can_view_customer_history: false,
        can_view_basic_reports: true,
        can_view_advanced_reports: false,
        can_export_reports: false,
        can_view_staff: false,
        can_manage_staff: false,
        can_assign_roles: false,
        can_manage_store_settings: false,
        can_view_analytics: false,
        can_manage_discounts: false,
        can_access_admin_panel: false,
        can_manage_subscriptions: false,
        can_view_system_logs: false,
    },
    staff: {
        can_process_payments: false,
        can_refund_transactions: false,
        can_void_transactions: false,
        can_view_transaction_history: false,
        can_view_inventory: true,
        can_manage_inventory: false,
        can_add_products: false,
        can_edit_products: false,
        can_delete_products: false,
        can_view_customers: false,
        can_manage_customers: false,
        can_view_customer_history: false,
        can_view_basic_reports: false,
        can_view_advanced_reports: false,
        can_export_reports: false,
        can_view_staff: false,
        can_manage_staff: false,
        can_assign_roles: false,
        can_manage_store_settings: false,
        can_view_analytics: false,
        can_manage_discounts: false,
        can_access_admin_panel: false,
        can_manage_subscriptions: false,
        can_view_system_logs: false,
    }
};

export class StaffManagementService {
    static async createStaff(
        merchantId: string,
        staffData: Omit<StaffUser, 'id' | 'merchant_id' | 'created_at' | 'updated_at'>
    ): Promise<StaffUser> {
        try {
            // Check if email already exists
            const { data: existingStaff, error: checkError } = await supabase
                .from('staff_users')
                .select('id')
                .eq('email', staffData.email)
                .eq('merchant_id', merchantId)
                .single();

            if (existingStaff) {
                throw new Error('Staff member with this email already exists');
            }

            // Set default permissions based on role
            const defaultPermissions = this.getDefaultPermissions(staffData.role);

            const staff: Omit<StaffUser, 'id'> = {
                merchant_id: merchantId,
                ...staffData,
                permissions: { ...defaultPermissions, ...staffData.permissions },
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('staff_users')
                .insert(staff)
                .select()
                .single();

            if (error) throw error;

            // Log staff creation activity
            await this.logActivity(data.id, 'staff_created', 'New staff member created', {
                staff_name: data.name,
                role: data.role
            });

            return data;
        } catch (error) {
            console.error('Error creating staff:', error);
            throw error;
        }
    }

    static async getStaff(merchantId: string): Promise<StaffUser[]> {
        try {
            const { data, error } = await supabase
                .from('staff_users')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('is_active', true)
                .order('created_at');

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching staff:', error);
            return [];
        }
    }

    static async getStaffById(staffId: string): Promise<StaffUser | null> {
        try {
            const { data, error } = await supabase
                .from('staff_users')
                .select('*')
                .eq('id', staffId)
                .single();

            if (error && error.code !== 'PGRST116') {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Error fetching staff by ID:', error);
            return null;
        }
    }

    static async updateStaff(
        staffId: string,
        updates: Partial<Omit<StaffUser, 'id' | 'merchant_id' | 'created_at' | 'updated_at'>>
    ): Promise<StaffUser> {
        try {
            const { data, error } = await supabase
                .from('staff_users')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', staffId)
                .select()
                .single();

            if (error) throw error;

            // Log staff update activity
            await this.logActivity(staffId, 'staff_updated', 'Staff member updated', {
                updated_fields: Object.keys(updates)
            });

            return data;
        } catch (error) {
            console.error('Error updating staff:', error);
            throw error;
        }
    }

    static async deactivateStaff(staffId: string): Promise<void> {
        try {
            const { error } = await supabase
                .from('staff_users')
                .update({
                    is_active: false,
                    updated_at: new Date().toISOString()
                })
                .eq('id', staffId);

            if (error) throw error;

            // Log staff deactivation activity
            await this.logActivity(staffId, 'staff_deactivated', 'Staff member deactivated');
        } catch (error) {
            console.error('Error deactivating staff:', error);
            throw error;
        }
    }

    static async updatePermissions(
        staffId: string,
        permissions: Partial<StaffPermissions>
    ): Promise<StaffUser> {
        try {
            const { data, error } = await supabase
                .from('staff_users')
                .update({
                    permissions,
                    updated_at: new Date().toISOString()
                })
                .eq('id', staffId)
                .select()
                .single();

            if (error) throw error;

            // Log permission update activity
            await this.logActivity(staffId, 'permissions_updated', 'Staff permissions updated', {
                updated_permissions: Object.keys(permissions)
            });

            return data;
        } catch (error) {
            console.error('Error updating permissions:', error);
            throw error;
        }
    }

    static async createSession(staffId: string): Promise<StaffSession> {
        try {
            const sessionToken = this.generateSessionToken();
            const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

            const session: Omit<StaffSession, 'id'> = {
                staff_id: staffId,
                session_token: sessionToken,
                expires_at: expiresAt.toISOString(),
                is_active: true,
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('staff_sessions')
                .insert(session)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error creating session:', error);
            throw error;
        }
    }

    static async validateSession(sessionToken: string): Promise<StaffUser | null> {
        try {
            const { data: session, error: sessionError } = await supabase
                .from('staff_sessions')
                .select('*')
                .eq('session_token', sessionToken)
                .eq('is_active', true)
                .single();

            if (sessionError || !session) {
                return null;
            }

            // Check if session is expired
            if (new Date(session.expires_at) <= new Date()) {
                await this.invalidateSession(sessionToken);
                return null;
            }

            // Get staff user
            const staff = await this.getStaffById(session.staff_id);
            if (!staff || !staff.is_active) {
                await this.invalidateSession(sessionToken);
                return null;
            }

            return staff;
        } catch (error) {
            console.error('Error validating session:', error);
            return null;
        }
    }

    static async invalidateSession(sessionToken: string): Promise<void> {
        try {
            const { error } = await supabase
                .from('staff_sessions')
                .update({ is_active: false })
                .eq('session_token', sessionToken);

            if (error) throw error;
        } catch (error) {
            console.error('Error invalidating session:', error);
        }
    }

    static async logActivity(
        staffId: string,
        action: string,
        description: string,
        metadata?: Record<string, any>
    ): Promise<void> {
        try {
            const activity: Omit<StaffActivity, 'id'> = {
                staff_id: staffId,
                action,
                description,
                metadata,
                created_at: new Date().toISOString()
            };

            const { error } = await supabase
                .from('staff_activities')
                .insert(activity);

            if (error) throw error;
        } catch (error) {
            console.error('Error logging activity:', error);
        }
    }

    static async getStaffActivities(
        staffId: string,
        limit: number = 50
    ): Promise<StaffActivity[]> {
        try {
            const { data, error } = await supabase
                .from('staff_activities')
                .select('*')
                .eq('staff_id', staffId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching staff activities:', error);
            return [];
        }
    }

    static async checkPermission(
        staffId: string,
        permission: keyof StaffPermissions
    ): Promise<boolean> {
        try {
            const staff = await this.getStaffById(staffId);
            if (!staff) return false;

            return staff.permissions[permission] || false;
        } catch (error) {
            console.error('Error checking permission:', error);
            return false;
        }
    }

    static async getStaffPerformance(
        staffId: string,
        startDate: string,
        endDate: string
    ): Promise<{
        total_transactions: number;
        total_sales: number;
        average_transaction: number;
        refund_count: number;
        void_count: number;
        customer_satisfaction: number;
    }> {
        try {
            // Get transactions processed by this staff member
            const { data: transactions, error: txError } = await supabase
                .from('transactions')
                .select('*')
                .eq('processed_by', staffId)
                .gte('created_at', startDate)
                .lte('created_at', endDate);

            if (txError) throw txError;

            const totalTransactions = transactions?.length || 0;
            const totalSales = transactions?.reduce((sum, tx) => sum + tx.myr_amount, 0) || 0;
            const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;

            // Mock other metrics
            const refundCount = Math.floor(totalTransactions * 0.02); // 2% refund rate
            const voidCount = Math.floor(totalTransactions * 0.01); // 1% void rate
            const customerSatisfaction = 4.2 + Math.random() * 0.6; // 4.2-4.8 stars

            return {
                total_transactions: totalTransactions,
                total_sales: totalSales,
                average_transaction: averageTransaction,
                refund_count: refundCount,
                void_count: voidCount,
                customer_satisfaction: customerSatisfaction
            };
        } catch (error) {
            console.error('Error calculating staff performance:', error);
            return {
                total_transactions: 0,
                total_sales: 0,
                average_transaction: 0,
                refund_count: 0,
                void_count: 0,
                customer_satisfaction: 0
            };
        }
    }

    private static getDefaultPermissions(role: string): StaffPermissions {
        const rolePermissions = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.staff;

        // Return full permissions object with defaults
        return {
            can_process_payments: false,
            can_refund_transactions: false,
            can_void_transactions: false,
            can_view_transaction_history: false,
            can_view_inventory: false,
            can_manage_inventory: false,
            can_add_products: false,
            can_edit_products: false,
            can_delete_products: false,
            can_view_customers: false,
            can_manage_customers: false,
            can_view_customer_history: false,
            can_view_basic_reports: false,
            can_view_advanced_reports: false,
            can_export_reports: false,
            can_view_staff: false,
            can_manage_staff: false,
            can_assign_roles: false,
            can_manage_store_settings: false,
            can_view_analytics: false,
            can_manage_discounts: false,
            can_access_admin_panel: false,
            can_manage_subscriptions: false,
            can_view_system_logs: false,
            ...rolePermissions
        };
    }

    private static generateSessionToken(): string {
        return Array.from(crypto.getRandomValues(new Uint8Array(32)))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }
}
