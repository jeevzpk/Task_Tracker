import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2, Save } from "lucide-react";
import { format } from "date-fns";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchTaskById,
  updateTask,
  deleteTask,
  selectCurrentTask,
  selectTasksLoading,
  clearCurrentTask,
} from "@/store/slices/tasksSlice";
import { fetchUsers, selectAllUsers } from "@/store/slices/usersSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const task = useAppSelector(selectCurrentTask);
  const loading = useAppSelector(selectTasksLoading);
  const users = useAppSelector(selectAllUsers);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    assignee: string;
    status: "todo" | "in-progress" | "done";
    dueDate: string;
  }>({
    title: "",
    description: "",
    assignee: "",
    status: "todo",
    dueDate: "",
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchTaskById(id));
      dispatch(fetchUsers());
    }
    return () => {
      dispatch(clearCurrentTask());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        assignee:
          (typeof task.assignee === "object" && task.assignee?._id) || "",
        status: task.status,
        dueDate: format(new Date(task.dueDate), "yyyy-MM-dd"),
      });
    }
  }, [task]);

  const handleSave = async () => {
    if (!id || !formData.title || !formData.dueDate) {
      toast({
        title: "Validation Error",
        description: "Title and due date are required",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      await dispatch(
        updateTask({
          id,
          data: {
            title: formData.title,
            description: formData.description,
            assignee: formData.assignee || undefined,
            status: formData.status,
            dueDate: formData.dueDate,
          },
        })
      ).unwrap();

      toast({
        title: "Success",
        description: "Task updated successfully",
      });

      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error || "Failed to update task",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await dispatch(deleteTask(id)).unwrap();

      toast({
        title: "Success",
        description: "Task deleted successfully",
      });

      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error || "Failed to delete task",
        variant: "destructive",
      });
    }
  };

  if (loading || !task) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-8 px-6 py-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 -ml-2 gap-2"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tasks
        </Button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Task Details</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              View and edit task information
            </p>
          </div>

          <div className="flex gap-2">
            {!isEditing ? (
              <>
                <Button onClick={() => setIsEditing(true)}>Edit</Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="icon">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Task</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this task? This action
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            ) : (
              <>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    if (task) {
                      setFormData({
                        title: task.title,
                        description: task.description,
                        assignee:
                          (typeof task.assignee === "object" &&
                            task.assignee?._id) ||
                          "",
                        status: task.status,
                        dueDate: format(new Date(task.dueDate), "yyyy-MM-dd"),
                      });
                    }
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6 rounded-lg border border-border/60 bg-card p-6">
        {isEditing ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={4}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee</Label>
                <Select
                  value={formData.assignee}
                  onValueChange={(value) =>
                    setFormData({ ...formData, assignee: value })
                  }
                >
                  <SelectTrigger id="assignee">
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user._id} value={user._id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">To Do</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                  Title
                </h3>
                <p className="text-lg font-semibold">{task.title}</p>
              </div>

              {task.description && (
                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Description
                  </h3>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {task.description}
                  </p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Assignee
                  </h3>
                  <p className="text-sm">
                    {(typeof task.assignee === "object" &&
                      task.assignee?.name) ||
                      "Unassigned"}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Status
                  </h3>
                  <p className="text-sm capitalize">
                    {task.status.replace("-", " ")}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Due Date
                  </h3>
                  <p className="text-sm">
                    {format(new Date(task.dueDate), "MMMM d, yyyy")}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Created
                  </h3>
                  <p className="text-sm">
                    {format(new Date(task.createdAt), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
