import TaskItem from "./TaskItem";

function TaskList({ tasks, onEdit, onDelete, onToggleComplete, loading }) {
  if (loading) {
    return <div className="empty-state">Loading your focus goals...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <h3>🎉 All caught up!</h3>
        <p>No active tasks right now. Create a new task above to give your pet XP!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleComplete={onToggleComplete}
        />
      ))}
    </div>
  );
}

export default TaskList;
