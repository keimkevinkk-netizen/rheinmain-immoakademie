export function normalizeModule(module) {
  return {
    version: module.version || '1.0.0',
    tags: module.tags || [],
    category: module.category || 'immobilienwissen',
    status: module.status || 'active',
    ...module,
  };
}
