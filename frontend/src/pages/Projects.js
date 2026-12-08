import { useState, useEffect } from "react";
import axios from "axios";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingProjectId, setEditingProjectId] = useState(null);

  const [newProject, setNewProject] = useState({
    company_id: "",
    title: "",
    description: "",
    category: "",
    budget: "",
    deadline: "",
    status: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setNewProject({
      ...newProject,
      [name]: value,
    });
  };

  const fetchProjects = () => {
    setLoading(true);
    setError("");

    axios
      .get("http://localhost:8080/projects")
      .then((response) => {
        setProjects(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setError("Failed to load projects. Please try again.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Add or update a project
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingProjectId) {
      axios
        .put("http://localhost:8080/projects/" + editingProjectId, newProject)
        .then(() => {
          setSuccess("Project updated successfully!");
          setError("");
          setEditingProjectId(null);

          setNewProject({
            company_id: "",
            title: "",
            description: "",
            category: "",
            budget: "",
            deadline: "",
            status: "",
          });

          fetchProjects();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to update project.");
          setSuccess("");
        });
    } else {
      axios
        .post("http://localhost:8080/projects", newProject)
        .then((response) => {
          console.log("Project created:", response.data);

          setSuccess("Project created successfully!");
          setError("");

          setNewProject({
            company_id: "",
            title: "",
            description: "",
            category: "",
            budget: "",
            deadline: "",
            status: "",
          });

          fetchProjects();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to create project. Please try again.");
          setSuccess("");
        });
    }
  };

  // Edit a project
  const handleEdit = (project) => {
    setEditingProjectId(project.project_id);

    setNewProject({
      company_id: project.company_id,
      title: project.title || "",
      description: project.description || "",
      category: project.category || "",
      budget: project.budget || "",
      deadline: project.deadline ? String(project.deadline).slice(0, 10) : "",
      status: project.status || "",
    });

    setSuccess("");
    setError("");
  };

  // Delete a project
  const handleDelete = (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      axios
        .delete("http://localhost:8080/projects/" + projectId)
        .then(() => {
          setSuccess("Project deleted successfully!");
          setError("");
          fetchProjects();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to delete project.");
          setSuccess("");
        });
    }
  };

  return (
    <div className="projects-container">
      <h1>Available Projects</h1>
      <p>Explore projects and find your next opportunity.</p>

      <div className="create-project">
        <h2>{editingProjectId ? "Update Project" : "Create a New Project"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            name="company_id"
            placeholder="Company ID"
            value={newProject.company_id}
            onChange={handleInputChange}
            required
          />

          <input
            type="text"
            name="title"
            placeholder="Project Title"
            value={newProject.title}
            onChange={handleInputChange}
            required
          />

          <textarea
            name="description"
            placeholder="Project Description"
            value={newProject.description}
            onChange={handleInputChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Project Category"
            value={newProject.category}
            onChange={handleInputChange}
            required
          />

          <input
            type="number"
            name="budget"
            placeholder="Budget"
            value={newProject.budget}
            onChange={handleInputChange}
            required
          />

          <input
            type="date"
            name="deadline"
            value={newProject.deadline}
            onChange={handleInputChange}
            required
          />

          {editingProjectId && (
            <select
              name="status"
              value={newProject.status}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Project Status</option>
              <option value="open">Open</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          )}

          <button type="submit">
            {editingProjectId ? "Update Project" : "Create Project"}
          </button>
        </form>

        {success && <p>{success}</p>}
        {error && <p>{error}</p>}
      </div>

      {loading ? (
        <p>Loading projects...</p>
      ) : error && projects.length === 0 ? (
        <p>{error}</p>
      ) : (
        <div className="projects-list">
          {projects.map((project) => (
            <div className="project-card" key={project.project_id}>
              <h3>{project.title || "Untitled Project"}</h3>
              <p>{project.description}</p>
              <p className="project-budget">Budget: {project.budget}</p>
              <p className="project-status">
                Status: {project.status || "Not specified"}
              </p>

              <button onClick={() => handleEdit(project)}>Edit</button>

              <button onClick={() => handleDelete(project.project_id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Projects;
