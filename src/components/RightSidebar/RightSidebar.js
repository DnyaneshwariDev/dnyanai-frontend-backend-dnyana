
import "./RightSidebar.css";

import { useState } from "react";

import { uploadDocuments } from "../services/api";


function RightSidebar() {

  const [open, setOpen] =
    useState(false);

  const [
    selectedFile,
    setSelectedFile,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");


  /* =====================================================
     FILE CHANGE
  ===================================================== */

  const handleFileChange =
    (e) => {

      const file =
        e.target.files?.[0];


      setMessage("");
      setError("");


      if (!file) {

        setSelectedFile(
          null
        );

        return;
      }


      /*
        Maximum file size = 10 MB
      */

      const maxSize =
        10 * 1024 * 1024;


      if (
        file.size >
        maxSize
      ) {

        setSelectedFile(
          null
        );

        setError(
          "File size should be less than 10 MB."
        );

        e.target.value =
          "";

        return;
      }


      setSelectedFile(
        file
      );
    };


  /* =====================================================
     UPLOAD
  ===================================================== */

  const handleUpload =
    async () => {

      setMessage("");
      setError("");


      if (!selectedFile) {

        setError(
          "Please select a document first."
        );

        return;
      }


      try {

        setLoading(true);


        console.log(
          "Selected file:",
          selectedFile
        );

        const response =
          await uploadDocuments([selectedFile]);


        console.log(
          "Upload response:",
          response
        );


        setMessage(
          response?.message ||
          response?.detail ||
          "Document uploaded and indexed successfully."
        );


        setSelectedFile(
          null
        );


        const input =
          document.getElementById(
            "knowledge-file"
          );


        if (input) {
          input.value = "";
        }


      } catch (error) {

        console.error(
          "Document upload error:",
          error
        );


        setError(
          error?.message ||
          "Unable to upload document. Please try again."
        );

      } finally {

        setLoading(
          false
        );
      }
    };


  return (

    <div
      className={`right-sidebar ${
        open
          ? "open"
          : "close"
      }`}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <button
        type="button"
        className="knowledge-header"
        aria-expanded={open}
        aria-label={open ? "Hide Knowledge Base" : "Open Knowledge Base"}
        onClick={() =>
          setOpen(!open)
        }
      >

        <span className="header-label">
          Knowledge Base
        </span>

        <span className="header-icon">
          ☰
        </span>

      </button>


      {/* =================================================
          CONTENT
      ================================================= */}

      {open && (

        <div className="right-sidebar-content" id="knowledge-base-content">
          <h4>
            Knowledge Base
          </h4>

          <section className="knowledge-guidance" aria-label="Knowledge Base guidance">
            <p>
              The counsellor searches this reference library to ground answers
              and recommendations in your documents.
            </p>
            <p className="knowledge-guidance-title">Recommended documents</p>
            <ul>
              <li>Official MHT-CET CAP cutoff PDFs</li>
              <li>Round-wise seat and admission notices</li>
            </ul>
            <p className="knowledge-guidance-note">
              Upload current, relevant PDFs only (maximum 10 MB).
            </p>
          </section>


          {/* =============================================
              FILE
          ============================================= */}

          <label className="upload-label">
            Select Document
          </label>


          <div className="upload-box">

            <input
              id="knowledge-file"

              type="file"

              accept=".pdf"

              onChange={
                handleFileChange
              }

              disabled={
                loading
              }
            />

          </div>


          {/* =============================================
              SELECTED FILE
          ============================================= */}

          {selectedFile && (

            <div className="selected-file">

              <span className="file-type" aria-hidden="true">
                PDF
              </span>

              <div className="file-info">

                <span className="file-name">
                  {selectedFile.name}
                </span>

                <span className="file-size">

                  {(
                    selectedFile.size /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB

                </span>

              </div>

            </div>
          )}


          {/* =============================================
              ERROR
          ============================================= */}

          {error && (

            <div className="upload-error" role="alert">
              {error}
            </div>

          )}


          {/* =============================================
              SUCCESS
          ============================================= */}

          {message && (

            <div className="upload-success" role="status">
              {message}
            </div>

          )}


          {/* =============================================
              UPLOAD
          ============================================= */}

          <button
            className="upload-btn"

            onClick={
              handleUpload
            }

            disabled={
              loading ||
              !selectedFile
            }
          >

            {loading
              ? "Uploading & Indexing..."
              : "Upload & Index"}

          </button>

        </div>
      )}

    </div>
  );
}


export default RightSidebar;
