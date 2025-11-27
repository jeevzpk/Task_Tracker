import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosClient from "@/lib/axiosClient";
import type { Task, CreateTaskDto, UpdateTaskDto } from "@/types/task";
import type { RootState } from "../index";

// Mock tasks for preview/demo environments
const MOCK_TASKS: Task[] = [
  {
    _id: "1",
    title: "Design new landing page",
    description:
      "Create mockups and prototypes for the new product landing page",
    status: "in-progress",
    assignee: { _id: "1", name: "Alice Johnson", email: "alice@example.com" },
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "2",
    title: "Implement authentication system",
    description: "Add JWT-based authentication with login and signup",
    status: "todo",
    assignee: { _id: "2", name: "Bob Smith", email: "bob@example.com" },
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "3",
    title: "Write unit tests",
    description: "Add test coverage for Redux slices and components",
    status: "done",
    assignee: { _id: "1", name: "Alice Johnson", email: "alice@example.com" },
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "4",
    title: "Database optimization",
    description: "Optimize MongoDB queries and add indexes",
    status: "in-progress",
    assignee: { _id: "3", name: "Carol Williams", email: "carol@example.com" },
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "5",
    title: "Update documentation",
    description: "Update API documentation with new endpoints",
    status: "todo",
    assignee: { _id: "4", name: "David Brown", email: "david@example.com" },
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

interface TasksState {
  tasks: Task[];
  currentTask: Task | null;
  loading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  tasks: [],
  currentTask: null,
  loading: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("/tasks");

      // IMPORTANT: Use only the array
      if (Array.isArray(response.data)) {
        return response.data;
      }
      if (Array.isArray(response.data?.data)) {
        return response.data.data;
      }
      return [];
    } catch (error: any) {
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        return MOCK_TASKS;
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch tasks"
      );
    }
  }
);

export const fetchTaskById = createAsyncThunk(
  "tasks/fetchTaskById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get(`/tasks/${id}`);
      return response.data.data ?? response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch task"
      );
    }
  }
);

export const createTask = createAsyncThunk(
  "tasks/createTask",
  async (taskData: CreateTaskDto, { rejectWithValue }) => {
    try {
      // Transform assignee to assigneeId for backend
      const payload = {
        ...taskData,
        assigneeId: taskData.assignee,
        assignee: undefined,
      };
      delete payload.assignee;

      console.log("Payload being sent to backend for CREATE:", payload);

      const response = await axiosClient.post("/tasks", payload);
      return response.data.data ?? response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create task"
      );
    }
  }
);

export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async (
    { id, data }: { id: string; data: UpdateTaskDto },
    { rejectWithValue }
  ) => {
    try {
      // Transform assignee to assigneeId for backend if present
      const payload = {
        ...data,
        ...(data.assignee && { assigneeId: data.assignee }),
        assignee: undefined,
      };
      delete payload.assignee;

      console.log("Payload being sent to backend for UPDATE:", { id, payload });

      const response = await axiosClient.patch(`/tasks/${id}`, payload);
      return response.data.data ?? response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update task"
      );
    }
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (id: string, { rejectWithValue }) => {
    try {
      console.log("Deleting task with ID:", id);
      await axiosClient.delete(`/tasks/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete task"
      );
    }
  }
);

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.loading = false;
        state.tasks = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.tasks = [];
      })
      .addCase(fetchTaskById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchTaskById.fulfilled,
        (state, action: PayloadAction<Task>) => {
          state.loading = false;
          state.currentTask = action.payload;
        }
      )
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.tasks.push(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action: PayloadAction<Task>) => {
        const index = state.tasks.findIndex(
          (task) => task._id === action.payload._id
        );
        if (index !== -1) state.tasks[index] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.tasks = state.tasks.filter((task) => task._id !== action.payload);
      });
  },
});

export const { clearCurrentTask, clearError } = tasksSlice.actions;

// SAFE selectors

export const selectAllTasks = (state: RootState) =>
  Array.isArray(state.tasks.tasks) ? state.tasks.tasks : [];

export const selectCurrentTask = (state: RootState) => state.tasks.currentTask;
export const selectTasksLoading = (state: RootState) => state.tasks.loading;
export const selectTasksError = (state: RootState) => state.tasks.error;

export const selectTasksByAssignee = (userId: string) => (state: RootState) => {
  const tasks = Array.isArray(state.tasks.tasks) ? state.tasks.tasks : [];
  return tasks.filter((task) => task.assignee?._id === userId);
};

export const selectCompletedTasks = (state: RootState) => {
  const tasks = Array.isArray(state.tasks.tasks) ? state.tasks.tasks : [];
  return tasks.filter((task) => task.status === "done");
};

export default tasksSlice.reducer;
