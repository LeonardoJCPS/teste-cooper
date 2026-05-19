"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState } from "react";

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  position: number;
};

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => void;
};

export function TodoItem({ todo, onToggle, onDelete, onUpdateTitle }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  useEffect(() => {
    setEditValue(todo.title);
  }, [todo.title]);

  function saveEdit() {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== todo.title) {
      onUpdateTitle(todo.id, trimmed);
    } else {
      setEditValue(todo.title);
    }
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") {
      setEditValue(todo.title);
      setEditing(false);
    }
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`todo-item${todo.completed ? " todo-item--completed" : ""}${isDragging ? " todo-item--dragging" : ""}`}
    >
      <button
        type="button"
        className="todo-item__drag"
        aria-label={`Reordenar tarefa: ${todo.title}`}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>

      <button
        type="button"
        className="todo-item__check"
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? `Desmarcar: ${todo.title}` : `Concluir: ${todo.title}`}
        aria-pressed={todo.completed}
      >
        {todo.completed ? "✓" : ""}
      </button>

      {editing ? (
        <input
          ref={inputRef}
          type="text"
          className="todo-item__input"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
          aria-label="Editar tarefa"
        />
      ) : (
        <span
          className="todo-item__title"
          onClick={() => !todo.completed && setEditing(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!todo.completed) setEditing(true);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Editar tarefa: ${todo.title}`}
        >
          {todo.title}
        </span>
      )}

      <button
        type="button"
        className="todo-item__delete"
        onClick={() => onDelete(todo.id)}
        aria-label={`Excluir tarefa: ${todo.title}`}
      >
        ✕
      </button>
    </li>
  );
}
