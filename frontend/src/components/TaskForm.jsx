import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  priority: "medium",
  difficulty: "medium",
  dueDate: "",
};

function TaskForm({ onSubmit, editingTask, onCancelEdit, loading }) {
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || "",
        description: editingTask.description || "",
        priority: editingTask.priority || "medium",
        difficulty: editingTask.difficulty || "medium",
        dueDate: editingTask.dueDate
          ? editingTask.dueDate.substring(0, 10)
          : "",
      });
    } else {
      setFormData(emptyForm);
    }
  }, [editingTask]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.title.trim()) {
      alert("Please enter a task title for your pet to track!");
      return;
    }

    await onSubmit(formData);

    if (!editingTask) {
      setFormData(emptyForm);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <h2>{editingTask ? "✏️ Edit Focus Goal" : "✨ Create New Task"}</h2>

      <div className="form-group">
        <label>Task Title</label>
        <input
          type="text"
          name="title"
          placeholder="e.g. Study 30 mins, Complete Project Module..."
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Description (Optional)</label>
        <textarea
          name="description"
          placeholder="Add details or notes for your focus session..."
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Priority Level</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Low Priority (+5 XP)</option>
            <option value="medium">Medium Priority (+10 XP)</option>
            <option value="high">High Priority (+15 XP)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Difficulty</label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
          >
            <option value="easy">Easy Challenge (+5 XP)</option>
            <option value="medium">Medium Challenge (+10 XP)</option>
            <option value="hard">Hard Challenge (+15 XP)</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Due Date</label>
        <input
          type="date"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={loading} className="primary-btn">
          {loading ? "Saving..." : editingTask ? "Update Goal" : "Add Task & Level Up Pet 🚀"}
        </button>

        {editingTask && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="secondary-btn"
            disabled={loading}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
