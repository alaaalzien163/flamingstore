import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  StoreProfile,
  StoreProfileChanges,
} from '@/domain/entities/store-profile';
import type { StoreProfileRepository } from '@/domain/repositories/store-profile-repository';
import type { Database } from './database.types';
import { createSupabaseQueryError } from './query-error';

type StoreProfileRow = Database['public']['Tables']['store_profile']['Row'];
type StoreProfileUpdate = Database['public']['Tables']['store_profile']['Update'];

const REPOSITORY = 'SupabaseStoreProfileRepository';

function mapStoreProfile(row: StoreProfileRow): StoreProfile {
  return {
    id: row.id,
    storeName: row.store_name,
    logoPath: row.logo_path,
    heroTitle: row.hero_title,
    heroDescription: row.hero_description,
    heroImagePath: row.hero_image_path,
    whatsappNumber: row.whatsapp_number,
    instagramUrl: row.instagram_url,
    facebookUrl: row.facebook_url,
    currencyCode: row.currency_code,
    updatedAt: row.updated_at,
  };
}

/**
 * Access to the store_profile table through the request-scoped Supabase
 * client. Public reads rely on the existing public RLS policies, while writes
 * are attempted only by authenticated admin Server Actions so the existing
 * admin RLS policy can authorize them; no service-role client is used.
 */
export class SupabaseStoreProfileRepository implements StoreProfileRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findCurrent(): Promise<StoreProfile | null> {
    const { data, error, status } = await this.supabase
      .from('store_profile')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findCurrent',
          table: 'store_profile',
          query:
            'select * from store_profile order by updated_at desc limit 1',
          message: 'Store profile lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapStoreProfile(data) : null;
  }

  async update(
    id: string,
    changes: StoreProfileChanges,
  ): Promise<StoreProfile | null> {
    const update: StoreProfileUpdate = {
      store_name: changes.storeName,
      logo_path: changes.logoPath,
      hero_title: changes.heroTitle,
      hero_description: changes.heroDescription,
      hero_image_path: changes.heroImagePath,
      whatsapp_number: changes.whatsappNumber,
      instagram_url: changes.instagramUrl,
      facebook_url: changes.facebookUrl,
      currency_code: changes.currencyCode,
      updated_at: new Date().toISOString(),
    };

    const { data, error, status } = await this.supabase
      .from('store_profile')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'update',
          table: 'store_profile',
          query: 'update store_profile set ... where id = $1 returning *',
          message: 'Store profile update failed',
        },
        error,
        status,
      );
    }

    return data ? mapStoreProfile(data) : null;
  }
}
