import React from "react";
import { useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import { motion } from "motion/react";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-9xl font-black text-gray-200 tracking-tighter mb-4">
          404
        </h1>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">
          Page not found
        </h2>
        <p className="text-gray-500 max-w-md mx-auto mb-8">
          Sorry, we couldn't find the page you're looking for. It might have
          been moved or deleted.
        </p>

        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </button>
      </motion.div>
    </div>
  );
};
