import { createClient } from '@supabase/supabase-js';
import { mockCategories, mockProducts } from '@/data/mockData';
import { Product, Category } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isConfigured && process.env.NODE_ENV === 'development') {
  console.warn('⚠️ Supabase credentials missing. Local mock data will be used as fallback.');
}

// Actual Supabase client
const realSupabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        transport: typeof window === 'undefined' ? require('ws') : undefined,
      }
    })
  : null;

// In-memory data store for local mockup fallback (allows mimicking inserts/updates/deletes locally!)
let localProducts: Product[] = [...mockProducts];
let localCategories: Category[] = [...mockCategories];

// Mock client implementation matching supabase-js syntax
const mockSupabase = {
  auth: {
    onAuthStateChange: (callback: any) => {
      // Return a dummy unsubscribe function
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    getSession: async () => {
      // In mock mode, we can simulate an active session if we want, or no session.
      // We will default to no session, but in /login we will mock a successful login.
      const localToken = typeof window !== 'undefined' ? localStorage.getItem('sarcarnico_mock_session') : null;
      if (localToken) {
        return { data: { session: { user: { id: 'mock-admin', email: 'admin@sarcarnico.cl' } } }, error: null };
      }
      return { data: { session: null }, error: null };
    },
    getUser: async () => {
      const localToken = typeof window !== 'undefined' ? localStorage.getItem('sarcarnico_mock_session') : null;
      if (localToken) {
        return { data: { user: { id: 'mock-admin', email: 'admin@sarcarnico.cl' } }, error: null };
      }
      return { data: { user: null }, error: null };
    },
    signInWithPassword: async ({ email, password }: any) => {
      if (email === 'admin@sarcarnico.cl' && password === 'admin123') {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sarcarnico_mock_session', 'true');
        }
        return { data: { user: { id: 'mock-admin', email: 'admin@sarcarnico.cl' } }, error: null };
      }
      return { data: { user: null }, error: new Error('Credenciales inválidas. Usa: admin@sarcarnico.cl / admin123') };
    },
    signOut: async () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sarcarnico_mock_session');
      }
      return { error: null };
    },
  },
  from: (table: string) => {
    return {
      select: (columns?: string) => {
        const getData = () => {
          if (table === 'products' || table === 'sarcarnico_products') {
            return localProducts;
          } else {
            return localCategories;
          }
        };

        const builder = {
          data: getData() as any[],
          error: null as any,
          order: function (column: string, { ascending = true } = {}) {
            this.data = [...this.data].sort((a: any, b: any) => {
              if (a[column] < b[column]) return ascending ? -1 : 1;
              if (a[column] > b[column]) return ascending ? 1 : -1;
              return 0;
            });
            return this;
          },
          eq: function (column: string, value: any) {
            this.data = this.data.filter((item: any) => item[column] === value);
            return this;
          },
          // Standard promise resolution
          then: function (resolve: any) {
            resolve({ data: this.data, error: this.error });
            return this;
          },
        };
        return builder;
      },
      insert: async (rows: any[]) => {
        try {
          const newRows = rows.map((row) => ({
            id: `local-${Math.random().toString(36).substr(2, 9)}`,
            created_at: new Date().toISOString(),
            ...row,
          }));

          if (table === 'products' || table === 'sarcarnico_products') {
            localProducts = [...newRows as any[], ...localProducts];
          } else {
            localCategories = [...newRows as any[], ...localCategories];
          }
          return { data: newRows, error: null };
        } catch (err: any) {
          return { data: null, error: err };
        }
      },
      update: (updates: any) => {
        return {
          eq: async (column: string, value: any) => {
            try {
              if (table === 'products' || table === 'sarcarnico_products') {
                localProducts = localProducts.map((p: any) =>
                  p[column] === value ? { ...p, ...updates, updated_at: new Date().toISOString() } : p
                );
              } else {
                localCategories = localCategories.map((c: any) =>
                  c[column] === value ? { ...c, ...updates } : c
                );
              }
              return { data: updates, error: null };
            } catch (err: any) {
              return { data: null, error: err };
            }
          },
        };
      },
      delete: () => {
        return {
          eq: async (column: string, value: any) => {
            try {
              if (table === 'products' || table === 'sarcarnico_products') {
                localProducts = localProducts.filter((p: any) => p[column] !== value);
              } else {
                localCategories = localCategories.filter((c: any) => c[column] !== value);
              }
              return { error: null };
            } catch (err: any) {
              return { error: err };
            }
          },
        };
      },
    };
  },
};

export const supabase = isConfigured ? (realSupabase as any) : mockSupabase;
export const isSupabaseMocked = !isConfigured;
