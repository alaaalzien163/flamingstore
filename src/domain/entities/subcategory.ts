export interface Subcategory {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly name: string;
  readonly imagePath: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface NewSubcategory {
  readonly mainCategoryId: string;
  readonly name: string;
  readonly imagePath: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface SubcategoryChanges {
  readonly mainCategoryId?: string;
  readonly name?: string;
  readonly imagePath?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}
