export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  assignee: User | string | null;
  status: "todo" | "in-progress" | "done";
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  assignee?: string;
  status: "todo" | "in-progress" | "completed";
  dueDate: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  assignee?: string;
  status?: "todo" | "in-progress" | "completed";
  dueDate?: string;
}
