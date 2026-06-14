/**
 * BazaarFlow TypeScript Type Exports
 * Middle East Multi-language ERP System
 */

// Re-export all types from submodules
// Note: inventory.ts re-exports some types that also exist in api.ts
// (Warehouse, Stock, StockMovement, StockStatus, etc.) but with richer definitions.
// We export from inventory.ts last so its definitions take precedence.
export * from './currency';
export * from './vat';
export * from './i18n';
export * from './api';
export * from './inventory';

// Type version for package.json
export const TYPES_VERSION = '1.0.0';
