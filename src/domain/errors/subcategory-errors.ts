export class SubcategoryNameConflictError extends Error {
  constructor() {
    super('A subcategory with this name already exists in the selected main category.');
    this.name = 'SubcategoryNameConflictError';
  }
}

export class SubcategoryParentNotFoundError extends Error {
  constructor() {
    super('The selected main category does not exist.');
    this.name = 'SubcategoryParentNotFoundError';
  }
}

export class SubcategoryInUseError extends Error {
  constructor() {
    super('Subcategory still has associated products.');
    this.name = 'SubcategoryInUseError';
  }
}
