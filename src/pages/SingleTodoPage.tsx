import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Todo } from "../../server/models/Todo";
import {
  getTodoById,
  updateTodo,
  deleteTodo,
  updateTodoStatus,
} from "../services/api";
import { TodoForm } from "../components/TodoForm";
import { ConfirmationModal } from "../components/ConfirmationModal";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

interface SingleTodoPageProps {
  showToast: (message: string, type: "success" | "error") => void;
}

export const SingleTodoPage: React.FC<SingleTodoPageProps> = ({
  showToast,
}) => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const navigate = useNavigate();

  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (!id) {
      setError("No task ID provided.");
      setLoading(false);
      return;
    }
    fetchTodo(id);
  }, [id]);

  const fetchTodo = async (todoId: string) => {
    try {
      setLoading(true);
      const data = await getTodoById(todoId);
      setTodo(data);
      setError("");
    } catch (err: any) {
      if (err.response && err.response.status === 404) {
        setError("Task not found.");
      } else {
        setError("Failed to load task details.");
        showToast("Failed to load task.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (todoData: Partial<Todo>) => {
    if (!todo) return;
    try {
      const updated = await updateTodo(todo.id, todoData);
      setTodo(updated);
      showToast("Task updated successfully", "success");
    } catch (err) {
      showToast("Failed to update task", "error");
    }
  };

  const handleToggleStatus = async () => {
    if (!todo) return;
    try {
      const newStatus = todo.status === "Completed" ? "Pending" : "Completed";
      const updated = await updateTodoStatus(todo.id, newStatus);
      setTodo(updated);
      showToast(`Task marked as ${newStatus}`, "success");
    } catch (err) {
      showToast("Failed to update status", "error");
    }
  };

  const handleDelete = async () => {
    if (!todo) return;
    try {
      await deleteTodo(todo.id);
      showToast("Task deleted", "success");
      navigate("/");
    } catch (err) {
      showToast("Failed to delete task", "error");
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error || !todo) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-500 mb-6">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! {error}</h2>
        <p className="text-gray-500 mb-8">
          The task you are looking for does not exist or has been removed.
        </p>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Tasks
        </button>
      </div>
    );
  }

  const priorityColors = {
    Low: "bg-emerald-50 text-emerald-600 border-emerald-100",
    Medium: "bg-amber-50 text-amber-600 border-amber-100",
    High: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-8 group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Back to tasks</span>
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${priorityColors[todo.priority]}`}
                >
                  {todo.priority} Priority
                </span>
                <span
                  className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${todo.status === "Completed" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-100 text-slate-700 border-slate-200"}`}
                >
                  {todo.status}
                </span>
              </div>
              <h1
                className={`text-3xl font-bold tracking-tight ${todo.status === "Completed" ? "text-gray-400 line-through" : "text-gray-900"}`}
              >
                {todo.title}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleStatus}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  todo.status === "Completed"
                    ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                }`}
              >
                {todo.status === "Completed" ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> Mark Pending
                  </>
                ) : (
                  <>
                    <Circle className="w-5 h-5" /> Mark Complete
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="prose prose-gray max-w-none mb-10">
            {todo.description ? (
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-lg">
                {todo.description}
              </p>
            ) : (
              <p className="text-gray-400 italic">No description provided.</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-gray-100">
            {todo.dueDate && (
              <div>
                <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4" /> Due Date
                </div>
                <div className="text-gray-900 font-medium">
                  {format(new Date(todo.dueDate), "MMMM d, yyyy")}
                </div>
              </div>
            )}
            <div>
              <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4" /> Created At
              </div>
              <div className="text-gray-900">
                {format(new Date(todo.createdAt), "MMM d, yyyy h:mm a")}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500 flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4" /> Updated At
              </div>
              <div className="text-gray-900">
                {format(new Date(todo.updatedAt), "MMM d, yyyy h:mm a")}
              </div>
            </div>
          </div>

          <div className="pt-8 flex justify-end gap-3">
            <button
              onClick={() => setIsEditFormOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-indigo-700 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors"
            >
              <Edit2 className="w-4 h-4" /> Edit Task
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-rose-700 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <TodoForm
        isOpen={isEditFormOpen}
        onClose={() => setIsEditFormOpen(false)}
        onSubmit={handleUpdate}
        initialData={todo}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        title="Delete Task"
        message={`Are you sure you want to delete "${todo.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};
