require("dotenv").config();

const cookieParser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const path = require("path");
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const app = express();
const port = Number(process.env.PORT || 5000);
const cookieName = "dnyanai_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const allowedAgents = new Set([
  "teacheragent",
  "agriculture",
  "counsellor",
  "ai-accelerator",
  "smart-document",
  "bankingagent",
  "capcounsellor",
]);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to start the auth API.");
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
}

const trustProxyHops = process.env.TRUST_PROXY_HOPS;
if (trustProxyHops && !/^\d+$/.test(trustProxyHops)) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const publicUser = (row) => {
  let userAgents = row.allowed_agents;

  if (typeof userAgents === "string") {
    try {
      const parsedAgents = userAgents ? JSON.parse(userAgents) : [];
      userAgents = Array.isArray(parsedAgents)
        ? parsedAgents
        : userAgents.split(",").map((agentId) => agentId.trim()).filter(Boolean);
    } catch {
      userAgents = userAgents.split(",").map((agentId) => agentId.trim()).filter(Boolean);
    }
  }

  if (!Array.isArray(userAgents) || userAgents.some((agentId) => typeof agentId !== "string")) {
    throw new Error("The users.allowed_agents value must be a JSON array of strings.");
  }

  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    mobileNumber: row.mobile_number,
    allowedAgents: userAgents,
    role: row.role || "user",
  };
};

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

app.set("trust proxy", trustProxyHops ? Number(trustProxyHops) : "loopback");
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post(
  "/api/auth/dnyanaisignup",
  authRateLimit,
  asyncHandler(async (req, res) => {
    const fullName = typeof req.body.fullName === "string" ? req.body.fullName.trim() : "";
    const username = typeof req.body.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const mobileNumber = typeof req.body.mobileNumber === "string" ? req.body.mobileNumber.trim() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const selectedAgents = req.body.allowedAgents;

    if (!fullName || !email || !username || !mobileNumber || password.length < 8) {
      return res.status(400).json({
        message: "Please provide all required fields. Password must be at least 8 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return res.status(400).json({
        message: "Username must be 3-32 characters and use letters, numbers, dots, underscores or hyphens.",
      });
    }

    if (!Array.isArray(selectedAgents) || selectedAgents.length === 0) {
      return res.status(400).json({ message: "Select at least one agent." });
    }

    if (selectedAgents.some((agentId) => !allowedAgents.has(agentId))) {
      return res.status(400).json({ message: "One or more selected agents are invalid." });
    }

    const allowedAgentsValue = [...new Set(selectedAgents)].join(",");
    const hashedPassword = await bcrypt.hash(password, 12);
    try {
      const existing = await pool.query(
        `SELECT 1
         FROM public.users
         WHERE lower(email) = $1 OR lower(username) = $2
         LIMIT 1`,
        [email, username]
      );

      if (existing.rowCount > 0) {
        return res.status(409).json({ message: "Email or username is already registered." });
      }

      const result = await pool.query(
        `INSERT INTO public.users
          (full_name, username, email, mobile_number, password, allowed_agents)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, full_name, username, email, mobile_number, allowed_agents`,
        [fullName, username, email, mobileNumber, hashedPassword, allowedAgentsValue]
      );

      return res.status(201).json({
        message: "Account created successfully.",
        user: publicUser(result.rows[0]),
      });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ message: "Email or username is already registered." });
      }

      throw error;
    }
  })
);

app.post(
  "/api/auth/dnyanailogin",
  authRateLimit,
  asyncHandler(async (req, res) => {
    const identifierValue = req.body.identifier || req.body.email || req.body.username;
    const identifier = typeof identifierValue === "string" ? identifierValue.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!identifier || !password) {
      return res.status(400).json({ message: "Enter your email/username and password." });
    }

    const result = await pool.query(
      `SELECT id, full_name, username, email, mobile_number, password,
              allowed_agents, 'user'::text AS role
       FROM public.users
       WHERE lower(email) = $1 OR lower(username) = $1
       LIMIT 1`,
      [identifier]
    );

    const user = result.rows[0];

if (!user) {
  return res.status(401).json({ message: "Invalid email/username or password." });
}

const isHashedPassword = /^\$2[aby]\$/.test(user.password);

const isPasswordValid = isHashedPassword
  ? await bcrypt.compare(password, user.password)
  : password === user.password;

if (!isPasswordValid) {
  return res.status(401).json({ message: "Invalid email/username or password." });
}

// Upgrade old plain-text password to bcrypt after successful login
if (!isHashedPassword) {
  const hashedPassword = await bcrypt.hash(password, 12);

  await pool.query(
    "UPDATE public.users SET password = $1 WHERE id = $2",
    [hashedPassword, user.id]
  );
}
    const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionDurationMs });
    return res.json({ user: publicUser(user) });
  })
);

app.get(
  "/api/auth/me",
  asyncHandler(async (req, res) => {
    const token = req.cookies[cookieName];
    if (!token) {
      return res.status(401).json({ message: "Not signed in." });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      res.clearCookie(cookieName, cookieOptions);
      return res.status(401).json({ message: "Session expired. Please sign in again." });
    }

    const result = await pool.query(
      `SELECT id, full_name, username, email, mobile_number, allowed_agents,
              'user'::text AS role
       FROM public.users
       WHERE id = $1`,
      [payload.sub]
    );

    if (!result.rows[0]) {
      res.clearCookie(cookieName, cookieOptions);
      return res.status(401).json({ message: "Account not found." });
    }

    return res.json({ user: publicUser(result.rows[0]) });
  })
);

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie(cookieName, cookieOptions);
  res.status(204).end();
});
// Serve React frontend
const frontendBuildPath = path.join(__dirname, "../../build");

app.use(express.static(frontendBuildPath));

app.get(/.*/, (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ message: "API route not found." });
  }

  return res.sendFile(path.join(frontendBuildPath, "index.html"));
});
app.use((error, req, res, next) => {
  console.error("Auth API error:", error.message);
  if (res.headersSent) return next(error);
  return res.status(500).json({ message: "Server error. Please try again later." });
});

const initializeDatabase = async () => {
  const result = await pool.query(
    `SELECT column_name, character_maximum_length
     FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = 'users'
       AND column_name = ANY($1::text[])`,
    [["id", "full_name", "username", "email", "mobile_number", "password", "allowed_agents"]]
  );
  const columns = new Map(result.rows.map((row) => [row.column_name, row]));
  const requiredColumns = [
    "id",
    "full_name",
    "username",
    "email",
    "mobile_number",
    "password",
    "allowed_agents",
  ];
  const missingColumns = requiredColumns.filter((column) => !columns.has(column));

  if (missingColumns.length > 0) {
    throw new Error(`public.users is missing required columns: ${missingColumns.join(", ")}.`);
  }

  await pool.query(
    `SELECT id, full_name, username, email, mobile_number, password, allowed_agents
     FROM public.users
     LIMIT 0`
  );
};

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`Auth API listening on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Could not initialize the auth database:", error.message);
      process.exitCode = 1;
    });
}

module.exports = { app, initializeDatabase, pool };
