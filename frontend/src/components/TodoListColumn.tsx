"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TodoItem, type Todo } from "./TodoItem";

export const TODO_CONTAINER_ACTIVE = "todo-active";
export const TODO_CONTAINER_COMPLETED = "todo-completed";

type TodoListColumnProps = {
  containerId: string;
  title: string;
  titleId: string;
  todos: Todo[];
  emptyMessage: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => void;
};

export function TodoListColumn({
  containerId,
  title,
  titleId,
  todos,
  emptyMessage,
  onToggle,
  onDelete,
  onUpdateTitle,
}: TodoListColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: containerId });

  return (
    <section
      className={`todos-section${isOver ? " todos-section--over" : ""}`}
      aria-labelledby={titleId}
    >
      <h2 id={titleId} className="todos-section__title">
        {title} ({todos.length})
      </h2>
      <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className="todo-list"
          role="list"
          data-droppable={containerId}
        >
          {todos.length === 0 ? (
            <li className="todos-empty">{emptyMessage}</li>
          ) : (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onUpdateTitle={onUpdateTitle}
              />
            ))
          )}
        </ul>
      </SortableContext>
    </section>
  );
}

export function findTodoContainer(
  id: string,
  activeTodos: Todo[],
  completedTodos: Todo[]
): string | null {
  if (id === TODO_CONTAINER_ACTIVE || activeTodos.some((t) => t.id === id)) {
    return TODO_CONTAINER_ACTIVE;
  }
  if (id === TODO_CONTAINER_COMPLETED || completedTodos.some((t) => t.id === id)) {
    return TODO_CONTAINER_COMPLETED;
  }
  return null;
}
