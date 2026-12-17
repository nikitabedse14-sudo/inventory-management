
import { useState, useEffect } from "react";
import "./index.css";

function App() {
  const [task, setTask] = useState("");

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!task.trim()) return;

    const newTask = {
      id: Date.now(),
      text: task.trim(),
      completed: false
    };

    setTasks((prev) => [...prev, newTask]);
    setTask("");
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  return (
    <div className="app-container">
      <div className="todo-wrapper">

        <header className="header">
          <div>
            <span className="welcome">YOUR PRODUCTIVITY SPACE</span>
            <h1>My Tasks<span>.</span></h1>
            <p>Organize your day, one task at a time.</p>
          </div>
          <div className="header-icon">✓</div>
        </header>

        <div className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="input-section">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
          />

          <button onClick={addTask}>
            + Add Task
          </button>
        </div>

        <div className="task-section">
          <div className="section-heading">
            <h2>Today's Tasks</h2>
            <span>{pendingCount} remaining</span>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <div>✦</div>
              <h3>No tasks yet</h3>
              <p>Add your first task and get started!</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((item) => (
                <div
                  className={`task-card ${
                    item.completed ? "completed" : ""
                  }`}
                  key={item.id}
                >
                  <label className="task-content">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleTask(item.id)}
                    />

                    <span className="custom-check"></span>

                    <span className="task-text">
                      {item.text}
                    </span>
                  </label>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(item.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer>
          Stay focused. Keep moving forward.
        </footer>

      </div>
    </div>
  );
}

export default App;
