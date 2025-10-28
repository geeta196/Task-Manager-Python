import React, { useEffect, useState } from "react";
import axios from "axios";
import "./EmployeeApp.css"; // ✅ Import the CSS file

function EmployeeApp() {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState("");
  const [search, setSearch] = useState("");

  const API = "http://127.0.0.1:5000";

  // ---------------- FETCH ALL EMPLOYEES ----------------
  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees:", err);
      alert("Server not reachable!");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // ---------------- ADD EMPLOYEE ----------------
  const addEmployee = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      fd.append("position", position);
      await axios.post(`${API}/employees`, fd);
      setName("");
      setEmail("");
      setPosition("");
      fetchEmployees();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Error adding employee");
    }
  };

  // ---------------- DELETE EMPLOYEE ----------------
  const deleteEmployee = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      const fd = new FormData();
      fd.append("employee_id", id);
      await axios.post(`${API}/employees/delete`, fd);
      fetchEmployees();
    } catch (err) {
      console.error(err);
      alert("Failed to delete employee");
    }
  };

  // ---------------- UPDATE EMPLOYEE ----------------
  const updateEmployee = async (id) => {
    const newName = prompt("Enter new name (leave blank to skip):");
    const newEmail = prompt("Enter new email (leave blank to skip):");
    const newPosition = prompt("Enter new position (leave blank to skip):");

    const fd = new FormData();
    fd.append("employee_id", id);
    if (newName) fd.append("name", newName);
    if (newEmail) fd.append("email", newEmail);
    if (newPosition) fd.append("position", newPosition);

    try {
      await axios.post(`${API}/employees/update`, fd);
      fetchEmployees();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Error updating employee");
    }
  };

  // ---------------- SEARCH EMPLOYEE ----------------
  const searchEmployees = async (e) => {
    e.preventDefault();
    if (!search) {
      fetchEmployees();
      return;
    }
    try {
      const fd = new FormData();
      fd.append("name", search);
      const res = await axios.post(`${API}/employees/search`, fd);
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
      alert("No employees found or error in search");
      setEmployees([]);
    }
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <h1>Employee Manager</h1>
      </nav>

      <div className="content">
        <h2 className="title">Manage Your Employees</h2>

        {/* Add Employee Form */}
        <form onSubmit={addEmployee} className="form">
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            placeholder="Position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
          />
          <button type="submit" className="btn primary">Add Employee</button>
        </form>

        {/* Search Form */}
        <form onSubmit={searchEmployees} className="form search-form">
          <input
            placeholder="Search by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn">Search</button>
          <button type="button" className="btn reset" onClick={fetchEmployees}>
            Reset
          </button>
        </form>

        {/* Employee List */}
        <ul className="employee-list">
          {employees.map((e) => (
            <li key={e.id} className="employee-item">
              <div>
                <strong>{e.name}</strong> <br />
                <span>{e.email}</span> <br />
                <em>{e.position}</em>
              </div>
              <div className="actions">
                <button className="btn edit" onClick={() => updateEmployee(e.id)}>Edit</button>
                <button className="btn delete" onClick={() => deleteEmployee(e.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default EmployeeApp;
