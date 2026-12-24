
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

// Keep signup card list unchanged as requested
const products = [
 {

    id:"teacheragent",
    title: "Empower Teaching with Teacher Agent",
    category: "Teacher Agent",
    image: "/images/teacher-agent.jfif",
    description:
      "AI-powered assistant for lesson planning, question paper generation, assignment evaluation, classroom management, and personalized teaching support.",
    button: "Explore Teacher Agent →",
    route: "/agent",
  },

  {
    id: "agriculture",
    title: "Optimize Fields with Agriculture Agent",
    category: "Agriculture Agent",
    image: "/images/agri-agent.jfif",
    description:
      "Smart farming solution for crop monitoring, disease detection, irrigation optimization and yield prediction.",
    path: "/agriagent",
  },

   {
    id: "counsellor",
    title: "Autonomous AI Counsellor",
    category: "Counsellor Agent",
    image: "/images/counsellor-agent.jfif",
    description:
      "AI-powered counselling solution that provides personalized guidance, recommendations, and intelligent answers based on user requirements.",
  button: "Explore Agent →",
  path: "/aicounsellor",
},

{
  id: "ai-accelerator",
  title: "Custom Agentic RAG Workflow Builder",
  category: "Agentic RAG Workflow Builder",
  image: "/images/rag-workflow.jfif",
  description:
    "Intelligent workflow builder for creating agentic RAG workflows with document retrieval, AI agents, and LLM-powered responses.",
  button: "Explore Agent →",
  path: "/ai-accelerator",
},

{
  id: "smart-document",
  title: "Manage Documents with Smart Document Engine",
  category: "Smart Document Engine",
  image: "/images/smart-document.jfif",
  description:
    "Smart document solution for uploading, processing, searching, retrieving, and interacting with information from documents using AI.",
  button: "Explore Agent →",
  path: "/smartdocument",
},

{
  id: "bankingagent",
  title: "Automate Intelligent Billing",
  category: "Intelligent Billing Application",
  image: "/images/bank-agent.jfif",
  description:
    "Intelligent billing solution for automating billing operations, processing billing information, and providing AI-powered billing assistance.",
  button: "Explore Agent →",
  path: "/bankingagent",
},

{
  id: "capcounsellor",
  title: "Get Admission Guidance with CAP Round Counsellor",
  category: "CAP Round Counsellor",
  image: "/images/cap-counsellor.jfif",
  description:
    "AI-powered counselling solution for CAP round admission guidance, college preferences, cutoff analysis, and personalized college recommendations.",
  button: "Explore Agent →",
  path: "/capcounsellor",
}
  

];

const getFieldErrors = ({ name, username, email, mobileNumber, password }) => {
  const errors = {};
  const normalizedName = name.trim();
  const normalizedEmail = email.trim();
  const normalizedMobile = mobileNumber.trim();

  if (!normalizedName) errors.name = "This field is required.";
  else if (!/^[A-Za-z]+ +[A-Za-z]+(?: +[A-Za-z]+)*$/.test(normalizedName)) {
    errors.name = "Please enter a valid full name with at least a first and last name, using only letters and spaces.";
  }
  if (!username.trim()) errors.username = "This field is required.";
  if (!normalizedEmail) errors.email = "This field is required.";
  else if (normalizedEmail.length > 254 || /\s/.test(normalizedEmail) ||
      !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(normalizedEmail)) {
    errors.email = "Enter a valid email address with no spaces and a valid domain (maximum 254 characters).";
  }
  if (!normalizedMobile) errors.mobileNumber = "This field is required.";
  else if (!/^[0-9]+$/.test(normalizedMobile) || Number(normalizedMobile[0]) < 6) {
    errors.mobileNumber = "Please enter a valid mobile number.";
  } else if (normalizedMobile.length < 10) {
    errors.mobileNumber = "Must contain exactly 10 digits.";
  } else if (!/^[6-9][0-9]{9}$/.test(normalizedMobile)) {
    errors.mobileNumber = "Please enter a valid mobile number.";
  }
  if (!password) errors.password = "This field is required.";
  else if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  return errors;
};

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  const [selectedAgents, setSelectedAgents] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [activeField, setActiveField] = useState(null);

  const updateField = (field, value) => {
    const values = { name, username, email, mobileNumber, password, [field]: value };
    if (field === "email") values.email = value.trim();
    setFieldErrors(getFieldErrors(values));
    setActiveField(field);
    if (field === "name") setName(value);
    if (field === "username") setUsername(value);
    if (field === "email") setEmail(value);
    if (field === "mobileNumber") setMobileNumber(value);
    if (field === "password") setPassword(value);
    setError("");
    setSuccess("");
  };

  const handleAgentChange = (agentId) => {
    setSelectedAgents((previous) => {
      if (previous.includes(agentId)) {
        return previous.filter((id) => id !== agentId);
      }

      return [...previous, agentId];
    });
    setError("");
    setSuccess("");
  };

  const handleSelectAll = () => {
    if (selectedAgents.length === products.length) {
      setSelectedAgents([]);
    } else {
      setSelectedAgents(products.map((product) => product.id));
    }
    setError("");
    setSuccess("");
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim();
    const normalizedMobile = mobileNumber.trim();
    const validationErrors = getFieldErrors({ name, username, email, mobileNumber, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setActiveField(Object.keys(validationErrors)[0]);
      return;
    }

    if (selectedAgents.length === 0) {
      setError("Please select at least one agent.");
      return;
    }

    const userData = {
      fullName: normalizedName,
      username: username.trim(),
      email: normalizedEmail,
      mobileNumber: normalizedMobile,
      password,
      allowedAgents: selectedAgents,
    };

    let accountCreated = false;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/dnyanaisignup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(userData),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Signup failed. Please try again.");
        return;
      }

      accountCreated = true;
      setSuccess("Account created successfully. Redirecting to login...");
      window.setTimeout(() => navigate("/login"), 1200);
    } catch (signupError) {
      console.error("Signup API Error:", signupError);
      setError("Could not connect to the server. Please try again later.");
    } finally {
      if (!accountCreated) {
        setIsSubmitting(false);
      }
    }
  };

  const allAgentsSelected = selectedAgents.length === products.length;

  return (
    <main className="signup-page">
      <section className="signup-container" aria-labelledby="signupTitle">
        <header className="signup-header">
          <div className="signup-logo">
            <img src="/images/dnyai-logo.jpeg" alt="DnyanAI logo" />
          </div>
          <h1 id="signupTitle">Create Account</h1>
          <p>Create your account and select the agents you want to access.</p>
        </header>

        <form id="signupForm" onSubmit={handleSignup} noValidate>
          <div className="signup-input-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your name"
              autoComplete="name"
              pattern="[A-Za-z]+( +[A-Za-z]+)*"
              title="Use A–Z letters and spaces between words."
              value={name}
              aria-invalid={activeField === "name" && Boolean(fieldErrors.name)}
              aria-describedby={activeField === "name" && fieldErrors.name ? "fullNameError" : undefined}
              onChange={(event) => updateField("name", event.target.value)}
              required
            />
            {activeField === "name" && fieldErrors.name && <p className="field-error" id="fullNameError">{fieldErrors.name}</p>}
          </div>

          <div className="signup-input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              aria-invalid={activeField === "username" && Boolean(fieldErrors.username)}
              aria-describedby={activeField === "username" && fieldErrors.username ? "usernameError" : undefined}
              onChange={(event) => updateField("username", event.target.value)}
              required
            />
            {activeField === "username" && fieldErrors.username && <p className="field-error" id="usernameError">{fieldErrors.username}</p>}
          </div>

          <div className="signup-input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              maxLength={254}
              value={email}
              aria-invalid={activeField === "email" && Boolean(fieldErrors.email)}
              aria-describedby={activeField === "email" && fieldErrors.email ? "emailError" : undefined}
              onChange={(event) => updateField("email", event.target.value)}
              required
            />
            {activeField === "email" && fieldErrors.email && <p className="field-error" id="emailError">{fieldErrors.email}</p>}
          </div>

          <div className="signup-input-group">
            <label htmlFor="mobileNumber">Mobile Number</label>
            <input
              id="mobileNumber"
              name="mobileNumber"
              type="tel"
              placeholder="Enter your mobile number"
              autoComplete="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              title="Enter 10 digits starting with 6, 7, 8, or 9."
              value={mobileNumber}
              aria-invalid={activeField === "mobileNumber" && Boolean(fieldErrors.mobileNumber)}
              aria-describedby={activeField === "mobileNumber" && fieldErrors.mobileNumber ? "mobileNumberError" : undefined}
              onChange={(event) => updateField("mobileNumber", event.target.value)}
              required
            />
            {activeField === "mobileNumber" && fieldErrors.mobileNumber && <p className="field-error" id="mobileNumberError">{fieldErrors.mobileNumber}</p>}
          </div>

          <div className="signup-input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              aria-invalid={activeField === "password" && Boolean(fieldErrors.password)}
              aria-describedby={activeField === "password" && fieldErrors.password ? "passwordError" : undefined}
              onChange={(event) => updateField("password", event.target.value)}
              required
            />
            {activeField === "password" && fieldErrors.password && <p className="field-error" id="passwordError">{fieldErrors.password}</p>}
          </div>

          <div className="agents-header">
            <div>
              <h2>Select Agents</h2>
              <p>Choose the agents this account can access.</p>
            </div>
            <button
              id="selectAllAgents"
              className="select-all-btn"
              type="button"
              onClick={handleSelectAll}
            >
              {allAgentsSelected ? "Unselect All" : "Select All"}
            </button>
          </div>

          <div className="signup-agents-grid">
            {products.map((product) => {
              const isSelected = selectedAgents.includes(product.id);

              return (
                <label
                  key={product.id}
                  className={`signup-agent-card${isSelected ? " selected" : ""}`}
                >
                  <span className="agent-checkbox">
                    <input
                      type="checkbox"
                      name="allowedAgents"
                      value={product.id}
                      checked={isSelected}
                      onChange={() => handleAgentChange(product.id)}
                    />
                  </span>
                  <span className="signup-agent-image">
                    <img src={product.image} alt="" />
                  </span>
                  <span className="signup-agent-content">
                    <span className="signup-agent-category">{product.category}</span>
                    <span className="signup-agent-title">{product.title}</span>
                    <span className="signup-agent-description">{product.description}</span>
                  </span>
                </label>
              );
            })}
          </div>

          <p id="selectedInfo" className="selected-info" aria-live="polite">
            {selectedAgents.length} of {products.length} selected
          </p>

          <p
            id="formMessage"
            className={`form-message${error ? " signup-error" : ""}${success ? " signup-success" : ""}`}
            role={error ? "alert" : "status"}
            aria-live="polite"
            hidden={!error && !success}
          >
            {error || success}
          </p>

          <button
            id="signupButton"
            className="signup-btn"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (success ? "Account Created" : "Creating Account...") : "Create Account"}
          </button>
        </form>

        <p className="already-account">
          Already have an account?
          <button type="button" onClick={() => navigate("/login")}>
            Login
          </button>
        </p>
      </section>
    </main>
  );
}

export default Signup;
