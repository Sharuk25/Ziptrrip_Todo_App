import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readTodos, writeTodos } from "../utils/fileStorage";
import { Todo } from "../models/Todo";

export const getTodos = async (req: Request, res: Response): Promise<void> => {
  try {
    const todos = await readTodos();
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: "Error retrieving todos" });
  }
};

export const getTodoById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const todos = await readTodos();
    const todo = todos.find((t) => t.id === id);

    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: "Error retrieving todo" });
  }
};

export const createTodo = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title || !priority) {
      res.status(400).json({ message: "Title and priority are required" });
      return;
    }

    const newTodo: Todo = {
      id: uuidv4(),
      title,
      description: description || "",
      priority,
      status: "Pending",
      dueDate: dueDate || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const todos = await readTodos();
    todos.push(newTodo);
    await writeTodos(todos);

    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ message: "Error creating todo" });
  }
};

export const updateTodo = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, dueDate } = req.body;

    if (!title || !priority) {
      res.status(400).json({ message: "Title and priority are required" });
      return;
    }

    const todos = await readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    const updatedTodo: Todo = {
      ...todos[todoIndex],
      title,
      description:
        description !== undefined ? description : todos[todoIndex].description,
      priority,
      status: status || todos[todoIndex].status,
      dueDate: dueDate !== undefined ? dueDate : todos[todoIndex].dueDate,
      updatedAt: new Date().toISOString(),
    };

    todos[todoIndex] = updatedTodo;
    await writeTodos(todos);

    res.json(updatedTodo);
  } catch (error) {
    res.status(500).json({ message: "Error updating todo" });
  }
};

export const deleteTodo = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const todos = await readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    todos.splice(todoIndex, 1);
    await writeTodos(todos);

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Error deleting todo" });
  }
};

export const reorderTodos = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds)) {
      res.status(400).json({ message: "orderedIds must be an array" });
      return;
    }

    const todos = await readTodos();
    
    // Create a map for quick lookup
    const todoMap = new Map(todos.map(t => [t.id, t]));
    
    const reorderedTodos: Todo[] = [];
    
    // Add todos in the new order
    for (const id of orderedIds) {
      if (todoMap.has(id)) {
        reorderedTodos.push(todoMap.get(id)!);
        todoMap.delete(id);
      }
    }
    
    // Add any remaining todos that weren't in orderedIds to the end
    for (const todo of todoMap.values()) {
      reorderedTodos.push(todo);
    }

    await writeTodos(reorderedTodos);
    res.json(reorderedTodos);
  } catch (error) {
    res.status(500).json({ message: "Error reordering todos" });
  }
};

export const updateTodoStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["Pending", "Completed"].includes(status)) {
      res.status(400).json({ message: "Invalid status" });
      return;
    }

    const todos = await readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    todos[todoIndex] = {
      ...todos[todoIndex],
      status,
      updatedAt: new Date().toISOString(),
    };

    await writeTodos(todos);

    res.json(todos[todoIndex]);
  } catch (error) {
    res.status(500).json({ message: "Error updating todo status" });
  }
};
