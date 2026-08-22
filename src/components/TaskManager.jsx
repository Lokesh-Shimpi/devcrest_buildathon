import { useEffect, useMemo, useState } from "react";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";
import { taskApi } from "../services/taskApi";

function TaskManager() {
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const [editingTask, setEditingTask] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [filter, setFilter] = useState("all");

  // ================================
  // READ - Fetch tasks
  // ================================

  async function fetchTasks() {
    try {
      setLoading(true);
      setError("");

      const data = await taskApi.getTasks();

      setTasks(data);
    } catch (error) {
      console.error(error);

      setError(error.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  // ================================
  // CREATE / UPDATE
  // ================================

  async function handleSubmit(taskData) {
    try {
      setActionLoading(true);
      setError("");

      if (editingTask) {
        const updatedTask = await taskApi.updateTask(editingTask.id, taskData);

        setTasks((previousTasks) =>
          previousTasks.map((task) =>
            task.id === editingTask.id ? updatedTask : task,
          ),
        );

        setEditingTask(null);
      } else {
        const newTask = await taskApi.createTask(taskData);

        setTasks((previousTasks) => [newTask, ...previousTasks]);
      }
    } catch (error) {
      console.error(error);

      setError(error.message || "Unable to save task");
    } finally {
      setActionLoading(false);
    }
  }

  // ================================
  // EDIT
  // ================================

  function handleEdit(task) {
    setEditingTask(task);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ================================
  // DELETE
  // ================================

  async function handleDelete(id) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      await taskApi.deleteTask(id);

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task.id !== id),
      );

      if (editingTask?.id === id) {
        setEditingTask(null);
      }
    } catch (error) {
      console.error(error);

      setError(error.message || "Unable to delete task");
    } finally {
      setActionLoading(false);
    }
  }

  // ================================
  // COMPLETE / UNCOMPLETE
  // ================================

  async function handleToggleComplete(id, completed) {
    try {
      setError("");

      const updatedTask = await taskApi.toggleTask(id, completed);

      setTasks((previousTasks) =>
        previousTasks.map((task) => (task.id === id ? updatedTask : task)),
      );
    } catch (error) {
      console.error(error);

      setError(error.message || "Unable to update task status");
    }
  }

  // ================================
  // FILTER + SEARCH
  // ================================

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "completed" && task.completed) ||
        (filter === "pending" && !task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, searchTerm, filter]);

  // ================================
  // STATISTICS
  // ================================

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter((task) => task.completed).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="task-manager">
      <div className="task-header">
        <h1>Productivity Pet</h1>

        <p>Manage your tasks and keep your pet productive.</p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="error-message">
          <span>{error}</span>

          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* STATS */}
      <div className="stats">
        <div className="stat-card">
          <span>Total Tasks</span>
          <strong>{totalTasks}</strong>
        </div>

        <div className="stat-card">
          <span>Pending</span>
          <strong>{pendingTasks}</strong>
        </div>

        <div className="stat-card">
          <span>Completed</span>
          <strong>{completedTasks}</strong>
        </div>

        <div className="stat-card">
          <span>Progress</span>
          <strong>{completionPercentage}%</strong>
        </div>
      </div>

      {/* CREATE / EDIT FORM */}
      <TaskForm
        onSubmit={handleSubmit}
        editingTask={editingTask}
        onCancelEdit={() => setEditingTask(null)}
        loading={actionLoading}
      />

      {/* SEARCH + FILTER */}
      <div className="task-controls">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Tasks</option>

          <option value="pending">Pending</option>

          <option value="completed">Completed</option>
        </select>

        <button onClick={fetchTasks} disabled={loading}>
          Refresh
        </button>
      </div>

      {/* TASK LIST */}
      <TaskList
        tasks={filteredTasks}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleComplete={handleToggleComplete}
        loading={loading}
      />
    </div>
  );
}

export default TaskManager;
