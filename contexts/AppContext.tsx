import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  StrategicGoal,
  ProjectActivity,
  Task,
  ProcurementItem,
  ProcurementProduct,
  Supplier,
  AppSettings,
} from '@/lib/types';
import {
  loadGoals,
  loadActivities,
  loadTasks,
  loadProcurement,
  loadProducts,
  loadSuppliers,
  loadSettings,
  saveSettings,
  addGoal as storageAddGoal,
  updateGoal as storageUpdateGoal,
  deleteGoal as storageDeleteGoal,
  addActivity as storageAddActivity,
  updateActivity as storageUpdateActivity,
  deleteActivity as storageDeleteActivity,
  addTask as storageAddTask,
  updateTask as storageUpdateTask,
  deleteTask as storageDeleteTask,
  addProduct as storageAddProduct,
  updateProduct as storageUpdateProduct,
  deleteProduct as storageDeleteProduct,
  addSupplier as storageAddSupplier,
  updateSupplier as storageUpdateSupplier,
  deleteSupplier as storageDeleteSupplier,
} from '@/lib/storage';

interface AppContextValue {
  // Data
  goals: StrategicGoal[];
  activities: ProjectActivity[];
  tasks: Task[];
  procurement: ProcurementItem[];
  products: ProcurementProduct[];
  suppliers: Supplier[];
  settings: AppSettings;
  isLoading: boolean;

  // Goals CRUD
  addGoal: (goal: StrategicGoal) => Promise<void>;
  updateGoal: (goal: StrategicGoal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  // Activities CRUD
  addActivity: (activity: ProjectActivity) => Promise<void>;
  updateActivity: (activity: ProjectActivity) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;

  // Tasks CRUD
  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Products CRUD
  addProduct: (product: ProcurementProduct) => Promise<void>;
  updateProduct: (product: ProcurementProduct) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Suppliers CRUD
  addSupplier: (supplier: Supplier) => Promise<void>;
  updateSupplier: (supplier: Supplier) => Promise<void>;
  deleteSupplier: (id: string) => Promise<void>;

  // Settings
  updateSettings: (settings: AppSettings) => Promise<void>;

  // Helpers
  getGoalById: (id: string) => StrategicGoal | undefined;
  getActivitiesForGoal: (goalId: string) => ProjectActivity[];
  getTasksForActivity: (activityId: string) => Task[];
  getSubtasks: (parentTaskId: string) => Task[];
  getRootTasksForActivity: (activityId: string) => Task[];
  getSuppliersForProduct: (productId: string) => Supplier[];
  getBestSupplierForProduct: (productId: string) => Supplier | undefined;
  getGoalProgress: (goalId: string) => number;
  getTotalDistanceForGoal: (goalId: string) => number;
  getTotalCostForGoal: (goalId: string) => number;

  // Reload
  reloadData: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  language: 'en',
  travelRatePerKm: 500,
  currency: 'MGA',
};

const AppContext = createContext<AppContextValue>({
  goals: [],
  activities: [],
  tasks: [],
  procurement: [],
  products: [],
  suppliers: [],
  settings: defaultSettings,
  isLoading: true,
  addGoal: async () => {},
  updateGoal: async () => {},
  deleteGoal: async () => {},
  addActivity: async () => {},
  updateActivity: async () => {},
  deleteActivity: async () => {},
  addTask: async () => {},
  updateTask: async () => {},
  deleteTask: async () => {},
  addProduct: async () => {},
  updateProduct: async () => {},
  deleteProduct: async () => {},
  addSupplier: async () => {},
  updateSupplier: async () => {},
  deleteSupplier: async () => {},
  updateSettings: async () => {},
  getGoalById: () => undefined,
  getActivitiesForGoal: () => [],
  getTasksForActivity: () => [],
  getSubtasks: () => [],
  getRootTasksForActivity: () => [],
  getSuppliersForProduct: () => [],
  getBestSupplierForProduct: () => undefined,
  getGoalProgress: () => 0,
  getTotalDistanceForGoal: () => 0,
  getTotalCostForGoal: () => 0,
  reloadData: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<StrategicGoal[]>([]);
  const [activities, setActivities] = useState<ProjectActivity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [procurement, setProcurement] = useState<ProcurementItem[]>([]);
  const [products, setProducts] = useState<ProcurementProduct[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  const reloadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [g, a, t, p, pr, su, s] = await Promise.all([
        loadGoals(),
        loadActivities(),
        loadTasks(),
        loadProcurement(),
        loadProducts(),
        loadSuppliers(),
        loadSettings(),
      ]);
      setGoals(g);
      setActivities(a);
      setTasks(t);
      setProcurement(p);
      setProducts(pr);
      setSuppliers(su);
      setSettings(s);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  // Goals
  const addGoal = useCallback(async (goal: StrategicGoal) => {
    await storageAddGoal(goal);
    setGoals((prev) => [goal, ...prev]);
  }, []);

  const updateGoal = useCallback(async (goal: StrategicGoal) => {
    await storageUpdateGoal(goal);
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    await storageDeleteGoal(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    setActivities((prev) => prev.filter((a) => a.goalId !== id));
  }, []);

  // Activities
  const addActivity = useCallback(async (activity: ProjectActivity) => {
    await storageAddActivity(activity);
    setActivities((prev) => [activity, ...prev]);
  }, []);

  const updateActivity = useCallback(async (activity: ProjectActivity) => {
    await storageUpdateActivity(activity);
    setActivities((prev) => prev.map((a) => (a.id === activity.id ? activity : a)));
  }, []);

  const deleteActivity = useCallback(async (id: string) => {
    await storageDeleteActivity(id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    setTasks((prev) => prev.filter((t) => t.activityId !== id));
  }, []);

  // Tasks
  const addTask = useCallback(async (task: Task) => {
    await storageAddTask(task);
    setTasks((prev) => [task, ...prev]);
  }, []);

  const updateTask = useCallback(async (task: Task) => {
    await storageUpdateTask(task);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    // Get all descendant IDs
    const collectDescendants = (parentId: string, allTasks: Task[]): string[] => {
      const children = allTasks.filter((t) => t.parentTaskId === parentId);
      let ids = [parentId];
      children.forEach((child) => {
        ids = [...ids, ...collectDescendants(child.id, allTasks)];
      });
      return ids;
    };
    await storageDeleteTask(id);
    setTasks((prev) => {
      const idsToRemove = new Set(collectDescendants(id, prev));
      return prev.filter((t) => !idsToRemove.has(t.id));
    });
  }, []);

  // Products
  const addProduct = useCallback(async (product: ProcurementProduct) => {
    await storageAddProduct(product);
    setProducts((prev) => [product, ...prev]);
  }, []);

  const updateProduct = useCallback(async (product: ProcurementProduct) => {
    await storageUpdateProduct(product);
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await storageDeleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSuppliers((prev) => prev.filter((s) => s.productId !== id));
  }, []);

  // Suppliers
  const addSupplier = useCallback(async (supplier: Supplier) => {
    await storageAddSupplier(supplier);
    setSuppliers((prev) => [supplier, ...prev]);
  }, []);

  const updateSupplier = useCallback(async (supplier: Supplier) => {
    await storageUpdateSupplier(supplier);
    setSuppliers((prev) => prev.map((s) => (s.id === supplier.id ? supplier : s)));
  }, []);

  const deleteSupplier = useCallback(async (id: string) => {
    await storageDeleteSupplier(id);
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Settings
  const updateSettings = useCallback(async (s: AppSettings) => {
    await saveSettings(s);
    setSettings(s);
  }, []);

  // Helpers
  const getGoalById = useCallback(
    (id: string) => goals.find((g) => g.id === id),
    [goals]
  );

  const getActivitiesForGoal = useCallback(
    (goalId: string) => activities.filter((a) => a.goalId === goalId),
    [activities]
  );

  const getTasksForActivity = useCallback(
    (activityId: string) => tasks.filter((t) => t.activityId === activityId),
    [tasks]
  );

  const getSubtasks = useCallback(
    (parentTaskId: string) => tasks.filter((t) => t.parentTaskId === parentTaskId),
    [tasks]
  );

  const getRootTasksForActivity = useCallback(
    (activityId: string) =>
      tasks.filter((t) => t.activityId === activityId && !t.parentTaskId),
    [tasks]
  );

  const getSuppliersForProduct = useCallback(
    (productId: string) => {
      const productSuppliers = suppliers.filter((s) => s.productId === productId);
      // Sort by price ascending (price intelligence)
      return productSuppliers.sort((a, b) => a.identifiedUnitPrice - b.identifiedUnitPrice);
    },
    [suppliers]
  );

  const getBestSupplierForProduct = useCallback(
    (productId: string) => {
      const sorted = getSuppliersForProduct(productId);
      return sorted.length > 0 ? sorted[0] : undefined;
    },
    [getSuppliersForProduct]
  );

  const getGoalProgress = useCallback(
    (goalId: string): number => {
      const goalActivities = activities.filter((a) => a.goalId === goalId);
      if (goalActivities.length === 0) {
        const goal = goals.find((g) => g.id === goalId);
        if (!goal) return 0;
        switch (goal.status) {
          case 'planned': return 0;
          case 'in_progress': return 30;
          case 'achieved': return 100;
          case 'on_hold': return 10;
          default: return 0;
        }
      }
      const completed = goalActivities.filter(
        (a) => a.status === 'completed'
      ).length;
      return Math.round((completed / goalActivities.length) * 100);
    },
    [goals, activities]
  );

  const getTotalDistanceForGoal = useCallback(
    (goalId: string): number => {
      return activities
        .filter((a) => a.goalId === goalId)
        .reduce((sum, a) => sum + (a.estimatedDistance || 0), 0);
    },
    [activities]
  );

  const getTotalCostForGoal = useCallback(
    (goalId: string): number => {
      const totalDistance = getTotalDistanceForGoal(goalId);
      return totalDistance * settings.travelRatePerKm;
    },
    [getTotalDistanceForGoal, settings.travelRatePerKm]
  );

  return (
    <AppContext.Provider
      value={{
        goals,
        activities,
        tasks,
        procurement,
        products,
        suppliers,
        settings,
        isLoading,
        addGoal,
        updateGoal,
        deleteGoal,
        addActivity,
        updateActivity,
        deleteActivity,
        addTask,
        updateTask,
        deleteTask,
        addProduct,
        updateProduct,
        deleteProduct,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        updateSettings,
        getGoalById,
        getActivitiesForGoal,
        getTasksForActivity,
        getSubtasks,
        getRootTasksForActivity,
        getSuppliersForProduct,
        getBestSupplierForProduct,
        getGoalProgress,
        getTotalDistanceForGoal,
        getTotalCostForGoal,
        reloadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
