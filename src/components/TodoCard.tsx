import React from "react";
import { motion } from "motion/react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Todo } from "../../server/models/Todo";
import { Check, Clock, Trash2 } from "lucide-react";

interface TodoCardProps {
  todo: Todo;
  onToggleStatus: (id: string, currentStatus: string) => void;
  onDeleteClick: (id: string) => void;
}

export const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  onToggleStatus,
  onDeleteClick,
}) => {
  const navigate = useNavigate();

  const priorityColors = {
    Low: "bg-emerald-50 text-emerald-600 border-emerald-100",
    Medium: "bg-amber-50 text-amber-600 border-amber-100",
    High: "bg-rose-50 text-rose-600 border-rose-100",
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on actions
    if ((e.target as HTMLElement).closest(".todo-action")) return;
    navigate(`/todo?id=${todo.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      onClick={handleCardClick}
      className={`group bg-white rounded-2xl p-6 border shadow-sm cursor-pointer transition-all flex flex-col h-full ${
        todo.status === "Completed"
          ? "opacity-75 border-slate-200"
          : "border-slate-200 hover:shadow-md"
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${priorityColors[todo.priority]}`}
        >
          {todo.priority} Priority
        </span>
        <button
          onClick={() => onDeleteClick(todo.id)}
          className="todo-action text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <h3
        className={`text-lg font-bold mb-2 ${todo.status === "Completed" ? "text-slate-900 line-through" : "text-slate-900"}`}
      >
        {todo.title}
      </h3>

      <p
        className={`text-sm mb-6 line-clamp-2 leading-relaxed ${todo.status === "Completed" ? "text-slate-400" : "text-slate-500"}`}
      >
        {todo.description || (
          <span className="italic opacity-50">No description provided.</span>
        )}
      </p>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-4 h-4" />
          <span className="text-xs font-medium">
            {todo.dueDate
              ? format(new Date(todo.dueDate), "MMM dd, yyyy")
              : format(new Date(todo.createdAt), "MMM dd, yyyy")}
          </span>
        </div>

        <button
          onClick={() => onToggleStatus(todo.id, todo.status)}
          className={`todo-action flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
            todo.status === "Completed"
              ? "bg-emerald-50 text-emerald-600 hover:bg-amber-50 hover:text-amber-600"
              : "bg-amber-50 text-amber-600 hover:bg-emerald-50 hover:text-emerald-600"
          }`}
        >
          {todo.status === "Completed" && <Check className="w-3 h-3" />}
          {todo.status === "Completed" ? "Completed" : "Pending"}
        </button>
      </div>
    </motion.div>
  );
};
