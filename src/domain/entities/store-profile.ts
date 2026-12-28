export interface StoreProfile {
  readonly id: string;
  readonly storeName: string;
  readonly logoPath: string | null;
  readonly heroTitle: string | null;
  readonly heroDescription: string | null;
  readonly heroImagePath: string | null;
  readonly whatsappNumber: string | null;
  readonly instagramUrl: string | null;
  readonly facebookUrl: string | null;
  readonly currencyCode: string;
  readonly updatedAt: string;
}

export interface StoreProfileChanges {
  readonly storeName: string;
  readonly logoPath: string | null;
  readonly heroTitle: string | null;
  readonly heroDescription: string | null;
  readonly heroImagePath: string | null;
  readonly whatsappNumber: string | null;
  readonly instagramUrl: string | null;
  readonly facebookUrl: string | null;
  readonly currencyCode: string;
}
