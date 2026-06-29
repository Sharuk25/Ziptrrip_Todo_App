/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { TodoListPage } from "./pages/TodoListPage";
import { SingleTodoPage } from "./pages/SingleTodoPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ToastContainer, ToastMessage, ToastType } from "./components/Toast";

export default function App() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastType) => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      type,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <div className="flex-1 overflow-hidden relative">
        <Routes>
          <Route path="/" element={<TodoListPage showToast={showToast} />} />
          <Route
            path="/todo"
            element={<SingleTodoPage showToast={showToast} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
