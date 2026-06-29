import React, { useState, useEffect, useMemo } from "react";
import { Todo } from "../../server/models/Todo";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  updateTodoStatus,
  reorderTodos,
} from "../services/api";
import { TodoCard } from "../components/TodoCard";
import { TodoForm } from "../components/TodoForm";
import { ConfirmationModal } from "../components/ConfirmationModal";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  Plus,
  Search,
  Filter,
  SortDesc,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

interface TodoListPageProps {
  showToast: (message: string, type: "success" | "error") => void;
}

export const TodoListPage: React.FC<TodoListPageProps> = ({ showToast }) => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Pending" | "Completed">("All");
  const [sortBy, setSortBy] = useState<"Newest" | "Oldest" | "Alphabetical">(
    "Newest",
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      setError("Failed to fetch todos.");
      showToast("Failed to fetch todos.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (todoData: Partial<Todo>) => {
    try {
      const newTodo = await createTodo(todoData);
      setTodos((prev) => [...prev, newTodo]);
      showToast("Task created successfully", "success");
    } catch (err) {
      showToast("Failed to create task", "error");
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "Completed" ? "Pending" : "Completed";
      const updatedTodo = await updateTodoStatus(id, newStatus);
      setTodos((prev) => prev.map((t) => (t.id === id ? updatedTodo : t)));
      showToast(`Task marked as ${newStatus}`, "success");
    } catch (err) {
      showToast("Failed to update task status", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteTodo(deleteId);
      setTodos((prev) => prev.filter((t) => t.id !== deleteId));
      showToast("Task deleted successfully", "success");
    } catch (err) {
      showToast("Failed to delete task", "error");
    } finally {
      setDeleteId(null);
    }
  };

  const filteredAndSortedTodos = useMemo(() => {
    let result = todos;

    // Search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(lowerQuery) ||
          t.description?.toLowerCase().includes(lowerQuery),
      );
    }

    // Filter
    if (filter !== "All") {
      result = result.filter((t) => t.status === filter);
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === "Newest") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      } else if (sortBy === "Oldest") {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      } else if (sortBy === "Alphabetical") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return result;
  }, [todos, searchQuery, filter, sortBy]);

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceStatus = source.droppableId;
    const destStatus = destination.droppableId;

    // We can't drag and drop easily if filtered or sorted, but let's allow it
    // by finding the actual items in the main `todos` array and reordering them.
    const newTodos = [...todos];

    // Find the item in the actual array
    const todoIndex = newTodos.findIndex((t) => t.id === draggableId);
    if (todoIndex === -1) return;

    const [movedTodo] = newTodos.splice(todoIndex, 1);

    if (sourceStatus !== destStatus) {
      movedTodo.status = destStatus as "Pending" | "Completed";
      // Trigger status update API asynchronously
      updateTodoStatus(draggableId, movedTodo.status).catch(() => {
        showToast("Failed to update task status", "error");
        fetchTodos(); // Revert on failure
      });
    }

    // To determine the exact index to insert, we look at the destination column
    // in the filtered view, find the item that is currently at that index,
    // and insert before it in the main array. If it's at the end, push it.
    const destColumnTodos = filteredAndSortedTodos.filter(
      (t) => t.status === destStatus && t.id !== draggableId,
    );

    if (destination.index >= destColumnTodos.length) {
      newTodos.push(movedTodo);
    } else {
      const targetId = destColumnTodos[destination.index].id;
      const targetIndex = newTodos.findIndex((t) => t.id === targetId);
      newTodos.splice(targetIndex, 0, movedTodo);
    }

    setTodos(newTodos);

    // Save new order to backend
    reorderTodos(newTodos.map((t) => t.id)).catch(() => {
      // silently fail or show toast
    });
  };

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="text-center py-20 text-red-500">
        <p>{error}</p>
        <button
          onClick={fetchTodos}
          className="mt-4 px-4 py-2 bg-gray-100 rounded-lg text-gray-800"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex shrink-0 z-10">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              TaskFlow
            </h1>
          </div>
          <nav className="space-y-1">
            <button
              onClick={() => setFilter("All")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${filter === "All" ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 font-medium"}`}
            >
              <div className="w-2 h-2 rounded-full bg-indigo-600"></div> All
              Tasks
            </button>
            <button
              onClick={() => setFilter("Pending")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${filter === "Pending" ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 font-medium"}`}
            >
              <div className="w-2 h-2 rounded-full bg-amber-400"></div> Pending
            </button>
            <button
              onClick={() => setFilter("Completed")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${filter === "Completed" ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 font-medium"}`}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>{" "}
              Completed
            </button>
          </nav>
        </div>
        <div className="p-6 flex-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
            Quick Filters
          </h3>
          <div className="space-y-3">
            {/* This could be implemented, but for now we keep the UI to match theme */}
            <div className="text-sm text-slate-500 italic">
              Select categories above to filter tasks.
            </div>
          </div>
        </div>
        <div className="p-6 mt-auto border-t border-slate-100">
          <button
            onClick={() => setIsFormOpen(true)}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-xl shadow-slate-200 hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            + Add New Todo
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Toolbar */}
        <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-4 w-full md:w-auto md:flex-1 md:max-w-md">
            {/* Mobile menu button & Add task (visible only on small screens) */}
            <button
              className="md:hidden p-2 text-slate-400 hover:text-slate-600"
              onClick={() => setIsFormOpen(true)}
            >
              <Plus className="w-6 h-6" />
            </button>
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-5 h-5" />
              </span>
              <input
                type="text"
                placeholder="Search your todos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm outline-none transition-all"
              />
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
              <option value="Alphabetical">Alphabetical</option>
            </select>
            <div className="h-8 w-[1px] bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-600">
                User Profile
              </span>
              <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-indigo-600 text-sm italic">
                U
              </div>
            </div>
          </div>
        </header>

        {/* Content Grid */}
        <section className="flex-1 p-4 md:p-8 overflow-y-auto">
          {filteredAndSortedTodos.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 text-indigo-500 mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                All caught up!
              </h3>
              <p className="text-slate-500 max-w-sm mx-auto">
                {searchQuery || filter !== "All"
                  ? "No tasks match your current filters. Try adjusting them."
                  : "You have no tasks pending. Take a break or add a new task to get started."}
              </p>
            </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="flex flex-col md:flex-row gap-8 h-full items-start">
                {(filter === "All" || filter === "Pending") && (
                  <div className="flex flex-col flex-1 min-w-[300px] w-full bg-slate-100/50 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-700 mb-4 flex justify-between items-center px-2">
                      <span>Pending</span>
                      <span className="bg-white px-2.5 py-1 rounded-full text-xs shadow-sm border border-slate-200">
                        {
                          filteredAndSortedTodos.filter(
                            (t) => t.status === "Pending",
                          ).length
                        }
                      </span>
                    </h3>
                    <Droppable droppableId="Pending">
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 min-h-[200px] rounded-xl transition-colors ${snapshot.isDraggingOver ? "bg-slate-100" : ""}`}
                        >
                          <div className="flex flex-col gap-4">
                            <AnimatePresence>
                              {filteredAndSortedTodos
                                .filter((t) => t.status === "Pending")
                                .map((todo, index) => (
                                  // @ts-expect-error key is standard in React
                                  <Draggable
                                    key={todo.id}
                                    draggableId={todo.id}
                                    index={index}
                                  >
                                    {(provided, snapshot) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        style={{
                                          ...provided.draggableProps.style,
                                          opacity: snapshot.isDragging
                                            ? 0.8
                                            : 1,
                                        }}
                                      >
                                        <TodoCard
                                          todo={todo}
                                          onToggleStatus={handleToggleStatus}
                                          onDeleteClick={setDeleteId}
                                        />
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                            </AnimatePresence>
                            {provided.placeholder}
                          </div>
                        </div>
                      )}
                    </Droppable>
                  </div>
                )}

                {(filter === "All" || filter === "Completed") && (
                  <div className="flex flex-col flex-1 min-w-[300px] w-full bg-slate-100/50 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-700 mb-4 flex justify-between items-center px-2">
                      <span>Completed</span>
                      <span className="bg-white px-2.5 py-1 rounded-full text-xs shadow-sm border border-slate-200">
                        {
                          filteredAndSortedTodos.filter(
                            (t) => t.status === "Completed",
                          ).length
                        }
                      </span>
                    </h3>
                    <Droppable droppableId="Completed">
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 min-h-[200px] rounded-xl transition-colors ${snapshot.isDraggingOver ? "bg-slate-100" : ""}`}
                        >
                          <div className="flex flex-col gap-4">
                            <AnimatePresence>
                              {filteredAndSortedTodos
                                .filter((t) => t.status === "Completed")
                                .map((todo, index) => (
                                  // @ts-expect-error key is standard in React
                                  <Draggable
                                    key={todo.id}
                                    draggableId={todo.id}
                                    index={index}
                                  >
                                    {(provided, snapshot) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        style={{
                                          ...provided.draggableProps.style,
                                          opacity: snapshot.isDragging
                                            ? 0.8
                                            : 1,
                                        }}
                                      >
                                        <TodoCard
                                          todo={todo}
                                          onToggleStatus={handleToggleStatus}
                                          onDeleteClick={setDeleteId}
                                        />
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                            </AnimatePresence>
                            {provided.placeholder}
                          </div>
                        </div>
                      )}
                    </Droppable>
                  </div>
                )}
              </div>
            </DragDropContext>
          )}
        </section>

        {/* Footer Stats Bar */}
        <footer className="h-12 bg-white border-t border-slate-200 px-4 md:px-8 flex items-center justify-between text-xs text-slate-500 shrink-0 z-10">
          <div className="flex gap-4 md:gap-6">
            <span>
              Total Tasks:{" "}
              <strong className="text-slate-700">{todos.length}</strong>
            </span>
            <span className="hidden sm:inline">
              Completed:{" "}
              <strong className="text-emerald-600">
                {todos.filter((t) => t.status === "Completed").length}
              </strong>
            </span>
            <span className="hidden sm:inline">
              In Progress:{" "}
              <strong className="text-amber-600">
                {todos.filter((t) => t.status === "Pending").length}
              </strong>
            </span>
          </div>
          <div>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
              API Sync: Connected
            </span>
          </div>
        </footer>
      </main>

      <TodoForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateTodo}
      />

      <ConfirmationModal
        isOpen={!!deleteId}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
