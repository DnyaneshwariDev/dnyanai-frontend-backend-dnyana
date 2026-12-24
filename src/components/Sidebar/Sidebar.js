
import "./Sidebar.css";

import { useEffect, useRef, useState } from "react";

import {
  sendCounselRequest,
} from "../services/api";

const BRANCH_OPTIONS = [
  "Computer Engineering",
  "Computer Science and Engineering",
  "Information Technology",
  "Artificial Intelligence",
  "Artificial Intelligence and Data Science",
  "Data Science",
  "Cyber Security",
  "Computer Science and Business Systems",
  "Electronics and Telecommunication Engineering",
  "Electronics Engineering",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Instrumentation Engineering",
  "Robotics and Automation",
];

const DISTRICT_OPTIONS = [
  "Ahilyanagar",
  "Akola",
  "Amravati",
  "Beed",
  "Bhandara",
  "Buldhana",
  "Chhatrapati Sambhajinagar",
  "Chandrapur",
  "Dhule",
  "Dharashiv",
  "Gadchiroli",
  "Gondia",
  "Hingoli",
  "Jalgaon",
  "Jalna",
  "Kolhapur",
  "Latur",
  "Mumbai City",
  "Mumbai Suburban",
  "Nagpur",
  "Nanded",
  "Nandurbar",
  "Nashik",
  "Palghar",
  "Parbhani",
  "Pune",
  "Raigad",
  "Ratnagiri",
  "Sangli",
  "Satara",
  "Sindhudurg",
  "Solapur",
  "Thane",
  "Wardha",
  "Washim",
  "Yavatmal",
];


function Sidebar({
  profile,
  setProfile,
  setMessages,
}) {

  const [open, setOpen] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const [branchesDropdownOpen, setBranchesDropdownOpen] =
    useState(false);

  const [rankBranchesBySelection, setRankBranchesBySelection] =
    useState(false);

  const allBranchesCheckboxRef = useRef(null);
  const [districtsDropdownOpen, setDistrictsDropdownOpen] =
    useState(false);
  const allDistrictsCheckboxRef = useRef(null);

  const selectedBranches = Array.isArray(profile.ui_streams)
    ? profile.ui_streams.filter((branch) => BRANCH_OPTIONS.includes(branch))
    : BRANCH_OPTIONS;
  const allBranchesSelected =
    BRANCH_OPTIONS.every((branch) => selectedBranches.includes(branch));
  const selectedDistricts = Array.isArray(profile.ui_districts)
    ? DISTRICT_OPTIONS.filter((district) =>
        profile.ui_districts.includes(district)
      )
    : DISTRICT_OPTIONS;
  const allDistrictsSelected =
    DISTRICT_OPTIONS.every((district) =>
      selectedDistricts.includes(district)
    );

  useEffect(() => {
    if (allBranchesCheckboxRef.current) {
      allBranchesCheckboxRef.current.indeterminate = false;
    }
  }, [selectedBranches.length, allBranchesSelected]);

  useEffect(() => {
    if (allDistrictsCheckboxRef.current) {
      allDistrictsCheckboxRef.current.indeterminate = false;
    }
  }, [selectedDistricts.length, allDistrictsSelected]);

  useEffect(() => {
    if (!Array.isArray(profile.ui_streams)) {
      setProfile((previous) => {
        if (Array.isArray(previous.ui_streams)) {
          return previous;
        }

        return {
          ...previous,
          ui_streams: [...BRANCH_OPTIONS],
          ui_stream: BRANCH_OPTIONS.includes(previous.ui_stream)
            ? previous.ui_stream
            : BRANCH_OPTIONS[0],
        };
      });
    }
  }, [profile.ui_streams, setProfile]);

  useEffect(() => {
    if (!Array.isArray(profile.ui_districts)) {
      setProfile((previous) => {
        if (Array.isArray(previous.ui_districts)) {
          return previous;
        }

        return {
          ...previous,
          ui_districts: [...DISTRICT_OPTIONS],
        };
      });
    }
  }, [profile.ui_districts, setProfile]);


  /* =====================================================
     UPDATE PROFILE
  ===================================================== */

  const updateProfile = (
    field,
    value
  ) => {

    setProfile((previous) => ({
      ...previous,

      [field]: value,
    }));
  };

  const updateSelectedBranches = (branches) => {
    setProfile((previous) => ({
      ...previous,
      ui_streams: branches,
      ui_stream: branches[0] || "",
    }));
  };

  const handleSelectAllBranches = (checked) => {
    const branches = checked
      ? [
          ...selectedBranches,
          ...BRANCH_OPTIONS.filter(
            (branch) => !selectedBranches.includes(branch)
          ),
        ]
      : [];

    updateSelectedBranches(branches);
  };

  const updateSelectedDistricts = (districts) => {
    setProfile((previous) => ({
      ...previous,
      ui_districts: districts,
    }));
  };

  const handleSelectAllDistricts = (checked) => {
    const districts = checked
      ? [
          ...selectedDistricts,
          ...DISTRICT_OPTIONS.filter(
            (district) => !selectedDistricts.includes(district)
          ),
        ]
      : [];

    updateSelectedDistricts(districts);
  };


  /* =====================================================
     GENERATE COUNSELLING REPORT
  ===================================================== */

  const handleGenerateReport =
    async () => {
      const requestBranches = rankBranchesBySelection
        ? selectedBranches
        : BRANCH_OPTIONS.filter((branch) =>
            selectedBranches.includes(branch)
          );
      const requestDistricts = DISTRICT_OPTIONS.filter((district) =>
        selectedDistricts.includes(district)
      );
      const requestProfile = {
        ...profile,
        ui_streams: requestBranches,
        ui_stream: requestBranches[0] || "",
        ui_city: "Any",
        ui_districts: requestDistricts,
        rank_branches_by_selection: rankBranchesBySelection,
        rank_cities_by_selection: false,
      };

      try {

        setLoading(true);

        /*
          Clear previous messages
        */

        setMessages([]);

        console.log(
          "Profile sent to backend:",
          requestProfile
        );


        /*
          Call /counsel
        */

        const response =
          await sendCounselRequest(
            requestProfile
          );


        console.log(
          "Backend response:",
          response
        );


        /*
          Get response text
        */

        let messageText =
          "";


        if (
          response?.summary
        ) {

          messageText =
            response.summary;

        } else if (
          response?.reply
        ) {

          messageText =
            response.reply;

        } else if (
          response?.message
        ) {

          messageText =
            response.message;

        } else if (
          response?.response
        ) {

          messageText =
            response.response;

        } else {

          messageText =
            "Recommendations generated successfully.";
        }


        /*
          Save result into messages
        */

        setMessages([
          {
            id:
              Date.now(),

            type:
              "bot",

            sender:
              "Counsellor",

            text:
              messageText,

            data:
              response,

            sessionId:
              response?.session_id,
          },
        ]);

      } catch (error) {

        console.error(
          "Generate Report Error:",
          error
        );


        setMessages([
          {
            id:
              Date.now(),

            type:
              "error",

            sender:
              "System",

            text:
              error?.message ||
              "Unable to connect to counselling server. Please check whether the backend is running.",
          },
        ]);


        alert(
          error?.message ||
          "Unable to connect to server. Please make sure FastAPI is running on port 8000."
        );

      } finally {

        setLoading(false);
      }
    };


  return (

    <div
      className={`sidebar-container ${
        open
          ? "open"
          : "close"
      }`}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="candidate-header"
        onClick={() =>
          setOpen(!open)
        }
      >

        <span className="header-label">
          Candidate Profile Controls
        </span>
        <span className="header-icon">
          ☰
        </span>

      </div>


      {/* =================================================
          SIDEBAR CONTENT
      ================================================= */}

      {open && (

        <div className="sidebar">

          {/* =============================================
              PERCENTILE
          ============================================= */}

          <label className="label">
            MHT-CET Percentile Score
          </label>

          <input
            type="number"

            step="0.01"

            min="0"

            max="100"

            value={
              profile.ui_percentile
            }

            onChange={(e) =>
              updateProfile(
                "ui_percentile",
                Number(
                  e.target.value
                )
              )
            }
          />


          {/* =============================================
              CATEGORY
          ============================================= */}

          <label className="label">
            Caste Reservation Pool
          </label>

          <select
            className="custom-select"

            value={
              profile.ui_category
            }

            onChange={(e) =>
              updateProfile(
                "ui_category",
                e.target.value
              )
            }
          >

            <option value="OPEN">
              OPEN
            </option>

            <option value="OBC">
              OBC
            </option>

            <option value="SC">
              SC
            </option>

            <option value="ST">
              ST
            </option>

            <option value="EWS">
              EWS
            </option>

            <option value="NT-A">
              NT-A
            </option>

            <option value="NT-B">
              NT-B
            </option>

            <option value="NT-C">
              NT-C
            </option>

            <option value="NT-D">
              NT-D
            </option>

            <option value="VJ">
              VJ
            </option>

            <option value="SBC">
              SBC
            </option>

          </select>


          {/* =============================================
              GENDER
          ============================================= */}

          <label className="label">
            Gender
          </label>

          <select
            className="custom-select"

            value={
              profile.ui_gender
            }

            onChange={(e) =>
              updateProfile(
                "ui_gender",
                e.target.value
              )
            }
          >

            <option value="General Pool">
              General Pool
            </option>

            <option value="Female">
              Male
            </option>

            <option value="Female">
              Female
            </option>

            <option value="Female">
              Other
            </option>

          </select>


          {/* =============================================
              TARGET BRANCH
          ============================================= */}

          <label className="label branch-priority-label">
            Target Branch
          </label>

          <div className="rankable-group">
            <details
              className="branch-priority-dropdown"
              open={branchesDropdownOpen}
              onToggle={(event) =>
                setBranchesDropdownOpen(event.currentTarget.open)
              }
            >
            <summary className="branch-priority-trigger">
              <span>
                {allBranchesSelected
                  ? "All selected"
                  : selectedBranches.length
                    ? `${selectedBranches.length} selected`
                    : "Select branches"}
              </span>
              <span className="branch-priority-arrow" aria-hidden="true">
                ▼
              </span>
            </summary>

            <div className="branch-priority-menu">
              <label className="branch-priority-item branch-priority-all">
                <input
                  ref={allBranchesCheckboxRef}
                  type="checkbox"
                  checked={allBranchesSelected}
                  onChange={(event) =>
                    handleSelectAllBranches(event.target.checked)
                  }
                />
                <span className="branch-priority-item-label">All</span>
              </label>

              <div className="branch-priority-divider" />

              {BRANCH_OPTIONS.map((branch) => {
                const selectedIndex = selectedBranches.indexOf(branch);
                const selected = selectedIndex !== -1;

                return (
                  <label className="branch-priority-item" key={branch}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(event) => {
                        const branches = event.target.checked
                          ? [...selectedBranches, branch]
                          : selectedBranches.filter(
                              (selectedBranch) => selectedBranch !== branch
                            );
                        updateSelectedBranches(branches);
                      }}
                    />
                    <span className="branch-priority-item-label">{branch}</span>
                    {rankBranchesBySelection && selected && (
                      <span className="branch-priority-rank active">
                        #{selectedIndex + 1}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            </details>

            <div className="branch-priority-rank-toggle-row">
              <label className="rankable-switch" htmlFor="rank-branches-by-selection">
                <input
                  id="rank-branches-by-selection"
                  name="rank-branches-by-selection"
                  type="checkbox"
                  role="switch"
                  aria-checked={rankBranchesBySelection}
                  checked={rankBranchesBySelection}
                  onChange={(event) =>
                    setRankBranchesBySelection(event.target.checked)
                  }
                />
                <span
                  className="rankable-switch-track"
                  aria-hidden="true"
                >
                  <span className="rankable-switch-thumb" />
                </span>
                <span className="rankable-switch-label">
                  Rank by selection order
                </span>
              </label>
            </div>
          </div>


          {/* =============================================
              SEAT TYPE
          ============================================= */}

          <label className="label">
            Seat / College Type
          </label>

          <select
            className="custom-select"

            value={
              profile.ui_seat_type
            }

            onChange={(e) =>
              updateProfile(
                "ui_seat_type",
                e.target.value
              )
            }
          >

            <option value="Any">
              Any
            </option>

            <option value="Government">
              Government
            </option>

            <option value="Government Aided">
              Government Aided
            </option>

            <option value="Autonomous">
              Autonomous
            </option>

            <option value="Private">
              Private
            </option>

            <option value="Minority">
              Minority
            </option>

          </select>


          {/* =============================================
              COLLEGE COUNT
          ============================================= */}

          <label className="label">
            College Count
          </label>

          <input
            type="number"

            min="1"

            max="100"

            value={
              profile.ui_college_count
            }

            placeholder="e.g. 30"

            onChange={(e) =>
              updateProfile(
                "ui_college_count",
                Number(
                  e.target.value
                )
              )
            }
          />


          {/* =============================================
              PREFERRED DISTRICT
          ============================================= */}

          <label className="label city-priority-label">
            Preferred District
          </label>

          <div className="rankable-group">
            <details
              className="city-priority-dropdown"
              open={districtsDropdownOpen}
              onToggle={(event) =>
                setDistrictsDropdownOpen(event.currentTarget.open)
              }
            >
            <summary className="city-priority-trigger">
              <span>
                {allDistrictsSelected
                  ? "All selected"
                  : selectedDistricts.length
                    ? `${selectedDistricts.length} selected`
                    : "No district filter"}
              </span>
              <span className="city-priority-arrow" aria-hidden="true">
                ▼
              </span>
            </summary>

            <div className="city-priority-menu">
              <label className="city-priority-item city-priority-all">
                <input
                  ref={allDistrictsCheckboxRef}
                  type="checkbox"
                  checked={allDistrictsSelected}
                  onChange={(event) =>
                    handleSelectAllDistricts(event.target.checked)
                  }
                />
                <span className="city-priority-item-label">All</span>
              </label>

              <div className="city-priority-divider" />

              {DISTRICT_OPTIONS.map((district) => {
                const selected = selectedDistricts.includes(district);

                return (
                  <label className="city-priority-item" key={district}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(event) => {
                        const districts = event.target.checked
                          ? [...selectedDistricts, district]
                          : selectedDistricts.filter(
                              (selectedDistrict) =>
                                selectedDistrict !== district
                            );
                        updateSelectedDistricts(districts);
                      }}
                    />
                    <span className="city-priority-item-label">
                      {district}
                    </span>
                  </label>
                );
              })}
            </div>
            </details>
          </div>


          {/* =============================================
              PWD
          ============================================= */}

         


          {/* =============================================
              GENERATE BUTTON
          ============================================= */}

          <button
            className="report-btn"

            onClick={
              handleGenerateReport
            }

            disabled={
              loading
            }
          >

            {loading
              ? "Generating..."
              : "Generate Report"}

          </button>

        </div>
      )}

    </div>
  );
}


export default Sidebar;
