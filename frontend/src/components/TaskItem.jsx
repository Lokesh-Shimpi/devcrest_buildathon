function TaskItem({ task, onEdit, onDelete, onToggleComplete }) {
  return (
    <div className={`task-item ${task.completed ? "completed" : ""}`}>
      <div className="task-left">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggleComplete(task.id, !task.completed)}
        />

        <div className="task-content">
          <h3>{task.title}</h3>

          {task.description && <p>{task.description}</p>}

          <div className="task-meta">
            <span className={`priority priority-${task.priority}`}>
              {task.priority}
            </span>

            <span className={`difficulty difficulty-${task.difficulty}`}>
              {task.difficulty}
            </span>

            {task.dueDate && (
              <span className="due-date">
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button
          onClick={() => onEdit(task)}
          className="edit-btn"
          disabled={task.completed}
        >
          Edit
        </button>

        <button onClick={() => onDelete(task.id)} className="delete-btn">
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
