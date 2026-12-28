export class MainCategoryInUseError extends Error {
  constructor() {
    super('Main category still has associated subcategories.');
    this.name = 'MainCategoryInUseError';
  }
}
