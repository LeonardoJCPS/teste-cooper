"use client";

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ErrorStack } from "@/components/ErrorStack";
import {
  TODO_CONTAINER_ACTIVE,
  TODO_CONTAINER_COMPLETED,
  TodoListColumn,
  findTodoContainer,
} from "@/components/TodoListColumn";
import { buildClientErrorState } from "@/lib/client-error";
import { fetchApi } from "@/lib/fetch-api";
import type { Todo } from "./TodoItem";
import "@/styles/todos.css";

type TodoAppProps = {
  userName: string;
};

type DragResult = {
  todos: Todo[];
  active: Todo[];
  completed: Todo[];
  crossList: boolean;
  movedId?: string;
  newCompleted?: boolean;
};

function computeDragResult(
  prev: Todo[],
  activeId: string,
  overId: string
): DragResult | null {
  const activeTodos = prev.filter((t) => !t.completed);
  const completedTodos = prev.filter((t) => t.completed);

  const activeContainer = findTodoContainer(activeId, activeTodos, completedTodos);
  const overContainer = findTodoContainer(overId, activeTodos, completedTodos);

  if (!activeContainer || !overContainer) return null;
  if (activeId === overId) return null;

  const dragged = prev.find((t) => t.id === activeId);
  if (!dragged) return null;

  let nextActive = [...activeTodos];
  let nextCompleted = [...completedTodos];

  if (activeContainer === overContainer) {
    const list =
      activeContainer === TODO_CONTAINER_ACTIVE ? nextActive : nextCompleted;
    const oldIndex = list.findIndex((t) => t.id === activeId);
    let newIndex = list.findIndex((t) => t.id === overId);

    if (overId === activeContainer) {
      newIndex = list.length - 1;
    }

    if (oldIndex === -1 || oldIndex === newIndex) return null;

    const reordered = arrayMove(list, oldIndex, newIndex);

    if (activeContainer === TODO_CONTAINER_ACTIVE) {
      nextActive = reordered;
    } else {
      nextCompleted = reordered;
    }

    return {
      todos: [...nextActive, ...nextCompleted],
      active: nextActive,
      completed: nextCompleted,
      crossList: false,
    };
  }

  const fromActive = activeContainer === TODO_CONTAINER_ACTIVE;

  const toCompleted = overContainer === TODO_CONTAINER_COMPLETED;
  const movedTodo: Todo = { ...dragged, completed: toCompleted };

  if (fromActive) {
    nextActive = nextActive.filter((t) => t.id !== activeId);
    let dest = nextCompleted.filter((t) => t.id !== activeId);
    let insertIndex = dest.findIndex((t) => t.id === overId);
    if (overId === TODO_CONTAINER_COMPLETED || insertIndex === -1) {
      insertIndex = dest.length;
    }
    dest = [
      ...dest.slice(0, insertIndex),
      movedTodo,
      ...dest.slice(insertIndex),
    ];
    nextCompleted = dest;
  } else {
    nextCompleted = nextCompleted.filter((t) => t.id !== activeId);
    let dest = nextActive.filter((t) => t.id !== activeId);
    let insertIndex = dest.findIndex((t) => t.id === overId);
    if (overId === TODO_CONTAINER_ACTIVE || insertIndex === -1) {
      insertIndex = dest.length;
    }
    dest = [
      ...dest.slice(0, insertIndex),
      movedTodo,
      ...dest.slice(insertIndex),
    ];
    nextActive = dest;
  }

  return {
    todos: [...nextActive, ...nextCompleted],
    active: nextActive,
    completed: nextCompleted,
    crossList: true,
    movedId: activeId,
    newCompleted: movedTodo.completed,
  };
}

export function TodoApp({ userName }: TodoAppProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStack, setErrorStack] = useState<string | undefined>();
  const [clearingActive, setClearingActive] = useState(false);
  const [clearingCompleted, setClearingCompleted] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const fetchTodos = useCallback(async () => {
    try {
      const { ok, data } = await fetchApi<{ todos: Todo[] }>("/api/todos");
      if (!ok) {
        const clientError = buildClientErrorState(
          "Não foi possível carregar suas tarefas.",
          undefined,
          data.stack
        );
        setError(clientError.message);
        setErrorStack(clientError.stack);
        return;
      }
      setTodos(data.todos ?? []);
    } catch (err) {
      const clientError = buildClientErrorState(
        "Não foi possível carregar suas tarefas.",
        err
      );
      setError(clientError.message);
      setErrorStack(clientError.stack);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const activeTodos = todos.filter((t) => !t.completed);
  const completedTodos = todos.filter((t) => t.completed);

  async function persistReorder(active: Todo[], completed: Todo[]) {
    await fetch("/api/todos/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activeIds: active.map((t) => t.id),
        completedIds: completed.map((t) => t.id),
      }),
    });
  }

  async function patchTodoCompleted(id: string, completed: boolean) {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.todo as Todo;
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (res.ok) {
      const data = await res.json();
      setTodos((prev) => [...prev, data.todo]);
      setNewTitle("");
    }
  }

  async function handleToggle(id: string) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });

    if (res.ok) {
      const data = await res.json();
      setTodos((prev) => {
        const updated = prev.map((t) => (t.id === id ? data.todo : t));
        const active = updated.filter((t) => !t.completed);
        const completed = updated.filter((t) => t.completed);
        void persistReorder(active, completed);
        return updated;
      });
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }
  }

  async function handleClearList(completed: boolean) {
    const list = completed ? completedTodos : activeTodos;
    const listName = completed ? "Done" : "To do";

    if (list.length === 0) return;

    const confirmed = window.confirm(
      `Remover todas as ${list.length} tarefa(s) da lista ${listName}?`
    );
    if (!confirmed) return;

    const setClearing = completed ? setClearingCompleted : setClearingActive;
    setClearing(true);

    try {
      const res = await fetch("/api/todos/clear", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });

      if (res.ok) {
        setTodos((prev) => prev.filter((t) => t.completed !== completed));
      }
    } finally {
      setClearing(false);
    }
  }

  async function handleUpdateTitle(id: string, title: string) {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (res.ok) {
      const data = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? data.todo : t)));
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const result = computeDragResult(todos, activeId, overId);
    if (!result) return;

    setTodos(result.todos);

    await persistReorder(result.active, result.completed);

    if (result.crossList && result.movedId !== undefined && result.newCompleted !== undefined) {
      const patched = await patchTodoCompleted(result.movedId, result.newCompleted);
      if (!patched) {
        fetchTodos();
      }
    }
  }

  if (loading) {
    return (
      <div className="todos-page">
        <div className="container">
          <p className="todos-empty" role="status">
            Carregando tarefas...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="todos-page">
      <div className="container">
        {error ? (
          <>
            <p className="form-error" role="alert">
              {error}
            </p>
            <ErrorStack stack={errorStack} />
          </>
        ) : null}

        <div className="todos-app">
          <header className="todos-app__header">
            <h1>My Tasks</h1>
            <p>Olá, {userName}! Organize suas tarefas do dia.</p>
          </header>

          <div className="todos-app__body">
            <form className="todos-add" onSubmit={handleAdd} aria-label="Adicionar tarefa">
              <input
                type="text"
                className="form-input todos-add__input"
                placeholder="Nova tarefa..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                aria-label="Título da nova tarefa"
              />
              <button type="submit" className="btn btn--primary">
                Adicionar
              </button>
            </form>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragEnd={handleDragEnd}
            >
              <div className="todos-board">
                <TodoListColumn
                  containerId={TODO_CONTAINER_ACTIVE}
                  title="To do"
                  titleId="active-todos-title"
                  todos={activeTodos}
                  emptyMessage="Nenhuma tarefa pendente"
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onUpdateTitle={handleUpdateTitle}
                  onClear={() => handleClearList(false)}
                  clearLabel="Limpar lista To do"
                  clearing={clearingActive}
                />
                <TodoListColumn
                  containerId={TODO_CONTAINER_COMPLETED}
                  title="Done"
                  titleId="completed-todos-title"
                  todos={completedTodos}
                  emptyMessage="Nenhuma tarefa concluída"
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onUpdateTitle={handleUpdateTitle}
                  onClear={() => handleClearList(true)}
                  clearLabel="Limpar lista Done"
                  clearing={clearingCompleted}
                />
              </div>
            </DndContext>
          </div>
        </div>
      </div>
    </div>
  );
}
