import { baseApi } from './baseApi';
import { API_ROUTES, WORKSPACE_TAGS } from '../../constants/index';
import type {
  ActivityItem,
  ApiEnvelope,
  Client,
  ClientInput,
  DashboardSummary,
  Department,
  EmployeeDetail,
  EmployeeInput,
  EmployeeSummary,
  OrgNode,
  Paged,
  ProjectDetail,
  ProjectInput,
  ProjectSummary,
  ProjectUpdate,
  Role,
  RoleInput,
  Stage,
  StageInput,
  Task,
  TaskComment,
  TaskDetail,
  TaskInput,
} from '../../lib/workspace-types';

type Query = Record<string, string | number | boolean | undefined>;

const clean = (params: Query = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

const unwrap = <T,>(response: ApiEnvelope<T>) => response.data;
const unwrapPage = <T,>(response: ApiEnvelope<T[]>): Paged<T> => ({ data: response.data, meta: response.meta! });

const { USER, SUMMARY, ACTIVITY, DEPARTMENTS, EMPLOYEES, CLIENTS, PROJECTS, TASKS, COMMENTS, UPDATES, ROLES, STAGES } = WORKSPACE_TAGS;

export const workspaceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSummary: builder.query<DashboardSummary, void>({
      query: () => API_ROUTES.DASHBOARD_SUMMARY,
      transformResponse: unwrap<DashboardSummary>,
      providesTags: [SUMMARY],
    }),
    getActivity: builder.query<Paged<ActivityItem>, Query | void>({
      query: (params) => ({ url: API_ROUTES.ACTIVITY, params: clean(params ?? {}) }),
      transformResponse: unwrapPage<ActivityItem>,
      providesTags: [ACTIVITY],
    }),

    getDepartments: builder.query<Department[], void>({
      query: () => API_ROUTES.DEPARTMENTS,
      transformResponse: unwrap<Department[]>,
      providesTags: [DEPARTMENTS],
    }),
    createDepartment: builder.mutation<Department, { name: string }>({
      query: (body) => ({ url: API_ROUTES.DEPARTMENTS, method: 'POST', body }),
      transformResponse: unwrap<Department>,
      invalidatesTags: [DEPARTMENTS, ACTIVITY],
    }),
    deleteDepartment: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.DEPARTMENTS}/${id}`, method: 'DELETE' }),
      invalidatesTags: [DEPARTMENTS, EMPLOYEES, ACTIVITY],
    }),

    getEmployees: builder.query<Paged<EmployeeSummary>, Query | void>({
      query: (params) => ({ url: API_ROUTES.EMPLOYEES, params: clean(params ?? {}) }),
      transformResponse: unwrapPage<EmployeeSummary>,
      providesTags: [EMPLOYEES],
    }),
    getEmployee: builder.query<EmployeeDetail, string>({
      query: (id) => `${API_ROUTES.EMPLOYEES}/${id}`,
      transformResponse: unwrap<EmployeeDetail>,
      providesTags: [EMPLOYEES],
    }),
    getOrgChart: builder.query<OrgNode[], void>({
      query: () => API_ROUTES.ORG_CHART,
      transformResponse: unwrap<OrgNode[]>,
      providesTags: [EMPLOYEES],
    }),
    createEmployee: builder.mutation<{ employee: EmployeeDetail; temporaryPassword: string | null }, EmployeeInput>({
      query: (body) => ({ url: API_ROUTES.EMPLOYEES, method: 'POST', body }),
      transformResponse: unwrap<{ employee: EmployeeDetail; temporaryPassword: string | null }>,
      invalidatesTags: [EMPLOYEES, DEPARTMENTS, SUMMARY, ACTIVITY],
    }),
    updateEmployee: builder.mutation<EmployeeDetail, { id: string; body: EmployeeInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.EMPLOYEES}/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<EmployeeDetail>,
      invalidatesTags: [EMPLOYEES, DEPARTMENTS, ROLES, ACTIVITY],
    }),
    resetEmployeePassword: builder.mutation<{ temporaryPassword: string }, string>({
      query: (id) => ({ url: `${API_ROUTES.EMPLOYEES}/${id}${API_ROUTES.RESET_PASSWORD}`, method: 'POST' }),
      transformResponse: unwrap<{ temporaryPassword: string }>,
      invalidatesTags: [ACTIVITY],
    }),
    deactivateEmployee: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.EMPLOYEES}/${id}`, method: 'DELETE' }),
      invalidatesTags: [EMPLOYEES, DEPARTMENTS, ROLES, SUMMARY, ACTIVITY],
    }),

    getClients: builder.query<Paged<Client>, Query | void>({
      query: (params) => ({ url: API_ROUTES.CLIENTS, params: clean(params ?? {}) }),
      transformResponse: unwrapPage<Client>,
      providesTags: [CLIENTS],
    }),
    getClient: builder.query<Client, string>({
      query: (id) => `${API_ROUTES.CLIENTS}/${id}`,
      transformResponse: unwrap<Client>,
      providesTags: [CLIENTS],
    }),
    createClient: builder.mutation<Client, ClientInput>({
      query: (body) => ({ url: API_ROUTES.CLIENTS, method: 'POST', body }),
      transformResponse: unwrap<Client>,
      invalidatesTags: [CLIENTS, ACTIVITY],
    }),
    updateClient: builder.mutation<Client, { id: string; body: ClientInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.CLIENTS}/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<Client>,
      invalidatesTags: [CLIENTS, PROJECTS, ACTIVITY],
    }),
    deleteClient: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.CLIENTS}/${id}`, method: 'DELETE' }),
      invalidatesTags: [CLIENTS, ACTIVITY],
    }),

    getProjects: builder.query<Paged<ProjectSummary>, Query | void>({
      query: (params) => ({ url: API_ROUTES.PROJECTS, params: clean(params ?? {}) }),
      transformResponse: unwrapPage<ProjectSummary>,
      providesTags: [PROJECTS],
    }),
    getProject: builder.query<ProjectDetail, string>({
      query: (id) => `${API_ROUTES.PROJECTS}/${id}`,
      transformResponse: unwrap<ProjectDetail>,
      providesTags: [PROJECTS],
    }),
    createProject: builder.mutation<ProjectDetail, ProjectInput>({
      query: (body) => ({ url: API_ROUTES.PROJECTS, method: 'POST', body }),
      transformResponse: unwrap<ProjectDetail>,
      invalidatesTags: [PROJECTS, CLIENTS, SUMMARY, ACTIVITY],
    }),
    updateProject: builder.mutation<ProjectDetail, { id: string; body: ProjectInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.PROJECTS}/${id}`, method: 'PATCH', body }),
      invalidatesTags: [PROJECTS, SUMMARY, ACTIVITY],
    }),
    deleteProject: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.PROJECTS}/${id}`, method: 'DELETE' }),
      invalidatesTags: [PROJECTS, CLIENTS, STAGES, TASKS, SUMMARY, ACTIVITY],
    }),
    addProjectMember: builder.mutation<void, { id: string; employeeId: string; role?: string }>({
      query: ({ id, ...body }) => ({ url: `${API_ROUTES.PROJECTS}/${id}/members`, method: 'POST', body }),
      invalidatesTags: [PROJECTS, ACTIVITY],
    }),
    removeProjectMember: builder.mutation<void, { id: string; employeeId: string }>({
      query: ({ id, employeeId }) => ({ url: `${API_ROUTES.PROJECTS}/${id}/members/${employeeId}`, method: 'DELETE' }),
      invalidatesTags: [PROJECTS, ACTIVITY],
    }),
    getProjectUpdates: builder.query<ProjectUpdate[], string>({
      query: (id) => `${API_ROUTES.PROJECTS}/${id}/updates`,
      transformResponse: unwrap<ProjectUpdate[]>,
      providesTags: [UPDATES],
    }),
    postProjectUpdate: builder.mutation<ProjectUpdate, { id: string; body: string; isPublic: boolean }>({
      query: ({ id, ...body }) => ({ url: `${API_ROUTES.PROJECTS}/${id}/updates`, method: 'POST', body }),
      invalidatesTags: [UPDATES, ACTIVITY],
    }),
    enableTracking: builder.mutation<{ trackingToken: string }, string>({
      query: (id) => ({ url: `${API_ROUTES.PROJECTS}/${id}/tracking`, method: 'POST' }),
      transformResponse: unwrap<{ trackingToken: string }>,
      invalidatesTags: [PROJECTS, ACTIVITY],
    }),
    disableTracking: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.PROJECTS}/${id}/tracking`, method: 'DELETE' }),
      invalidatesTags: [PROJECTS, ACTIVITY],
    }),

    getTasks: builder.query<Paged<Task>, Query>({
      query: (params) => ({ url: API_ROUTES.TASKS, params: clean(params) }),
      transformResponse: unwrapPage<Task>,
      providesTags: [TASKS],
    }),
    getTask: builder.query<TaskDetail, string>({
      query: (id) => `${API_ROUTES.TASKS}/${id}`,
      transformResponse: unwrap<TaskDetail>,
      providesTags: [TASKS],
    }),
    createTask: builder.mutation<Task, TaskInput>({
      query: (body) => ({ url: API_ROUTES.TASKS, method: 'POST', body }),
      transformResponse: unwrap<Task>,
      invalidatesTags: [TASKS, PROJECTS, SUMMARY, ACTIVITY],
    }),
    updateTask: builder.mutation<Task, { id: string; body: TaskInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.TASKS}/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<Task>,
      invalidatesTags: [TASKS, PROJECTS, SUMMARY, ACTIVITY],
    }),
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({ url: `${API_ROUTES.TASKS}/${id}`, method: 'DELETE' }),
      invalidatesTags: [TASKS, PROJECTS, SUMMARY, ACTIVITY],
    }),
    getComments: builder.query<TaskComment[], string>({
      query: (id) => `${API_ROUTES.TASKS}/${id}/comments`,
      transformResponse: unwrap<TaskComment[]>,
      providesTags: [COMMENTS],
    }),
    addComment: builder.mutation<TaskComment, { id: string; body: string }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.TASKS}/${id}/comments`, method: 'POST', body: { body } }),
      invalidatesTags: [COMMENTS, TASKS, ACTIVITY],
    }),

    getRoles: builder.query<Role[], void>({
      query: () => API_ROUTES.ROLES,
      transformResponse: unwrap<Role[]>,
      providesTags: [ROLES],
    }),
    getPermissionCatalog: builder.query<string[], void>({
      query: () => API_ROUTES.ROLE_PERMISSIONS,
      transformResponse: unwrap<string[]>,
    }),
    createRole: builder.mutation<Role, RoleInput>({
      query: (body) => ({ url: API_ROUTES.ROLES, method: 'POST', body }),
      transformResponse: unwrap<Role>,
      invalidatesTags: [ROLES, ACTIVITY],
    }),
    updateRole: builder.mutation<Role, { id: string; body: RoleInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.ROLES}/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<Role>,
      invalidatesTags: [ROLES, USER, ACTIVITY],
    }),
    deleteRole: builder.mutation<void, { id: string; reassignTo?: string }>({
      query: ({ id, reassignTo }) => ({ url: `${API_ROUTES.ROLES}/${id}`, method: 'DELETE', body: reassignTo ? { reassignTo } : {} }),
      invalidatesTags: [ROLES, EMPLOYEES, USER, ACTIVITY],
    }),

    getStages: builder.query<Stage[], void>({
      query: () => API_ROUTES.STAGES,
      transformResponse: unwrap<Stage[]>,
      providesTags: [STAGES],
    }),
    createStage: builder.mutation<Stage, StageInput>({
      query: (body) => ({ url: API_ROUTES.STAGES, method: 'POST', body }),
      transformResponse: unwrap<Stage>,
      invalidatesTags: [STAGES, PROJECTS, SUMMARY, ACTIVITY],
    }),
    updateStage: builder.mutation<Stage, { id: string; body: StageInput }>({
      query: ({ id, body }) => ({ url: `${API_ROUTES.STAGES}/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<Stage>,
      invalidatesTags: [STAGES, PROJECTS, SUMMARY, ACTIVITY],
    }),
    reorderStages: builder.mutation<Stage[], string[]>({
      query: (ids) => ({ url: API_ROUTES.STAGES_ORDER, method: 'PUT', body: { ids } }),
      transformResponse: unwrap<Stage[]>,
      async onQueryStarted(ids, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          workspaceApi.util.updateQueryData('getStages', undefined, (draft) => {
            const byId = new Map(draft.map((stage) => [stage.id, stage]));
            const next = ids.flatMap((id, position) => {
              const stage = byId.get(id);
              return stage ? [{ ...stage, position }] : [];
            });
            if (next.length === draft.length) draft.splice(0, draft.length, ...next);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: [STAGES, PROJECTS, ACTIVITY],
    }),
    deleteStage: builder.mutation<void, { id: string; moveTo?: string }>({
      query: ({ id, moveTo }) => ({ url: `${API_ROUTES.STAGES}/${id}`, method: 'DELETE', body: moveTo ? { moveTo } : {} }),
      invalidatesTags: [STAGES, PROJECTS, SUMMARY, ACTIVITY],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSummaryQuery,
  useGetActivityQuery,
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useGetOrgChartQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useResetEmployeePasswordMutation,
  useDeactivateEmployeeMutation,
  useGetClientsQuery,
  useGetClientQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
  useGetProjectsQuery,
  useGetProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useAddProjectMemberMutation,
  useRemoveProjectMemberMutation,
  useGetProjectUpdatesQuery,
  usePostProjectUpdateMutation,
  useEnableTrackingMutation,
  useDisableTrackingMutation,
  useGetTasksQuery,
  useGetTaskQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
  useGetRolesQuery,
  useGetPermissionCatalogQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetStagesQuery,
  useCreateStageMutation,
  useUpdateStageMutation,
  useReorderStagesMutation,
  useDeleteStageMutation,
} = workspaceApi;
