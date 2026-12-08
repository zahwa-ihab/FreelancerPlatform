import { useState, useEffect, useContext } from "react";
import axios from "axios";
import UserContext from "../context/UserContext";

function Messages() {
  const { user } = useContext(UserContext);

  const [messages, setMessages] = useState([]);

  const [newMessage, setNewMessage] = useState({
    receiver_id: "",
    project_id: "",
    message_content: "",
  });

  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editedContent, setEditedContent] = useState("");

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Get messages belonging to the logged-in user
  const fetchMessages = () => {
    if (user) {
      axios
        .get("http://localhost:8080/messages/user/" + user.user_id)
        .then((response) => {
          setMessages(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load messages.");
        });
    }
  };

  useEffect(() => {
    if (user) {
      axios
        .get("http://localhost:8080/messages/user/" + user.user_id)
        .then((response) => {
          setMessages(response.data);
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to load messages.");
        });
    }
  }, [user]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setNewMessage({ ...newMessage, [name]: value });
  };

  // Send a new message
  const handleSubmit = (e) => {
    e.preventDefault();

    const messageData = {
      sender_id: user.user_id,
      receiver_id: newMessage.receiver_id,
      project_id: newMessage.project_id,
      message_content: newMessage.message_content,
    };

    axios
      .post("http://localhost:8080/messages", messageData)
      .then(() => {
        setSuccess("Message sent successfully!");
        setError("");

        setNewMessage({
          receiver_id: "",
          project_id: "",
          message_content: "",
        });

        fetchMessages();
      })
      .catch((error) => {
        console.log(error);
        setError(error.response?.data?.message || "Failed to send message.");
        setSuccess("");
      });
  };

  // Edit a message
  const handleEdit = (message) => {
    setEditingMessageId(message.message_id);
    setEditedContent(message.message_content);
    setSuccess("");
    setError("");
  };

  // Save updated message
  const handleUpdate = (message) => {
    axios
      .put("http://localhost:8080/messages/" + message.message_id, {
        message_content: editedContent,
        is_read: message.is_read,
      })
      .then(() => {
        setSuccess("Message updated successfully!");
        setError("");
        setEditingMessageId(null);
        setEditedContent("");
        fetchMessages();
      })
      .catch((error) => {
        console.log(error);
        setError(error.response?.data || "Failed to update message.");
        setSuccess("");
      });
  };

  // Delete a message
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      axios
        .delete("http://localhost:8080/messages/" + id)
        .then(() => {
          setSuccess("Message deleted successfully!");
          setError("");
          fetchMessages();
        })
        .catch((error) => {
          console.log(error);
          setError(error.response?.data || "Failed to delete message.");
          setSuccess("");
        });
    }
  };

  return (
    <div className="messages-container">
      <h1>Messages</h1>
      <p>View your sent and received messages.</p>

      {!user && <p>Please log in to view your messages.</p>}

      {user && (
        <div className="send-message">
          <h2>Send a Message</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="number"
              name="receiver_id"
              placeholder="Receiver User ID"
              value={newMessage.receiver_id}
              onChange={handleInputChange}
              required
            />

            <input
              type="number"
              name="project_id"
              placeholder="Project ID"
              value={newMessage.project_id}
              onChange={handleInputChange}
              required
            />

            <textarea
              name="message_content"
              placeholder="Write your message"
              value={newMessage.message_content}
              onChange={handleInputChange}
              required
            />

            <button type="submit">Send Message</button>
          </form>
        </div>
      )}

      {success && <p>{success}</p>}
      {error && <p>{error}</p>}

      {user && (
        <div className="messages-list">
          <h2>Your Messages</h2>

          {messages.length === 0 ? (
            <p>You have no messages yet.</p>
          ) : (
            <div className="messages-grid">
              {messages.map((message) => (
                <div className="message-card" key={message.message_id}>
                  <h3>Message #{message.message_id}</h3>

                  <p>From User: {message.sender_id}</p>
                  <p>To User: {message.receiver_id}</p>
                  <p>Project ID: {message.project_id}</p>

                  {editingMessageId === message.message_id ? (
                    <>
                      <textarea
                        value={editedContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                      />

                      <button
                        onClick={() => handleUpdate(message)}
                        disabled={!editedContent.trim()}
                      >
                        Save Changes
                      </button>

                      <button
                        onClick={() => {
                          setEditingMessageId(null);
                          setEditedContent("");
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <p>Message: {message.message_content}</p>
                  )}

                  <p>Status: {message.is_read ? "Read" : "Unread"}</p>

                  {message.sender_id === user.user_id && (
                    <>
                      <button onClick={() => handleEdit(message)}>Edit</button>

                      <button onClick={() => handleDelete(message.message_id)}>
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
    </div>
  );
}

export default Messages;
