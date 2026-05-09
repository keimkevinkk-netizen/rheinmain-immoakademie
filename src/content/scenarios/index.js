export function normalizeScenario(scenario, module) {
  return {
    moduleId: scenario.moduleId || module?.id,
    customerState: { trust: 45, skepticism: 55, motivation: 50, urgency: 35, ...(scenario.customerState || {}) },
    tags: scenario.tags || module?.tags || [],
    version: scenario.version || module?.version || '1.0.0',
    ...scenario,
  };
}
