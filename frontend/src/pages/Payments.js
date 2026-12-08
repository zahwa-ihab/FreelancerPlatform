import { useState, useEffect } from "react";
import axios from "axios";

function Payments() {
  const [payments, setPayments] = useState([]);

  const [newPayment, setNewPayment] = useState({
    project_id: "",
    company_id: "",
    freelancer_id: "",
    amount: "",
    payment_method: "",
    payment_status: "pending",
  });

  const [editingPaymentId, setEditingPaymentId] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Get all payments
  useEffect(() => {
    axios
      .get("http://localhost:8080/payments")
      .then((response) => {
        setPayments(response.data);
      })
      .catch((error) => {
        console.log(error);
        setError("Failed to load payments.");
      });
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPayment({ ...newPayment, [name]: value });
  };

  // Add or update a payment
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingPaymentId) {
      axios
        .put("http://localhost:8080/payments/" + editingPaymentId, newPayment)
        .then(() => {
          setSuccess("Payment updated successfully!");
          setError("");
          setEditingPaymentId(null);

          setNewPayment({
            project_id: "",
            company_id: "",
            freelancer_id: "",
            amount: "",
            payment_method: "",
            payment_status: "pending",
          });

          axios.get("http://localhost:8080/payments").then((response) => {
            setPayments(response.data);
          });
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to update payment.");
          setSuccess("");
        });
    } else {
      axios
        .post("http://localhost:8080/payments", newPayment)
        .then(() => {
          setSuccess("Payment added successfully!");
          setError("");

          setNewPayment({
            project_id: "",
            company_id: "",
            freelancer_id: "",
            amount: "",
            payment_method: "",
            payment_status: "pending",
          });

          axios.get("http://localhost:8080/payments").then((response) => {
            setPayments(response.data);
          });
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to add payment. Please check the entered IDs.");
          setSuccess("");
        });
    }
  };

  // Edit a payment
  const handleEdit = (payment) => {
    setEditingPaymentId(payment.payment_id);

    setNewPayment({
      project_id: payment.project_id,
      company_id: payment.company_id,
      freelancer_id: payment.freelancer_id,
      amount: payment.amount,
      payment_method: payment.payment_method,
      payment_status: payment.payment_status,
    });

    setSuccess("");
    setError("");
  };

  // Delete a payment
  const handleDelete = (paymentId) => {
    if (window.confirm("Are you sure you want to delete this payment?")) {
      axios
        .delete("http://localhost:8080/payments/" + paymentId)
        .then(() => {
          setSuccess("Payment deleted successfully!");
          setError("");

          axios.get("http://localhost:8080/payments").then((response) => {
            setPayments(response.data);
          });
        })
        .catch((error) => {
          console.log(error);
          setError("Failed to delete payment.");
          setSuccess("");
        });
    }
  };

  return (
    <div className="payments-container">
      <h1>Payments</h1>
      <p>View and manage your project payments.</p>

      <div className="create-payment">
        <h2>{editingPaymentId ? "Update Payment" : "Add New Payment"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            name="project_id"
            placeholder="Project ID"
            value={newPayment.project_id}
            onChange={handleInputChange}
            required
          />

          <input
            type="number"
            name="company_id"
            placeholder="Company User ID"
            value={newPayment.company_id}
            onChange={handleInputChange}
            required
          />

          <input
            type="number"
            name="freelancer_id"
            placeholder="Freelancer User ID"
            value={newPayment.freelancer_id}
            onChange={handleInputChange}
            required
          />

          <input
            type="number"
            name="amount"
            placeholder="Payment Amount"
            value={newPayment.amount}
            onChange={handleInputChange}
            min="0.01"
            step="0.01"
            required
          />

          <select
            name="payment_method"
            value={newPayment.payment_method}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Payment Method</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="PayPal">PayPal</option>
          </select>

          <select
            name="payment_status"
            value={newPayment.payment_status}
            onChange={handleInputChange}
            required
          >
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>

          <button type="submit">
            {editingPaymentId ? "Update Payment" : "Add Payment"}
          </button>

          {editingPaymentId && (
            <button
              type="button"
              onClick={() => {
                setEditingPaymentId(null);
                setNewPayment({
                  project_id: "",
                  company_id: "",
                  freelancer_id: "",
                  amount: "",
                  payment_method: "",
                  payment_status: "pending",
                });
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {success && <p>{success}</p>}
      {error && <p>{error}</p>}

      <div className="payments-list">
        <h2>All Payments</h2>

        {payments.length === 0 ? (
          <p>No payments found.</p>
        ) : (
          <div className="payments-grid">
            {payments.map((payment) => (
              <div className="payment-card" key={payment.payment_id}>
                <h3>Payment #{payment.payment_id}</h3>
                <p>Project ID: {payment.project_id}</p>
                <p>Company ID: {payment.company_id}</p>
                <p>Freelancer ID: {payment.freelancer_id}</p>
                <p>Amount: {payment.amount}</p>
                <p>Method: {payment.payment_method}</p>
                <p>Status: {payment.payment_status}</p>

                <button onClick={() => handleEdit(payment)}>Edit</button>
                <button onClick={() => handleDelete(payment.payment_id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Payments;
