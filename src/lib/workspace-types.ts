export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PageMeta;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  data: T[];
  meta: PageMeta;
}

export interface Progress {
  total: number;
  done: number;
  percent: number;
}

export interface DashboardSummary {
  openProjects: number;
  overdueTasks: number;
  tasksInReview: number;
  tasksDueThisWeek: number;
  teamSize: number;
  newEnquiries: number;
  projectsByStatus: Record<string, number>;
  generatedAt: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  projectId: string | null;
  projectCode: string | null;
  projectName: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  actorId: string | null;
  actorName: string | null;
  actorAvatarUrl: string | null;
}

export interface Department {
  id: string;
  name: string;
  employeeCount: number;
  createdAt: string;
}

export interface EmployeeSummary {
  id: string;
  userId: string;
  employeeCode: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  designation: string;
  departmentId: string | null;
  departmentName: string | null;
  managerId: string | null;
  status: string;
}

export interface EmployeeDetail extends EmployeeSummary {
  employmentType?: string;
  joinedOn?: string | null;
  phone?: string | null;
  location?: string | null;
  skills?: string[];
  weeklyHours?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeInput {
  name?: string;
  email?: string;
  role?: string;
  employeeCode?: string;
  password?: string;
  status?: string;
  designation?: string;
  departmentId?: string | null;
  managerId?: string | null;
  employmentType?: string;
  joinedOn?: string | null;
  phone?: string | null;
  location?: string | null;
  skills?: string[];
  weeklyHours?: number;
}

export interface OrgNode {
  id: string;
  name: string;
  designation: string;
  avatarUrl: string | null;
  departmentName: string | null;
  reports: OrgNode[];
}

export interface Client {
  id: string;
  name: string;
  contactName: string | null;
  contactEmail: string | null;
  country: string | null;
  createdAt: string;
  projectCount?: number;
  phone?: string | null;
  notes?: string | null;
}

export interface ClientInput {
  name: string;
  contactName?: string | null;
  contactEmail?: string | null;
  phone?: string | null;
  country?: string | null;
  notes?: string | null;
}

export interface ProjectSummary {
  id: string;
  code: string;
  name: string;
  status: string;
  statusName?: string;
  priority: string;
  serviceLine: string | null;
  startDate: string | null;
  dueDate: string | null;
  clientId: string | null;
  clientName: string | null;
  ownerId: string | null;
  ownerName: string | null;
  updatedAt: string;
  progress?: Progress;
}

export interface ProjectMember {
  employeeId: string;
  role: string;
  name: string;
  avatarUrl: string | null;
  designation: string;
}

export interface ProjectDetail {
  id: string;
  code: string;
  name: string;
  description: string | null;
  clientId: string | null;
  serviceLine: string | null;
  status: string;
  statusName?: string;
  priority: string;
  startDate: string | null;
  dueDate: string | null;
  budgetAmount?: string | null;
  budgetCurrency?: string | null;
  ownerId: string | null;
  trackingToken?: string | null;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; contactName: string | null } | null;
  members: ProjectMember[];
  progress?: Progress;
  taskCounts: Record<string, number>;
  canManage?: boolean;
}

export interface ProjectInput {
  name?: string;
  description?: string | null;
  clientId?: string | null;
  serviceLine?: string | null;
  status?: string;
  priority?: string;
  startDate?: string | null;
  dueDate?: string | null;
  budgetAmount?: number | null;
  budgetCurrency?: string | null;
  ownerId?: string | null;
  memberIds?: string[];
}

export interface ProjectUpdate {
  id: string;
  body: string;
  isPublic: boolean;
  createdAt: string;
  authorName: string | null;
}

export interface Task {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  parentTaskId: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assigneeId: string | null;
  assigneeName: string | null;
  assigneeAvatarUrl: string | null;
  reviewerId: string | null;
  reviewerName: string | null;
  estimateHours: string | null;
  dueDate: string | null;
  position: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subtaskCount: number;
  commentCount: number;
}

export interface TaskDetail extends Task {
  subtasks: Task[];
  canManage: boolean;
}

export interface TaskInput {
  projectId?: string;
  parentTaskId?: string;
  title?: string;
  description?: string | null;
  status?: string;
  priority?: string;
  assigneeId?: string | null;
  reviewerId?: string | null;
  estimateHours?: number | null;
  dueDate?: string | null;
  position?: number;
}

export interface TaskComment {
  id: string;
  body: string;
  createdAt: string;
  authorId: string | null;
  authorName: string | null;
  authorAvatarUrl: string | null;
}

export interface TrackedProject {
  code: string;
  name: string;
  status: string;
  statusName: string;
  serviceLine: string | null;
  startDate: string | null;
  dueDate: string | null;
  updatedAt: string;
  clientName: string | null;
  stages: TrackedStage[];
  stageIndex: number;
  progress: number;
  updates: { body: string; createdAt: string }[];
}

export interface TrackedStage {
  key: string;
  name: string;
}

export interface Role {
  id: string;
  key: string;
  name: string;
  description: string | null;
  permissions: string[];
  isSystem: boolean;
  isStaff: boolean;
  locked: boolean;
  memberCount: number;
}

export interface RoleInput {
  name?: string;
  description?: string | null;
  permissions?: string[];
}

export interface Stage {
  id: string;
  key: string;
  name: string;
  description: string | null;
  position: number;
  isFinal: boolean;
  projectCount: number;
}

export interface StageInput {
  name?: string;
  description?: string | null;
  isFinal?: boolean;
  afterId?: string;
}
