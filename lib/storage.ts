import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StrategicGoal,
  ProjectActivity,
  Task,
  ProcurementItem,
  ProcurementProduct,
  Supplier,
  AppSettings,
  AppData,
} from './types';

const KEYS = {
  GOALS: '@orgtier:goals',
  ACTIVITIES: '@orgtier:activities',
  TASKS: '@orgtier:tasks',
  PROCUREMENT: '@orgtier:procurement',
  PRODUCTS: '@orgtier:products',
  SUPPLIERS: '@orgtier:suppliers',
  SETTINGS: '@orgtier:settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  travelRatePerKm: 500,
  currency: 'MGA',
};

// Generic helpers
async function getItem<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage setItem error:', e);
  }
}

// Goals
export async function loadGoals(): Promise<StrategicGoal[]> {
  return getItem<StrategicGoal[]>(KEYS.GOALS, []);
}

export async function saveGoals(goals: StrategicGoal[]): Promise<void> {
  return setItem(KEYS.GOALS, goals);
}

export async function addGoal(goal: StrategicGoal): Promise<void> {
  const goals = await loadGoals();
  goals.unshift(goal);
  await saveGoals(goals);
}

export async function updateGoal(updated: StrategicGoal): Promise<void> {
  const goals = await loadGoals();
  const idx = goals.findIndex((g) => g.id === updated.id);
  if (idx !== -1) {
    goals[idx] = updated;
    await saveGoals(goals);
  }
}

export async function deleteGoal(id: string): Promise<void> {
  const goals = await loadGoals();
  await saveGoals(goals.filter((g) => g.id !== id));
  // Also delete associated activities
  const activities = await loadActivities();
  await saveActivities(activities.filter((a) => a.goalId !== id));
}

// Activities
export async function loadActivities(): Promise<ProjectActivity[]> {
  return getItem<ProjectActivity[]>(KEYS.ACTIVITIES, []);
}

export async function saveActivities(activities: ProjectActivity[]): Promise<void> {
  return setItem(KEYS.ACTIVITIES, activities);
}

export async function addActivity(activity: ProjectActivity): Promise<void> {
  const activities = await loadActivities();
  activities.unshift(activity);
  await saveActivities(activities);
}

export async function updateActivity(updated: ProjectActivity): Promise<void> {
  const activities = await loadActivities();
  const idx = activities.findIndex((a) => a.id === updated.id);
  if (idx !== -1) {
    activities[idx] = updated;
    await saveActivities(activities);
  }
}

export async function deleteActivity(id: string): Promise<void> {
  const activities = await loadActivities();
  await saveActivities(activities.filter((a) => a.id !== id));
  // Also delete associated tasks
  const tasks = await loadTasks();
  await saveTasks(tasks.filter((t) => t.activityId !== id));
}

// Tasks
export async function loadTasks(): Promise<Task[]> {
  return getItem<Task[]>(KEYS.TASKS, []);
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  return setItem(KEYS.TASKS, tasks);
}

export async function addTask(task: Task): Promise<void> {
  const tasks = await loadTasks();
  tasks.unshift(task);
  await saveTasks(tasks);
}

export async function updateTask(updated: Task): Promise<void> {
  const tasks = await loadTasks();
  const idx = tasks.findIndex((t) => t.id === updated.id);
  if (idx !== -1) {
    tasks[idx] = updated;
    await saveTasks(tasks);
  }
}

export async function deleteTask(id: string): Promise<void> {
  const tasks = await loadTasks();
  // Recursively find all child tasks
  const idsToDelete = new Set<string>();
  const collectChildren = (parentId: string) => {
    idsToDelete.add(parentId);
    tasks.filter((t) => t.parentTaskId === parentId).forEach((child) => {
      collectChildren(child.id);
    });
  };
  collectChildren(id);
  await saveTasks(tasks.filter((t) => !idsToDelete.has(t.id)));
}

// Procurement (legacy)
export async function loadProcurement(): Promise<ProcurementItem[]> {
  return getItem<ProcurementItem[]>(KEYS.PROCUREMENT, []);
}

export async function saveProcurement(items: ProcurementItem[]): Promise<void> {
  return setItem(KEYS.PROCUREMENT, items);
}

// Products
export async function loadProducts(): Promise<ProcurementProduct[]> {
  return getItem<ProcurementProduct[]>(KEYS.PRODUCTS, []);
}

export async function saveProducts(products: ProcurementProduct[]): Promise<void> {
  return setItem(KEYS.PRODUCTS, products);
}

export async function addProduct(product: ProcurementProduct): Promise<void> {
  const products = await loadProducts();
  products.unshift(product);
  await saveProducts(products);
}

export async function updateProduct(updated: ProcurementProduct): Promise<void> {
  const products = await loadProducts();
  const idx = products.findIndex((p) => p.id === updated.id);
  if (idx !== -1) {
    products[idx] = updated;
    await saveProducts(products);
  }
}

export async function deleteProduct(id: string): Promise<void> {
  const products = await loadProducts();
  await saveProducts(products.filter((p) => p.id !== id));
  // Also delete associated suppliers
  const suppliers = await loadSuppliers();
  await saveSuppliers(suppliers.filter((s) => s.productId !== id));
}

// Suppliers
export async function loadSuppliers(): Promise<Supplier[]> {
  return getItem<Supplier[]>(KEYS.SUPPLIERS, []);
}

export async function saveSuppliers(suppliers: Supplier[]): Promise<void> {
  return setItem(KEYS.SUPPLIERS, suppliers);
}

export async function addSupplier(supplier: Supplier): Promise<void> {
  const suppliers = await loadSuppliers();
  suppliers.unshift(supplier);
  await saveSuppliers(suppliers);
}

export async function updateSupplier(updated: Supplier): Promise<void> {
  const suppliers = await loadSuppliers();
  const idx = suppliers.findIndex((s) => s.id === updated.id);
  if (idx !== -1) {
    suppliers[idx] = updated;
    await saveSuppliers(suppliers);
  }
}

export async function deleteSupplier(id: string): Promise<void> {
  const suppliers = await loadSuppliers();
  await saveSuppliers(suppliers.filter((s) => s.id !== id));
}

// Settings
export async function loadSettings(): Promise<AppSettings> {
  return getItem<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  return setItem(KEYS.SETTINGS, settings);
}

// Full Export / Import
export async function exportAllData(): Promise<AppData> {
  const [goals, activities, tasks, procurement, products, suppliers, settings] = await Promise.all([
    loadGoals(),
    loadActivities(),
    loadTasks(),
    loadProcurement(),
    loadProducts(),
    loadSuppliers(),
    loadSettings(),
  ]);
  return {
    goals,
    activities,
    tasks,
    procurement,
    products,
    suppliers,
    settings,
    exportedAt: new Date().toISOString(),
  };
}

export async function importAllData(data: AppData): Promise<void> {
  await Promise.all([
    saveGoals(data.goals || []),
    saveActivities(data.activities || []),
    saveTasks(data.tasks || []),
    saveProcurement(data.procurement || []),
    saveProducts(data.products || []),
    saveSuppliers(data.suppliers || []),
    saveSettings(data.settings || DEFAULT_SETTINGS),
  ]);
}
