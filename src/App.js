import { useState } from "react";
import AadhaarForm from "./forms/Adhar";
import NoneAadhaarForm from "./forms/NoneAdhaar";
import Form13 from "./forms/Form13";
import PensionForm from "./forms/PensionForm";
import DeathClaim from "./forms/DeathClaim";
import JointDeclaration from "./forms/JointDeclaration";
import Form11 from "./forms/Form11";

function App() {
  const [activeForm, setActiveForm] = useState("aadhaar");

  const renderForm = () => {
    switch (activeForm) {
      case "aadhaar":
        return <AadhaarForm />;
      case "noneaadhaar":
        return <NoneAadhaarForm />;
      case "form13":
        return <Form13 />;
      case "pension":
        return <PensionForm />;
      case "death":
        return <DeathClaim />;
      case "joint":
        return <JointDeclaration />;
      case "form11":
        return <Form11 />;
      default:
        return <AadhaarForm />;
    }
  };

  return (
    <>
      {/* ✅ INTERNAL CSS */}
      <style>{`
        .app-container {
          padding: 20px;
          font-family: Arial, Helvetica, sans-serif;
          background: #f4f6f9;
          min-height: 100vh;
        }

        .app-title {
          text-align: center;
          margin-bottom: 20px;
          color: #1e293b;
        }

        .tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 25px;
          justify-content: center;
        }

        .tab-btn {
          padding: 10px 16px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: white;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .tab-btn:hover {
          background: #e2e8f0;
          transform: translateY(-1px);
        }

        .tab-btn.active {
          background: #2563eb;
          color: white;
          border-color: #2563eb;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
        }

        .form-wrapper {
          background: white;
          padding: 20px;
          border-radius: 12px;
          box-shadow: 0 6px 20px rgba(0,0,0,0.08);
        }

        @media (max-width: 600px) {
          .tab-btn {
            flex: 1 1 100%;
          }
        }
      `}</style>

      <div className="app-container">
        <h2 className="app-title">EPF Form System</h2>

        {/* 🔥 TABS */}
        <div className="tabs">
          <button
            className={`tab-btn ${activeForm === "aadhaar" ? "active" : ""}`}
            onClick={() => setActiveForm("aadhaar")}
          >
            Composite (Aadhaar)
          </button>

          <button
            className={`tab-btn ${activeForm === "noneaadhaar" ? "active" : ""}`}
            onClick={() => setActiveForm("noneaadhaar")}
          >
            Composite (Non Aadhaar)
          </button>

          <button
            className={`tab-btn ${activeForm === "form13" ? "active" : ""}`}
            onClick={() => setActiveForm("form13")}
          >
            Form 13
          </button>
          <button
            className={`tab-btn ${activeForm === "form11" ? "active" : ""}`}
            onClick={() => setActiveForm("form11")}
          >
            Form 11
          </button>

          <button
            className={`tab-btn ${activeForm === "pension" ? "active" : ""}`}
            onClick={() => setActiveForm("pension")}
          >
            Pension Form
          </button>

          <button
            className={`tab-btn ${activeForm === "death" ? "active" : ""}`}
            onClick={() => setActiveForm("death")}
          >
            Death Claim
          </button>

          <button
            className={`tab-btn ${activeForm === "joint" ? "active" : ""}`}
            onClick={() => setActiveForm("joint")}
          >
            Joint Declaration
          </button>
        </div>

        {/* 🔥 FORM AREA */}
        <div className="form-wrapper">{renderForm()}</div>
      </div>
    </>
  );
}

export default App;
