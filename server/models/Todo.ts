export interface Todo {
  id: string;
  title: string;
  description?: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "Completed";
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}
