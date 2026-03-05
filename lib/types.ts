export type Language = 'en' | 'fr' | 'mg';

export type GoalStatus = 'planned' | 'in_progress' | 'achieved' | 'on_hold';
export type ActivityStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled';
export type ActivityPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ProcurementStatus = 'requested' | 'approved' | 'ordered' | 'delivered';
export type ProductCategory = 'materials' | 'equipment' | 'services';

export interface StrategicGoal {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectActivity {
  id: string;
  goalId: string;
  name: string;
  description: string;
  priority: ActivityPriority;
  status: ActivityStatus;
  location: string;
  estimatedDistance: number;
  observations: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  activityId: string;
  parentTaskId?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  expectedResults: string;
  qualitativeObservations: string;
  timeSpent: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProcurementItem {
  id: string;
  activityId: string;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  status: ProcurementStatus;
  supplier: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcurementProduct {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  technicalSpecs: string;
  estimatedUnitPrice: number;
  quantity: number;
  currency: string;
  activityId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  productId: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  identifiedUnitPrice: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  language: Language;
  travelRatePerKm: number;
  currency: string;
}

export interface AppData {
  goals: StrategicGoal[];
  activities: ProjectActivity[];
  tasks: Task[];
  procurement: ProcurementItem[];
  products: ProcurementProduct[];
  suppliers: Supplier[];
  settings: AppSettings;
  exportedAt?: string;
}
