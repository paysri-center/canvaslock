
import { supabase } from '../lib/supabaseClient';
import { 
  Profile, Project, License, Transaction, GenerateLicenseRequest, LicenseFormatType, 
  TopUpPackage, LicenseStatus, ProfileWithStats, TransactionWithUser, SuperAdminUserStats, 
  SuperAdminBillingStats, PaginatedResponse, PaginatedRequest, TransactionStatus, ActivatedDevice, LicenseAccessLog, ProjectWithLicenses, PackageBillingStats,
  MailketingSettings, EmailTemplatesConfig, WhatsappSettings
} from '../types';

// Helper: Handle RLS Error
const handleRLSError = (error: any) => {
    let msg = "Terjadi kesalahan.";
    if (error && typeof error === 'object' && error.message) msg = error.message;
    else if (typeof error === 'string') msg = error;

    console.error("API Service Error:", msg, error);

    if (msg.toLowerCase().includes('infinite recursion')) {
        throw new Error("⚠️ KRITIKAL: Database Recursion Error. Jalankan Script SQL Perbaikan V8.3.");
    }
    if (msg.toLowerCase().includes('row-level security policy') || msg.toLowerCase().includes('violates row-level security')) {
        throw new Error("⛔ Akses Ditolak: Anda tidak memiliki izin. Silakan jalankan script 'fix_system_config.sql' di database.");
    }
    if (msg.toLowerCase().includes('not authenticated') || msg.toLowerCase().includes('jwt expired')) {
        throw new Error("Sesi berakhir.");
    }
    throw new Error(msg);
};

export const apiService = {
  getProfile: async (): Promise<Profile> => {
    try {
        // 1. Ambil Session User dari Auth Supabase
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user;

        if (!user) throw new Error("Not authenticated");

        // 2. Coba ambil profile dari Database via RPC
        // RPC get_my_profile akan mencoba membuat profile jika belum ada (Lazy Create)
        // Namun kita sudah menambahkan Trigger di SQL untuk keandalan lebih tinggi
        try {
            const { data: rpcData, error: rpcError } = await supabase.rpc('get_my_profile');
            
            if (!rpcError && rpcData) {
                return rpcData as Profile;
            }
            console.warn("RPC get_my_profile warning:", rpcError?.message);
        } catch (rpcCrash) {
            console.warn("RPC skipped (Network/Timeout):", rpcCrash);
        }

        // 3. FALLBACK (PLAN B)
        // Jika Database profile belum siap/error, JANGAN LEMPAR ERROR.
        // Kembalikan objek profile sementara berdasarkan data login Auth.
        // Ini mencegah Redirect Loop (Login -> Error -> Login).
        console.log("Menggunakan Profile Fallback (Mode Aman) agar user tetap bisa login.");
        
        return {
            id: user.id,
            email: user.email || "",
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
            is_super_admin: false, 
            quota_limit: 0, 
            quota_used: 0,
            project_limit: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        } as Profile;

    } catch (error) {
        console.error("Critical Profile Load Error", error);
        throw error;
    }
  },

  getDashboardStats: async (): Promise<any> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { stats: null, recentLicenses: [] };
        
        const profile = await apiService.getProfile();
        
        const results = await Promise.allSettled([
            supabase.from('projects').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
            supabase.from('projects').select('id').eq('owner_id', user.id)
        ]);

        const projectsRes = results[0].status === 'fulfilled' ? results[0].value : { count: 0 };
        const projectIdsRes = results[1].status === 'fulfilled' ? results[1].value : { data: [] };

        const totalProjects = projectsRes.count ?? 0;
        const projectIds = projectIdsRes.data ? projectIdsRes.data.map((p: any) => p.id) : [];

        let totalLicenses = 0;
        let activeLicenses = 0;
        let recentLicensesData: any[] = [];

        if (projectIds.length > 0) {
            const licenseResults = await Promise.allSettled([
                supabase.from('licenses').select('id', { count: 'exact', head: true }).in('project_id', projectIds),
                supabase.from('licenses').select('id', { count: 'exact', head: true }).in('project_id', projectIds).eq('status', 'active'),
                supabase.from('licenses').select('*, projects(name)').in('project_id', projectIds).order('created_at', { ascending: false }).limit(5)
            ]);
            
            const getRes = (res: PromiseSettledResult<any>) => res.status === 'fulfilled' ? res.value : { count: 0, data: [] };
            totalLicenses = getRes(licenseResults[0]).count ?? 0;
            activeLicenses = getRes(licenseResults[1]).count ?? 0;
            recentLicensesData = getRes(licenseResults[2]).data ?? [];
        }

        return {
          stats: {
            quotaUsed: profile.quota_used || 0,
            quotaLimit: profile.quota_limit || 0,
            quotaAvailable: (profile.quota_limit || 0) - (profile.quota_used || 0),
            totalProjects: totalProjects,
            totalLicenses: totalLicenses,
            activeLicenses: activeLicenses,
          },
          recentLicenses: recentLicensesData,
        };
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        return { 
            stats: { quotaUsed: 0, quotaLimit: 0, quotaAvailable: 0, totalProjects: 0, totalLicenses: 0, activeLicenses: 0 }, 
            recentLicenses: [] 
        }; 
    }
  },

  getProjects: async (): Promise<Project[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    const { data, error } = await supabase.from('projects').select('*').eq('owner_id', user.id).order('created_at', { ascending: false });
    if (error) handleRLSError(error);
    return data || [];
  },

  getProjectById: async (id: string): Promise<ProjectWithLicenses> => {
    try {
        const { data: project, error: projectError } = await supabase.from('projects').select('*').eq('id', id).single();
        if (projectError) throw projectError;
        
        const { data: licenses, error: licensesError } = await supabase.from('licenses').select('*').eq('project_id', id).order('created_at', { ascending: false });
        if (licensesError) throw licensesError;

        return { ...project, licenses: licenses || [] };
    } catch (error) {
        handleRLSError(error);
        throw error;
    }
  },

  createProject: async (data: Omit<Project, 'id' | 'owner_id' | 'created_at' | 'updated_at'>): Promise<Project> => {
     const { data: { user } } = await supabase.auth.getUser();
     if (!user) throw new Error("Not authenticated");
    
     const { data: newProject, error } = await supabase.from('projects').insert({ ...data, owner_id: user.id }).select().single();
     if (error) handleRLSError(error);
     return newProject;
  },
  
  updateProject: async (projectId: string, data: Partial<Pick<Project, 'name' | 'description' | 'app_link' | 'encrypted_source_code' | 'webhook_url' | 'max_devices'>>): Promise<Project> => {
    const { data: updatedProject, error } = await supabase.from('projects').update(data).eq('id', projectId).select().single();
    if (error) handleRLSError(error);
    return updatedProject;
  },

  getLicenses: async (): Promise<License[]> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");
        
        const { data, error } = await supabase
            .from('licenses')
            .select('*, projects!inner(owner_id)')
            .eq('projects.owner_id', user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        handleRLSError(error);
        return [];
    }
  },
  
  createLicense: async (data: GenerateLicenseRequest, quantity: number = 1): Promise<License[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { error: rpcError } = await supabase.rpc('create_licenses_and_update_quota', {
        p_user_id: user.id,
        p_project_id: data.projectId,
        p_quantity: quantity,
        p_format_type: data.formatType,
        p_client_name: quantity === 1 ? data.clientName : null,
        p_client_email: quantity === 1 ? data.clientEmail : null
    });

    if (rpcError) handleRLSError(rpcError);

    const { data: newLicenses, error: fetchError } = await supabase.from('licenses')
      .select('*')
      .eq('project_id', data.projectId)
      .order('created_at', { ascending: false })
      .limit(quantity);
      
    if (fetchError) throw fetchError;
    return newLicenses || [];
  },
  
  updateLicense: async (licenseId: string, data: Partial<Pick<License, 'client_name' | 'client_email' | 'license_key'>>): Promise<License> => {
     const { data: updatedLicense, error } = await supabase.from('licenses').update(data).eq('id', licenseId).select().single();
     if (error) handleRLSError(error);
     return updatedLicense;
  },

  updateLicenseStatus: async (licenseId: string, status: LicenseStatus): Promise<License> => {
     const { data: updatedLicense, error } = await supabase.from('licenses').update({ status }).eq('id', licenseId).select().single();
     if (error) handleRLSError(error);
     return updatedLicense;
  },
  
  deleteLicense: async (licenseId: string): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const { error } = await supabase.rpc('delete_license_and_refund_quota', { p_license_id: licenseId, p_user_id: user.id });
    if(error) handleRLSError(error);
  },

  getTransactions: async (): Promise<Transaction[]> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");
        const { data, error } = await supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    } catch (error) {
        handleRLSError(error);
        return [];
    }
  },

  createTopUp: async (pkg: TopUpPackage): Promise<Transaction> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const { data: newTx, error } = await supabase.from('transactions').insert({
          user_id: user.id,
          package_name: pkg.name,
          amount: pkg.price,
          licenses_added: pkg.credits,
          status: 'success', 
          payment_gateway: 'manual',
          paid_at: new Date().toISOString(),
      }).select().single();

      if (error) handleRLSError(error);

      const { error: rpcError } = await supabase.rpc('add_quota_balance', { p_user_id: user.id, p_amount: pkg.credits });
      if (rpcError) handleRLSError(rpcError);

      return newTx;
  },
  
  getActivatedDevices: async (licenseId: string): Promise<ActivatedDevice[]> => {
    try {
        const { data, error } = await supabase
            .from('activated_devices')
            .select('*')
            .eq('license_id', licenseId)
            .order('activated_at', { ascending: false });
            
        if (error) {
            if (error.message.includes('relation "public.activated_devices" does not exist')) return [];
            throw error;
        }
        return data || [];
    } catch (error) {
        handleRLSError(error);
        return [];
    }
  },

  deregisterDevice: async (deviceId: string): Promise<void> => {
    const { error } = await supabase.from('activated_devices').delete().eq('id', deviceId);
    if (error) handleRLSError(error);
  },
  
  getLicenseAccessLogs: async (licenseId: string): Promise<LicenseAccessLog[]> => {
    try {
        const { data, error } = await supabase
            .from('license_access_logs')
            .select('*')
            .eq('license_id', licenseId)
            .order('accessed_at', { ascending: false })
            .limit(50); 
            
        if (error) return [];
        return data || [];
    } catch (error) {
        console.error("Failed to fetch logs:", error);
        return [];
    }
  },

  getSuperAdminUserStats: async (): Promise<SuperAdminUserStats> => {
    try {
        const results = await Promise.allSettled([
            supabase.from('projects').select('owner_id', { count: 'exact' }),
            supabase.from('licenses').select('id', { count: 'exact', head: true }),
            supabase.from('licenses').select('id', { count: 'exact', head: true }).eq('status', 'active'),
            supabase.from('transactions').select('user_id, licenses_added').eq('status', 'success')
        ]);

        const getRes = (res: PromiseSettledResult<any>, def: any = {}) => res.status === 'fulfilled' ? res.value : { ...def, error: res.reason };

        const projectsRes = getRes(results[0], { count: 0, data: [] });
        const licensesRes = getRes(results[1], { count: 0 });
        const activeRes = getRes(results[2], { count: 0 });
        const txRes = getRes(results[3], { data: [] });

        const quotaPurchased = txRes.data?.reduce((sum: number, tx: any) => sum + tx.licenses_added, 0) || 0;
        const projectUserCount = new Set(projectsRes.data?.map((p: any) => p.owner_id)).size;
        const transactionUserCount = new Set(txRes.data?.map((tx: any) => tx.user_id)).size;

        return {
        totalProjects: { count: projectsRes.count || 0, userCount: projectUserCount },
        licensesGenerated: { count: licensesRes.count || 0, quotaPurchased: quotaPurchased },
        activeLicenses: { count: activeRes.count || 0, totalGenerated: licensesRes.count || 0 },
        totalQuotaPurchased: { credits: quotaPurchased, userCount: transactionUserCount },
        };
    } catch (error) {
        handleRLSError(error);
        return {
            totalProjects: { count: 0, userCount: 0 },
            licensesGenerated: { count: 0, quotaPurchased: 0 },
            activeLicenses: { count: 0, totalGenerated: 0 },
            totalQuotaPurchased: { credits: 0, userCount: 0 },
        };
    }
  },

  getAllUsersWithStats: async (params: PaginatedRequest): Promise<PaginatedResponse<ProfileWithStats>> => {
    try {
        const page = params.page || 1;
        const limit = params.limit || 10;
        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let usersQuery = supabase.from('profiles').select('*', { count: 'exact' });
        if (params.searchTerm) {
            usersQuery = usersQuery.or(`full_name.ilike.%${params.searchTerm}%,email.ilike.%${params.searchTerm}%`);
        }
        const { data: users, error: usersError, count: totalCount } = await usersQuery.range(from, to);
        if (usersError) throw usersError;
        if (!users || users.length === 0) {
            return { data: [], total: 0, totalPages: 0, currentPage: 1 };
        }

        const userIds = users.map(u => u.id);
        
        const { data: userRoles } = await supabase.from('user_roles').select('user_id, role').in('user_id', userIds);

        const [
        { data: projects },
        { data: transactions }
        ] = await Promise.all([
        supabase.from('projects').select('id, owner_id').in('owner_id', userIds),
        supabase.from('transactions').select('user_id, package_name').eq('status', 'success').in('user_id', userIds)
        ]);

        const projectIds = projects?.map(p => p.id) || [];
        let licenses: { project_id: string }[] = [];
        if (projectIds.length > 0) {
            const { data: licenseData } = await supabase.from('licenses').select('project_id').in('project_id', projectIds);
            licenses = licenseData || [];
        }

        const dataWithStats: ProfileWithStats[] = users.map(user => {
        const userProjects = projects?.filter(p => p.owner_id === user.id) || [];
        const userProjectIds = userProjects.map(p => p.id);
        const userTransactions = transactions?.filter(t => t.user_id === user.id) || [];
        const isAdmin = userRoles?.find(r => r.user_id === user.id)?.role === 'superadmin';
        
        return {
            ...user,
            is_super_admin: !!isAdmin, 
            projectCount: userProjects.length,
            licenseCount: licenses.filter(l => userProjectIds.includes(l.project_id)).length,
            starter_pack_orders: userTransactions.filter(t => t.package_name.includes('Starter')).length,
            growth_plan_orders: userTransactions.filter(t => t.package_name.includes('Growth')).length,
            pro_tier_orders: userTransactions.filter(t => t.package_name.includes('Pro')).length,
        };
        });

        return {
        data: dataWithStats,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit),
        currentPage: page,
        };
    } catch(error) {
        handleRLSError(error);
        return { data: [], total: 0, totalPages: 0, currentPage: 1 };
    }
  },

  updateUserByAdmin: async (userId: string, data: Partial<Pick<Profile, 'full_name' | 'quota_limit' | 'project_limit'>>): Promise<Profile> => {
    try {
        const { data: updatedUser, error } = await supabase.from('profiles').update(data).eq('id', userId).select().single();
        if (error) throw error;
        return { ...updatedUser, is_super_admin: false } as Profile; 
    } catch (error) {
        handleRLSError(error);
        throw error;
    }
  },

  deleteUserByAdmin: async (userId: string): Promise<void> => {
    try {
        const { error } = await supabase.from('profiles').delete().eq('id', userId);
        if (error) throw error;
        await supabase.from('user_roles').delete().eq('user_id', userId);
    } catch (error) {
        handleRLSError(error);
    }
  },

  sendPasswordResetLink: async (userId: string): Promise<{ email: string }> => {
    try {
        const { data: profile } = await supabase.from('profiles').select('email').eq('id', userId).single();
        if (!profile) throw new Error("User not found.");
        const { error } = await supabase.auth.resetPasswordForEmail(profile.email);
        if (error) throw error;
        return { email: profile.email };
    } catch(error) {
        handleRLSError(error);
        throw error;
    }
  },

  getSuperAdminBillingStats: async (dateRange: { start: Date, end: Date }): Promise<SuperAdminBillingStats> => {
    const fetchStatsForPackage = async (packageName?: string): Promise<PackageBillingStats> => {
        let successQuery = supabase.from('transactions').select('amount').eq('status', 'success');
        let totalQuery = supabase.from('transactions').select('id', { count: 'exact', head: true });
        if (packageName) {
            successQuery = successQuery.ilike('package_name', `%${packageName}%`);
            totalQuery = totalQuery.ilike('package_name', `%${packageName}%`);
        }
        successQuery = successQuery.gte('paid_at', dateRange.start.toISOString()).lte('paid_at', dateRange.end.toISOString());
        totalQuery = totalQuery.gte('created_at', dateRange.start.toISOString()).lte('created_at', dateRange.end.toISOString());

        const [{ data: successData }, { count: totalCount }] = await Promise.all([successQuery, totalQuery]);
        
        const revenue = successData?.reduce((sum, tx) => sum + tx.amount, 0) || 0;
        return { revenue, successCount: successData?.length || 0, totalCount: totalCount || 0 };
    };
    
    try {
        const [totalRevenue, starterPack, growthPlan, proTier] = await Promise.all([
            fetchStatsForPackage(), fetchStatsForPackage('Starter'), fetchStatsForPackage('Growth'), fetchStatsForPackage('Pro'),
        ]);
        return { totalRevenue, starterPack, growthPlan, proTier };
    } catch (error) {
        handleRLSError(error);
        throw error;
    }
  },
  
  getAllTransactionsWithUsers: async (params: PaginatedRequest): Promise<PaginatedResponse<TransactionWithUser>> => {
    try {
        const page = params.page || 1;
        const limit = params.limit || 10;
        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase.from('transactions').select('*, profiles!inner(full_name, email)', { count: 'exact' });
        if (params.searchTerm) {
            query = query.or(`package_name.ilike.%${params.searchTerm}%,profiles.full_name.ilike.%${params.searchTerm}%,profiles.email.ilike.%${params.searchTerm}%`);
        }

        const { data, error, count } = await query.order('created_at', { ascending: false }).range(from, to);
        if (error) throw error;
        
        const formattedData: TransactionWithUser[] = data.map((tx: any) => ({
        ...tx, user_full_name: tx.profiles.full_name, user_email: tx.profiles.email,
        }));

        return { data: formattedData, total: count || 0, totalPages: Math.ceil((count || 0) / limit), currentPage: page };
    } catch(error) {
        handleRLSError(error);
        return { data: [], total: 0, totalPages: 0, currentPage: 1 };
    }
  },

  updateTransactionStatusByAdmin: async (transactionId: string, status: TransactionStatus): Promise<Transaction> => {
    try {
        const { data: updatedTx, error } = await supabase.from('transactions').update({ status }).eq('id', transactionId).select().single();
        if (error) throw error;
        return updatedTx;
    } catch (error) {
        handleRLSError(error);
        throw error;
    }
  },

  // --- System Configuration Methods ---
  getSystemConfig: async (key: string): Promise<any> => {
    try {
      const { data, error } = await supabase.from('system_config').select('value').eq('key', key).single();
      if (error) {
        if (error.code === 'PGRST116') return null;
        console.warn("Error fetching system config:", error);
        return null; 
      }
      return data.value;
    } catch (error) {
      console.warn("System Config fetch error:", error);
      return null;
    }
  },

  saveSystemConfig: async (key: string, value: any): Promise<void> => {
    try {
      const { error } = await supabase.from('system_config').upsert({ key, value });
      if (error) {
          if (error.message.includes('relation "public.system_config" does not exist')) {
             console.error("Missing system_config table. Please run migration.");
             throw new Error("Database table missing: system_config");
          }
          throw error;
      }
    } catch (error) {
      handleRLSError(error);
      throw error;
    }
  },

  testWhatsappMessage: async (testNumber: string): Promise<void> => {
    const settings: WhatsappSettings = await apiService.getSystemConfig('whatsapp_settings');
    if (!settings || !settings.api_key || !settings.api_url) {
        throw new Error("WhatsApp API settings are not configured. Please save settings first.");
    }

    const payload = {
        token: settings.api_key,
        number: testNumber,
        message: 'This is a test message from CanvasLock.',
    };

    try {
        const response = await fetch(settings.api_url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        const responseText = await response.text();
        
        if (!response.ok) {
            throw new Error(`Gateway Error (${response.status}): ${responseText}`);
        }
        
        console.log("WhatsApp API Response:", responseText);
    } catch (error) {
        console.error("WhatsApp Integration Error:", error);
        
        let errorMessage = error instanceof Error ? error.message : "Failed to connect to WhatsApp Gateway";
        if (errorMessage.includes("Failed to fetch")) {
            // DETEKSI ERROR CORS DI SINI
            errorMessage = "CORS Error (Browser Security): The WhatsApp Gateway API blocked the request from this browser preview. This is expected behavior in a pure frontend environment. The settings are SAVED correctly, but testing sending requires a backend proxy.";
        }
        
        throw new Error(errorMessage);
    }
  },

  testMailketingEmail: async (recipientEmail: string): Promise<void> => {
    const settings: MailketingSettings = await apiService.getSystemConfig('mailketing_settings');
    if (!settings || !settings.api_token) {
        throw new Error("Mailketing API settings are not configured. Please save settings first.");
    }

    const params = new URLSearchParams();
    params.append('api_token', settings.api_token);
    params.append('from_name', settings.from_name || 'CanvasLock');
    params.append('from_email', settings.from_email);
    params.append('recipient', recipientEmail);
    params.append('subject', 'Test Email from CanvasLock');
    params.append('content', 'This is a test email sent via Mailketing API integration.');

    try {
        const response = await fetch('https://api.mailketing.co.id/api/v1/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params
        });

        const responseText = await response.text();
        
        if (!response.ok) {
             throw new Error(`Gateway Error (${response.status}): ${responseText}`);
        }

        try {
            const json = JSON.parse(responseText);
            if (json.status !== 'success') {
                 throw new Error(`Mailketing Error: ${json.response || 'Unknown error'}`);
            }
        } catch (e) {
            if(!responseText.toLowerCase().includes('success')) {
                console.warn("Mailketing non-JSON response:", responseText);
            }
        }
        
        console.log("Mailketing API Response:", responseText);

    } catch (error) {
        console.error("Mailketing Integration Error:", error);
        let errorMessage = error instanceof Error ? error.message : "Failed to connect to Mailketing Gateway";
        if (errorMessage.includes("Failed to fetch")) {
             // DETEKSI ERROR CORS DI SINI
            errorMessage = "CORS Error (Browser Security): The Mailketing API blocked the request from this browser preview. This is expected behavior in a pure frontend environment. The settings are SAVED correctly, but testing sending requires a backend proxy.";
        }
        throw new Error(errorMessage);
    }
  }
};
