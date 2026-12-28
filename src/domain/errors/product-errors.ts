export class ProductNameConflictError extends Error {
  constructor() {
    super('A product with this name already exists in the selected subcategory.');
    this.name = 'ProductNameConflictError';
  }
}

export class ProductSubcategoryNotFoundError extends Error {
  constructor() {
    super('The selected subcategory does not exist.');
    this.name = 'ProductSubcategoryNotFoundError';
  }
}
