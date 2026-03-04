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
  AppSettings,
} from '@/lib/types';
import {
  loadGoals,
  saveGoals,
  loadActivities,
  saveActivities,
  loadTasks,
  saveTasks,
  loadProcurement,
  saveProcurement,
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
} from '@/lib/storage';

interface AppContextValue {
  // Data
  goals: StrategicGoal[];
  activities: ProjectActivity[];
  tasks: Task[];
  procurement: ProcurementItem[];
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

  // Settings
  updateSettings: (settings: AppSettings) => Promise<void>;

  // Helpers
  getGoalById: (id: string) => StrategicGoal | undefined;
  getActivitiesForGoal: (goalId: string) => ProjectActivity[];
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
  updateSettings: async () => {},
  getGoalById: () => undefined,
  getActivitiesForGoal: () => [],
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
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  const reloadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [g, a, t, p, s] = await Promise.all([
        loadGoals(),
        loadActivities(),
        loadTasks(),
        loadProcurement(),
        loadSettings(),
      ]);
      setGoals(g);
      setActivities(a);
      setTasks(t);
      setProcurement(p);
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
    await storageDeleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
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
        updateSettings,
        getGoalById,
        getActivitiesForGoal,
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
