import { useState, useEffect, useContext } from "react";
import axios from "axios";
import UserContext from "../context/UserContext";

function Applications() {
  const { user } = useContext(UserContext);

  const [applications, setApplications] = useState([]);
  const [editingApplicationId, setEditingApplicationId] = useState(null);

  const [newApplication, setNewApplication] = useState({
    project_id: "",
    proposal: "",
    proposed_budget: "",
    status: "pending",
  });

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Get all applications
  const fetchApplications = () => {
    axios
      .get("http://localhost:8080/applications")
      .then((response) => {
        setApplications(response.data);
      })
      .catch((error) => {
        console.log(error);
        setError("Failed to load applications.");
      });
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setNewApplication({
      ...newApplication,
      [name]: value,
    });
  };

  // Add or update an application
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingApplicationId) {
      axios
        .put(
          "http://localhost:8080/applications/" + editingApplicationId,
          newApplication,
        )
        .then(() => {
          setSuccess("Application updated successfully!");
          setError("");
          setEditingApplicationId(null);

          setNewApplication({
            project_id: "",
            proposal: "",
            proposed_budget: "",
            status: "pending",
          });

          fetchApplications();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to update application.");
          setSuccess("");
        });
    } else {
      const applicationData = {
        ...newApplication,
        freelancer_id: user.user_id,
      };

      axios
        .post("http://localhost:8080/applications", applicationData)
        .then(() => {
          setSuccess("Application submitted successfully!");
          setError("");

          setNewApplication({
            project_id: "",
            proposal: "",
            proposed_budget: "",
            status: "pending",
          });

          fetchApplications();
        })
        .catch((error) => {
          console.log(error);

          if (error.response && error.response.data.includes("foreign key")) {
            setError(
              "The project ID you entered does not exist. Please enter a valid project ID.",
            );
          } else {
            setError(
              "Unable to submit your application. Please check your information and try again.",
            );
          }

          setSuccess("");
        });
    }
  };

  // Edit an application
  const handleEdit = (application) => {
    setEditingApplicationId(application.application_id);

    setNewApplication({
      project_id: application.project_id,
      proposal: application.proposal || "",
      proposed_budget: application.proposed_budget || "",
      status: application.status || "pending",
    });

    setSuccess("");
    setError("");
  };

  // Delete an application
  const handleDelete = (applicationId) => {
    if (window.confirm("Are you sure you want to delete this application?")) {
      axios
        .delete("http://localhost:8080/applications/" + applicationId)
        .then(() => {
          setSuccess("Application deleted successfully!");
          setError("");
          fetchApplications();
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to delete application.");
          setSuccess("");
        });
    }
  };

  return (
    <div className="applications-container">
      <h1>Applications</h1>
      <p>View and submit project applications.</p>

      {user && (user.role === "freelancer" || editingApplicationId) ? (
        <div className="create-application">
          <h2>
            {editingApplicationId
              ? "Update Application"
              : "Apply for a Project"}
          </h2>

          <form onSubmit={handleSubmit}>
            {!editingApplicationId && (
              <input
                type="number"
                name="project_id"
                placeholder="Project ID"
                value={newApplication.project_id}
                onChange={handleInputChange}
                required
              />
            )}

            <textarea
              name="proposal"
              placeholder="Write your proposal"
              value={newApplication.proposal}
              onChange={handleInputChange}
              required
            />

            <input
              type="number"
              name="proposed_budget"
              placeholder="Your Proposed Budget"
              value={newApplication.proposed_budget}
              onChange={handleInputChange}
              required
            />

            {editingApplicationId && (
              <select
                name="status"
                value={newApplication.status}
                onChange={handleInputChange}
                required
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            )}

            <button type="submit">
              {editingApplicationId
                ? "Update Application"
                : "Submit Application"}
            </button>

            {editingApplicationId && (
              <button
                type="button"
                onClick={() => {
                  setEditingApplicationId(null);
                  setNewApplication({
                    project_id: "",
                    proposal: "",
                    proposed_budget: "",
                    status: "pending",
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
      ) : (
        <p>Please log in as a freelancer to submit an application.</p>
      )}

      <h2>All Applications</h2>

      {success && <p>{success}</p>}
      {error && <p>{error}</p>}

      <div className="applications-list">
        {applications.map((application) => (
          <div className="application-card" key={application.application_id}>
            <h3>Application #{application.application_id}</h3>

            <p>Project ID: {application.project_id}</p>
            <p>Freelancer ID: {application.freelancer_id}</p>
            <p>Proposal: {application.proposal}</p>
            <p>Proposed Budget: {application.proposed_budget}</p>
            <p>Status: {application.status}</p>

            <button onClick={() => handleDelete(application.application_id)}>
              Delete
            </button>

            <button onClick={() => handleEdit(application)}>Edit</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Applications;
