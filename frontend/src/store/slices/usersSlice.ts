import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axiosClient from "@/lib/axiosClient";
import type { User } from "@/types/task";
import type { RootState } from "../index";

interface UsersState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  users: [],
  currentUser: null,
  loading: false,
  error: null,
};

// Mock users for preview/demo environments
const MOCK_USERS: User[] = [
  { _id: "1", name: "Alice Johnson", email: "alice@example.com" },
  { _id: "2", name: "Bob Smith", email: "bob@example.com" },
  { _id: "3", name: "Carol Williams", email: "carol@example.com" },
  { _id: "4", name: "David Brown", email: "david@example.com" },
];

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("/users");

      // IMPORTANT: Use only the array
      if (Array.isArray(response.data)) {
        return response.data;
      }
      if (Array.isArray(response.data?.data)) {
        return response.data.data;
      }
      return [];
    } catch (error: any) {
      // If network error (e.g., localhost not accessible in preview), use mock data
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        console.warn("Backend not accessible, using mock users data");
        return MOCK_USERS;
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch users"
      );
    }
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.loading = false;
        state.users = action.payload;
        if (action.payload.length > 0 && !state.currentUser) {
          state.currentUser = action.payload[0];
        }
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setCurrentUser } = usersSlice.actions;

export const selectAllUsers = (state: RootState) => state.users.users;
export const selectCurrentUser = (state: RootState) => state.users.currentUser;
export const selectUsersLoading = (state: RootState) => state.users.loading;

export default usersSlice.reducer;
