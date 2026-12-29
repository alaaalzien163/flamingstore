export class ProductSubcategoryNotFoundError extends Error {
  constructor() {
    super('The selected subcategory does not exist.');
    this.name = 'ProductSubcategoryNotFoundError';
  }
}
