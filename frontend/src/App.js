import { useState, useEffect } from "react";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [employees, setEmployees] = useState([]);
  const [view, setView] = useState("dashboard");

  const role = localStorage.getItem("role");

  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [deadline, setDeadline] = useState("");

  const [editingTaskId, setEditingTaskId] = useState(null);

  useEffect(() => {
    if (role === "admin") fetchEmployees();
  }, [role]);

  const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "#f4f6f8"
  },

  card: {
  background: "#ffffff",
  padding: "30px",
  borderRadius: "12px",
  width: "420px",
  boxShadow: "0 6px 20px rgba(0,0,0,0.08)"
},

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid #dcdcdc",
    outline: "none",
    fontSize: "14px"
  },

  btn: {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "500",
  fontSize: "14px",
  transition: "0.2s ease"
}
};

  const handleLogin = async () => {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) return alert(data);

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    window.location.reload();
  };

const handleSignup = async () => {
  if (!name || !email || !password) {
    alert("Please fill all fields");
    return;
  }

  const res = await fetch("http://localhost:5000/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data);
    return;
  }

  alert("Account created successfully");

  // ✅ IMPORTANT LINE (refresh dropdown)
  fetchEmployees();

  setIsSignup(false);
};

  const fetchEmployees = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/auth/employees", {
      headers: { Authorization: `Bearer ${token}`}
    });
    const data = await res.json();

if (!res.ok) {
  alert(data);
  setEmployees([]); // IMPORTANT
  return;
}

setEmployees(data);
  };

  const handleCreateTask = async () => {
    if (!title || !description || !assignedTo ) {
      alert("Fill all fields");
      return;
    }

    const token = localStorage.getItem("token");

    await fetch("http://localhost:5000/api/tasks/create", {
      method: "POST",
      headers: {
        "Content-Type":"application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, description, assignedTo, deadline })
    });

    alert("Task Created");
    setTitle("");
    setDescription("");
    setAssignedTo("");
    setDeadline("");
  };

const handleUpdateTask = async () => {
  const token = localStorage.getItem("token");

  await fetch(`http://localhost:5000/api/tasks/edit/${editingTaskId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title,
      description,
      deadline
    })
  });

  alert("Task Updated");

  setEditingTaskId(null);
  setTitle("");
  setDescription("");
  setDeadline("");

  fetchAllTasks();
};

  const fetchAllTasks = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/tasks/all", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

if (!res.ok) {
  alert(data);
  setTasks([]);
  return;
}

setTasks(data);
  };

  const fetchTasks = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/tasks/my", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

if (!res.ok) {
  alert(data);
  setTasks([]);
  return;
}

setTasks(data);
  };

  const updateTask = async (id) => {
    const token = localStorage.getItem("token");

    await fetch(`http://localhost:5000/api/tasks/update/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type":"application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status: "completed" })
    });

    fetchTasks();
  };

  const handleEditClick = (task) => {
  console.log("Edit clicked", task);

  setEditingTaskId(task._id);
  setTitle(task.title);
  setDescription(task.description);
  setDeadline(task.deadline ? task.deadline.split("T")[0] : "");

  // ✅ THIS IS THE FIX
  setView("dashboard");
};

  const deleteTask = async (id) => {
  const token = localStorage.getItem("token");

  const confirmDelete = window.confirm("Are you sure you want to delete this task?");
  if (!confirmDelete) return;

  await fetch(`http://localhost:5000/api/tasks/delete/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  // refresh list
  fetchAllTasks();
};
  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };
const handleFileUpload = async (e, taskId) => {
  const file = e.target.files[0];
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);

  await fetch(`http://localhost:5000/api/tasks/upload/${taskId}`, {
    method: "POST",
    headers: {
  Authorization: `Bearer ${token}`
},
    body: formData
  });

  alert("File uploaded");
  fetchTasks();
};

const verifyTask = async (id) => {
  const token = localStorage.getItem("token");

  await fetch(`http://localhost:5000/api/tasks/verify/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  fetchAllTasks();
};

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        {!role ? (
  <>
    <h2 style={{ textAlign: "center" }}>
      {isSignup ? "Register" : "Login"}
    </h2>

    {isSignup && (
      <input
        style={styles.input}
        placeholder="Name"
        onChange={(e) => setName(e.target.value)}
      />
    )}

    <input
      style={styles.input}
      placeholder="Email"
      onChange={(e) => setEmail(e.target.value)}
    />

    <div style={{ position: "relative", width: "100%" }}>
  <input
    style={styles.input}
    type={showPassword ? "text" : "password"}
    placeholder="Password"
    onChange={(e) => setPassword(e.target.value)}
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    style={{
      position: "absolute",
      right: "5px",
      top: "50%",
      transform: "translateY(-50%)",
      background: "none",
      border: "none",
      cursor: "pointer",
      fontSize: "12px",
      color: "#2563eb"
    }}
  >
    {showPassword ? "Hide" : "Show"}
  </button>
</div>

    {!isSignup ? (
      <>
        <button
          style={{ ...styles.btn, background: "#2563eb", color: "white" }}
          onClick={handleLogin}
        >
          Login
        </button>

        <p style={{ textAlign: "center", marginTop: "10px" }}>
          New user?
        </p>

        <button
          style={{ ...styles.btn, background: "#e5e7eb" }}
          onClick={() => setIsSignup(true)}
        >
          Create Account
        </button>
      </>
    ) : (
      <>
        <button
          style={{ ...styles.btn, background: "#16a34a", color: "white" }}
          onClick={handleSignup}
        >
          Register
        </button>

        <p style={{ textAlign: "center", marginTop: "10px" }}>
          Already have an account?
        </p>

        <button
          style={{ ...styles.btn, background: "#e5e7eb" }}
          onClick={() => setIsSignup(false)}
        >
          Back to Login
        </button>
      </>
    )}
  </>
        ) : role === "admin" ? (
          <>
            {view === "dashboard" && (
              <>
                <h2 style={{textAlign:"center"}}>Admin Dashboard</h2>

                <button
                  style={{...styles.btn, background:"#007bff", color:"white"}}
                  onClick={() => {
                    fetchAllTasks();
                    setView("tasks");
                  }}
                >
                  View All Tasks
                </button>

                <input style={styles.input} placeholder="Title" value={title} onChange={(e)=>setTitle(e.target.value)} />
                <input style={styles.input} placeholder="Description" value={description} onChange={(e)=>setDescription(e.target.value)} />
                  <input
  style={styles.input}
  type="date"
  value={deadline}
  onChange={(e) => setDeadline(e.target.value)}
/>
                <select style={styles.input} value={assignedTo} onChange={(e)=>setAssignedTo(e.target.value)}>
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.name}</option>
                  ))}
                </select>

                <button
  onClick={editingTaskId ? handleUpdateTask : handleCreateTask}
>
  {editingTaskId ? "Update Task" : "Create Task"}
</button>
              </>
            )}

            {view === "tasks" && (
              <>
                <h2 style={{textAlign:"center"}}>All Tasks</h2>
                <div style={{ marginBottom: "10px" }}>
                  <div style={{ marginBottom: "10px" }}>
  <button
    onClick={() => setFilter("all")}
    style={{
      padding: "6px 10px",
      marginRight: "5px",
      background: filter === "all" ? "#2563eb" : "#e5e7eb",
      color: filter === "all" ? "white" : "black",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    }}
  >
    All
  </button>

  <button
    onClick={() => setFilter("pending")}
    style={{
      padding: "6px 10px",
      marginRight: "5px",
      background: filter === "pending" ? "#2563eb" : "#e5e7eb",
      color: filter === "pending" ? "white" : "black",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    }}
  >
    Pending
  </button>

  <button
    onClick={() => setFilter("completed")}
    style={{
      padding: "6px 10px",
      background: filter === "completed" ? "#2563eb" : "#e5e7eb",
      color: filter === "completed" ? "white" : "black",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    }}
  >
    Completed
  </button>
</div>
                </div>
                <button style={{...styles.btn, background:"gray", color:"white"}} onClick={() => setView("dashboard")}>
                  ← Back
                </button>

                {tasks
                  .filter(task => {
                    if (filter === "all") return true;
                    return task.status === filter;
                  })
                  .map(task => (
                  <div key={task._id} 
                  style={{
                  border: "1px solid #e5e7eb",
                  padding: "15px",
                  borderRadius: "12px",
                  marginBottom: "12px",
                  background: "#ffffff",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
                  }}>
                    <h4>{task.title}</h4>
                    <p>{task.description}</p>
                    <p>Status: {task.status}</p>
                    <p style={{
                    color: task.deadline && new Date(task.deadline) < new Date() ? "red" : "black"
                    }}>
                    Deadline: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"}
                    </p>
                    {task.proof && (
  <>
    <a
      href={`http://localhost:5000/uploads/${task.proof}`}
      target="_blank"
      rel="noreferrer"
      style={{ display: "block", marginTop: "5px", color: "blue" }}
    >
      View Proof
    </a>

    {!task.verified && (
      <button
        style={{
          marginTop: "6px",
          background: "green",
          color: "white",
          border: "none",
          padding: "6px",
          borderRadius: "6px",
          cursor: "pointer"
        }}
        onClick={() => verifyTask(task._id)}
      >
        Mark Complete
      </button>
    )}
  </>
)}
                    <button
                    style={{
                      marginTop: "6px",
                      marginRight: "6px",
                      background: "#f59e0b",
                      color: "white",
                      border: "none",
                      padding: "6px",
                      borderRadius: "6px",
                      cursor: "pointer"
                    }}
                    onClick={() => handleEditClick(task)}
                  >
                    Edit
                  </button>
                    <button
                    style={{
                      marginTop: "8px",
                      background: "#dc2626",
                      color: "white",
                      border: "none",
                      padding: "8px",
                      borderRadius: "6px",
                      cursor: "pointer"
                    }}
                    onClick={() => deleteTask(task._id)}
                  >
                    Delete
                  </button>
                  </div>
                ))}

                <button style={{...styles.btn, background:"gray", color:"white"}} onClick={() => setView("dashboard")}>
                  ← Back
                </button>
              </>
            )}

            <button style={{...styles.btn, background:"red", color:"white"}} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            {view === "dashboard" && (
              <>
                <h2 style={{textAlign:"center"}}>Employee Dashboard</h2>

                <button
                  style={{...styles.btn, background:"#007bff", color:"white"}}
                  onClick={() => {
                    fetchTasks();
                    setView("tasks");
                  }}
                >
                  View My Tasks
                </button>
              </>
            )}

            {view === "tasks" && (
              <>
                <h2 style={{textAlign:"center"}}>My Tasks</h2>

                <button style={{...styles.btn, background:"gray", color:"white"}} onClick={() => setView("dashboard")}>
                  ← Back
                </button>

                {tasks
                    .filter(task => {
                      if (filter === "all") return true;
                      return task.status === filter;
                    })
                    .map(task => (
                  <div key={task._id} style={{
                                    border: "1px solid #e5e7eb",
                                    padding: "15px",
                                    borderRadius: "12px",
                                    marginBottom: "12px",
                                    background: "#ffffff",
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
                                    }}>
                    <h4>{task.title}</h4>
                    <p>{task.description}</p>
                    <p>Status: {task.status}</p>
                  <p style={{
  color: task.deadline && new Date(task.deadline) < new Date() ? "red" : "black"
}}>
  Deadline: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"}
</p>
                    <input
                      type="file"
                      onChange={(e) => handleFileUpload(e, task._id)}
                    />
                    
                  </div>
                ))}

                <button style={{...styles.btn, background:"gray", color:"white"}} onClick={() => setView("dashboard")}>
                  ← Back
                </button>
              </>
            )}

            <button style={{...styles.btn, background:"red", color:"white"}} onClick={handleLogout}>
              Logout
            </button>
          </>
        )}

      </div>
    </div>
  );
}

export default App;