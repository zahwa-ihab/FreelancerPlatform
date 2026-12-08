import { useState, useEffect, useContext } from "react";
import axios from "axios";
import UserContext from "../context/UserContext";

function Tasks() {
  const { user } = useContext(UserContext);

  const [tasks, setTasks] = useState([]);

  const [newTask, setNewTask] = useState({
    project_id: "",
    assigned_to: "",
    title: "",
    description: "",
    status: "pending",
    due_date: "",
  });

  const [editingTaskId, setEditingTaskId] = useState(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Get tasks
  const fetchTasks = () => {
    if (user && user.role === "company") {
      axios
        .get("http://localhost:8080/tasks")
        .then((response) => {
          setTasks(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load tasks.");
        });
    } else if (user && user.role === "freelancer") {
      axios
        .get("http://localhost:8080/tasks/search/" + user.user_id)
        .then((response) => {
          setTasks(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load tasks.");
        });
    }
  };

  useEffect(() => {
    if (user && user.role === "company") {
      axios
        .get("http://localhost:8080/tasks")
        .then((response) => {
          setTasks(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load tasks.");
        });
    } else if (user && user.role === "freelancer") {
      axios
        .get("http://localhost:8080/tasks/search/" + user.user_id)
        .then((response) => {
          setTasks(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load tasks.");
        });
    }
  }, [user]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setNewTask({
      ...newTask,
      [name]: value,
    });
  };

  // Add or update a task
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingTaskId) {
      axios
        .put("http://localhost:8080/tasks/" + editingTaskId, newTask)
        .then(() => {
          setSuccess("Task updated successfully!");
          setError("");
          setEditingTaskId(null);

          setNewTask({
            project_id: "",
            assigned_to: "",
            title: "",
            description: "",
            status: "pending",
            due_date: "",
          });

          fetchTasks();
        })
        .catch((error) => {
          console.log(error);
          setError(
            error.response?.data ||
              "Unable to create the task. Please check your information and try again.",
          );
          setSuccess("");
        });
    } else {
      axios
        .post("http://localhost:8080/tasks", newTask)
        .then(() => {
          setSuccess("Task added successfully!");
          setError("");

          setNewTask({
            project_id: "",
            assigned_to: "",
            title: "",
            description: "",
            status: "pending",
            due_date: "",
          });

          fetchTasks();
        })
        .catch((error) => {
          console.log(error);
          setError(
            error.response?.data ||
              "Unable to create the task. Please check your information and try again.",
          );
          setSuccess("");
        });
    }
  };

  // Edit a task
  const handleEdit = (task) => {
    setEditingTaskId(task.task_id);

    setNewTask({
      project_id: task.project_id,
      assigned_to: task.assigned_to,
      title: task.title,
      description: task.description,
      status: task.status,
      due_date: task.due_date ? task.due_date.toString().slice(0, 10) : "",
    });

    setSuccess("");
    setError("");
  };

  // Delete a task
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      axios
        .delete("http://localhost:8080/tasks/" + id)
        .then(() => {
          setSuccess("Task deleted successfully!");
          setError("");
          fetchTasks();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to delete task.");
          setSuccess("");
        });
    }
  };

  return (
    <div className="tasks-container">
      <h1>Tasks</h1>
      <p>View and manage project tasks.</p>

      {user && user.role === "company" && (
        <div className="create-task">
          <h2>{editingTaskId ? "Edit Task" : "Create a Task"}</h2>

          <form onSubmit={handleSubmit}>
            {!editingTaskId && (
              <>
                <input
                  type="number"
                  name="project_id"
                  placeholder="Project ID"
                  value={newTask.project_id}
                  onChange={handleInputChange}
                  required
                />

                <input
                  type="number"
                  name="assigned_to"
                  placeholder="Freelancer ID"
                  value={newTask.assigned_to}
                  onChange={handleInputChange}
                  required
                />
              </>
            )}

            <input
              type="text"
              name="title"
              placeholder="Task Title"
              value={newTask.title}
              onChange={handleInputChange}
              required
            />

            <textarea
              name="description"
              placeholder="Task Description"
              value={newTask.description}
              onChange={handleInputChange}
              required
            />

            <select
              name="status"
              value={newTask.status}
              onChange={handleInputChange}
            >
              <option value="pending">Pending</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <input
              type="date"
              name="due_date"
              value={newTask.due_date}
              onChange={handleInputChange}
              required
            />

            <button type="submit">
              {editingTaskId ? "Update Task" : "Create Task"}
            </button>

            {editingTaskId && (
              <button
                type="button"
                onClick={() => {
                  setEditingTaskId(null);
                  setNewTask({
                    project_id: "",
                    assigned_to: "",
                    title: "",
                    description: "",
                    status: "pending",
                    due_date: "",
                  });
                }}
              >
                Cancel
              </button>
            )}
          </form>

          {success && <p>{success}</p>}
          {error && <p>{error}</p>}
        </div>
      )}

      {user && (
        <div>
          <h2>{user.role === "company" ? "All Tasks" : "My Tasks"}</h2>

          {tasks.length === 0 ? (
            <p>No tasks available.</p>
          ) : (
            <div className="tasks-list">
              {tasks.map((task) => (
                <div className="task-card" key={task.task_id}>
                  <h3>Task #{task.task_id}</h3>
                  <p>Project ID: {task.project_id}</p>
                  <p>Freelancer ID: {task.assigned_to}</p>
                  <p>Title: {task.title}</p>
                  <p>Description: {task.description}</p>
                  <p>Status: {task.status}</p>
                  <p>Due Date: {task.due_date}</p>

                  {user.role === "company" && (
                    <>
                      <button onClick={() => handleEdit(task)}>Edit</button>

                      <button onClick={() => handleDelete(task.task_id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!user && <p>Please log in to view your tasks.</p>}
    </div>
  );
}

export default Tasks;
