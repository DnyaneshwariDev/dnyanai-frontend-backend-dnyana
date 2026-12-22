import axios from "axios";

const API_BASE_URL = "https://dnyanaihelpme-counsellor-app-agent.hf.space";
//const API_BASE_URL = "http://127.0.0.1:7860";

const RAG_API_BASE_URL = "https://dnyanaihelpme-custom-agenticrag1.hf.space";

/* =========================================================
   GET /
   Check whether API is running
========================================================= */
export const checkRootAPI = async () => {
  const response = await fetch(`${RAG_API_BASE_URL}/`);
  if (!response.ok) {
    throw new Error("Root API failed");
  }
  return await response.json();
};

/* =========================================================
   GET /health
========================================================= */
export const checkHealth = async () => {
  const response = await fetch(`${RAG_API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error("Health API failed");
  }
  return await response.json();
};

/* =========================================================
   POST /counsel
   Generate CAP counselling recommendations
========================================================= */
export const sendCounselRequest = async (profile) => {
  const usesDistrictSelection = Array.isArray(profile.ui_districts);
  const preferredLocations = usesDistrictSelection
    ? []
    : Array.isArray(profile.ui_city)
      ? profile.ui_city
      : String(profile.ui_city ?? "").split(",");
  const preferredDistricts = usesDistrictSelection
    ? profile.ui_districts
    : [];

  const requestBody = {
    student_profile: {
      percentile: Number(profile.ui_percentile) || 0,
      category: profile.ui_category || "OPEN",
      gender: profile.ui_gender === "General Pool" ? null : profile.ui_gender || null,
      preferred_branches: Array.isArray(profile.ui_streams)
        ? profile.ui_streams
        : profile.ui_stream
          ? [profile.ui_stream]
          : [],
      preferred_locations: preferredLocations
        .map((city) => String(city).trim())
        .filter((city) => city && city.toLowerCase() !== "any"),
      preferred_districts: preferredDistricts
        .map((district) => String(district).trim())
        .filter(Boolean),
      rank_branches_by_selection: Boolean(profile.rank_branches_by_selection),
      rank_cities_by_selection: Boolean(profile.rank_cities_by_selection),
      seat_type: profile.ui_seat_type === "Any" ? null : profile.ui_seat_type || null,
      college_count: Number(profile.ui_college_count) || 30,
    },
    user_request: "Generate a ranked CAP preference list with Dream, Target and Safe options.",
  };

  try {
    const response = await fetch(`${API_BASE_URL}/counsel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Counsel API Error ${response.status}: ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Counsel API Error:", error);
    throw error;
  }
};

/* =========================================================
   POST /upload
   Upload & Index PDF (Matching FastAPI /upload schema)
========================================================= */
export const uploadDocuments = async (files, chunkMethod = "Recursive", embeddingModel = "all-MiniLM-L6-v2") => {
  if (!files || files.length === 0) {
    throw new Error("Please select a file.");
  }

  const selectedFile = Array.isArray(files) ? files[0] : files;

  const formData = new FormData();
  // Exact form keys required by FastAPI /upload
  formData.append("file", selectedFile);
  formData.append("chunk_method", chunkMethod);
  formData.append("embedding_model", embeddingModel);

  try {
    const response = await fetch(`${RAG_API_BASE_URL}/upload`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });

    const responseText = await response.text();

    if (!response.ok) {
      let serverMessage = responseText;
      try {
        const errorJson = JSON.parse(responseText);
        serverMessage = JSON.stringify(errorJson.detail || errorJson);
      } catch {
        // Keep raw string
      }
      throw new Error(`Upload API Error ${response.status}: ${serverMessage}`);
    }

    try {
      return JSON.parse(responseText);
    } catch {
      return responseText;
    }
  } catch (error) {
    console.error("Document Upload Error:", error);
    throw error;
  }
};

/* =========================================================
   POST /ask
   Ask questions to indexed documents
========================================================= */
export const askQuestion = async (payload) => {
  try {
    const response = await fetch(`${RAG_API_BASE_URL}/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();

    if (!response.ok) {
      let serverMessage = responseText;
      try {
        const errorJson = JSON.parse(responseText);
        serverMessage = JSON.stringify(errorJson.detail || errorJson);
      } catch {
        // Keep raw string
      }
      throw new Error(`Ask API Error ${response.status}: ${serverMessage}`);
    }

    try {
      return JSON.parse(responseText);
    } catch {
      return responseText;
    }
  } catch (error) {
    console.error("Ask API Error:", error);
    throw error;
  }
};

/* =========================================================
   POST /feedback
   Send follow-up request to counsellor
========================================================= */
export const sendFeedback = async (sessionId, feedback) => {
  if (!sessionId) {
    throw new Error("Counselling session ID is missing.");
  }

  if (!feedback?.trim()) {
    throw new Error("Feedback message cannot be empty.");
  }

  const response = await fetch(`${API_BASE_URL}/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId,
      feedback: feedback.trim(),
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Feedback API Error ${response.status}: ${errorText}`);
  }

  return await response.json();
};

/* =========================================================
   GET /download/{filename}
   Download generated Excel/report
========================================================= */
export const downloadFile = async (filename) => {
  if (!filename) {
    throw new Error("Filename is missing.");
  }

  const downloadUrl = `${API_BASE_URL}/download/${encodeURIComponent(filename)}`;

  try {
    const response = await fetch(downloadUrl, {
      method: "GET",
      headers: {
        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`File download failed (${response.status}): ${errorText}`);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new Error("Downloaded file is empty.");
    }

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.toLowerCase().endsWith(".xlsx") ? filename : `${filename}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);
  } catch (error) {
    console.error("Excel download error:", error);
    throw error;
  }
};

/* =========================================================
   DELETE /knowledge-base
   Reset knowledge base
========================================================= */
export const resetKnowledgeBase = async () => {
  const response = await fetch(`${API_BASE_URL}/knowledge-base`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reset API Error ${response.status}: ${errorText}`);
  }

  return await response.json();
};

/* =========================================================
   Legacy / Other Axios APIs
========================================================= */
export const getAgentData = () => {
  return axios.get(`${API_BASE_URL}/`);
};

export const generateContent = (query) => {
  return axios.post(`${API_BASE_URL}/api/v1/generate`, {
    query,
    compile_pdf: true,
    language_override: "English",
    stream_override: "education",
  });
};

export const sendChat = async (payload) => {
  return await axios.post(`${API_BASE_URL}/api/v1/chat`, payload, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};