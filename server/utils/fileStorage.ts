import fs from "fs/promises";
import path from "path";
import { Todo } from "../models/Todo";
import { fileURLToPath } from "url";

// Handling __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, "../data/todos.json");

export const readTodos = async (): Promise<Todo[]> => {
  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === "ENOENT") {
      await writeTodos([]);
      return [];
    }
    throw error;
  }
};

export const writeTodos = async (todos: Todo[]): Promise<void> => {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), "utf-8");
};
