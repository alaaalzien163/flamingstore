export interface MainCategory {
  readonly id: string;
  readonly name: string;
  readonly imagePath: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface NewMainCategory {
  readonly name: string;
  readonly imagePath: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface MainCategoryChanges {
  readonly name?: string;
  readonly imagePath?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}
