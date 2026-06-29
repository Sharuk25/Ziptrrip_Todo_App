import axios from "axios";
import { Todo } from "../../server/models/Todo";

const api = axios.create({
  baseURL: "/api",
});

export const getTodos = async (): Promise<Todo[]> => {
  const response = await api.get("/todos");
  return response.data;
};

export const getTodoById = async (id: string): Promise<Todo> => {
  const response = await api.get(`/todos/${id}`);
  return response.data;
};

export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const response = await api.post("/todos", todo);
  return response.data;
};

export const updateTodo = async (
  id: string,
  todo: Partial<Todo>,
): Promise<Todo> => {
  const response = await api.put(`/todos/${id}`, todo);
  return response.data;
};

export const updateTodoStatus = async (
  id: string,
  status: "Pending" | "Completed",
): Promise<Todo> => {
  const response = await api.patch(`/todos/${id}/status`, { status });
  return response.data;
};

export const reorderTodos = async (orderedIds: string[]): Promise<Todo[]> => {
  const response = await api.put("/todos/reorder", { orderedIds });
  return response.data;
};

export const deleteTodo = async (id: string): Promise<void> => {
  await api.delete(`/todos/${id}`);
};
