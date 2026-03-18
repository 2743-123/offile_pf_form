import { useState, memo } from "react";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { saveAs } from "file-saver";
import epfForm from "../assets/nonaadhar.pdf";
import notoFont from "../assets/NotoSans-Regular.ttf";

/* ================= Field Control ================= */

const FieldControl = memo(function FieldControl({
  name,
  placeholder,
  value,
  onChange,
  onInc,
  onDec,
  onBold,
}) {
  return (
    <div className="field-row">
      <input
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="text-input"
      />
      <button type="button" className="mini-btn" onClick={onInc}>
        A+
      </button>
      <button type="button" className="mini-btn" onClick={onDec}>
        A-
      </button>
      <button type="button" className="mini-btn bold-btn" onClick={onBold}>
        B
      </button>
    </div>
  );
});

/* ================= MAIN ================= */

function NoneAadhaarForm() {
  const [formData, setFormData] = useState({
    name: "",
    father: "",
    uan: "",
    aadhaar: "",
    resoneLeavingService: "",
    mobile: "",
    email: "",
    bankAdress: "",
    ifsccode: "",
    accountNo: "",
    advanceAmount: "",
    address: "",
    pin: "",
    dateJoining: "",
    dateLeaving: "",
    dateOfBirth: "",
    claims: [],
    signature: null,
  });

  const [styleMap, setStyleMap] = useState({
    name: { size: 13, bold: false },
    father: { size: 13, bold: false },
    uan: { size: 13, bold: false },
    aadhaar: { size: 13, bold: false },
    bankAdress: { size: 11, bold: false },
    ifsccode: { size: 10, bold: false },
    mobile: { size: 10, bold: false },
    email: { size: 8, bold: false },
    accountNo: { size: 10, bold: false },
    advanceAmount: { size: 13, bold: false },
    address: { size: 10, bold: false },
    pin: { size: 12, bold: false },
    dateJoining: { size: 12, bold: false },
    dateLeaving: { size: 12, bold: false },
    dateOfBirth: { size: 12, bold: false },
    resoneLeavingService: { size: 14, bold: false },
  });

  /* ---------------- handlers ---------------- */

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (
      name === "dateJoining" ||
      name === "dateLeaving" ||
      name === "dateOfBirth"
    ) {
      if (!/^[0-9/]*$/.test(value)) return;

      let v = value;
      if (value.length === 2 || value.length === 5) {
        if (!value.endsWith("/")) v = value + "/";
      }

      setFormData((p) => ({ ...p, [name]: v }));
      return;
    }

    setFormData((p) => ({
      ...p,
      [name]: value.toUpperCase(),
    }));
  };

  const changeFont = (field, type) => {
    setStyleMap((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        size:
          type === "inc"
            ? prev[field].size + 1
            : type === "dec"
              ? Math.max(6, prev[field].size - 1)
              : prev[field].size,
        bold: type === "bold" ? !prev[field].bold : prev[field].bold,
      },
    }));
  };

  const handleClaimChange = (e) => {
    const { value, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      claims: checked
        ? [...prev.claims, value]
        : prev.claims.filter((c) => c !== value),
    }));
  };

  const handleSignature = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((p) => ({ ...p, signature: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  /* ---------------- PDF ---------------- */

  const fillPDF = async () => {
    const existingPdfBytes = await fetch(epfForm).then((r) => r.arrayBuffer());

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch(notoFont).then((r) => r.arrayBuffer());
    const customFont = await pdfDoc.embedFont(fontBytes);

    const page = pdfDoc.getPages()[0];
    const { height } = page.getSize();

    const drawField = (text, field, x, y) => {
      if (!text) return;
      page.drawText(text, {
        x,
        y,
        size: styleMap[field].size,
        font: customFont,
      });
    };

    // TEXT
    drawField(formData.name, "name", 335, height - 215);
    drawField(formData.father, "father", 335, height - 240);
    drawField(formData.uan, "uan", 335, height - 260);
    drawField(formData.aadhaar, "aadhaar", 335, height - 295);
    drawField(formData.mobile, "mobile", 500, height - 51);
    drawField(formData.email, "email", 480, height - 65);

    drawField(formData.accountNo, "accountNo", 400, height - 798);
    drawField(formData.bankAdress, "bankAdress", 340, height - 825);
    drawField(formData.ifsccode, "ifsccode", 425, height - 838);

    drawField(formData.advanceAmount, "advanceAmount", 200, height - 525);
    drawField(
      formData.resoneLeavingService,
      "resoneLeavingService",
      340,
      height - 360,
    );

    drawField(formData.address, "address", 330, height - 857);
    drawField(formData.pin, "pin", 515, height - 865);
    drawField(formData.dateOfBirth, "dateOfBirth", 340, height - 306);

    drawField(formData.dateJoining, "dateJoining", 340, height - 319);
    drawField(formData.dateLeaving, "dateLeaving", 340, height - 335);

    // ticks
    if (formData.claims.includes("final")) {
      page.drawText("✓", {
        x: 196,
        y: height - 192,
        size: 24,
        font: customFont,
      });
    }
    if (formData.claims.includes("pension")) {
      page.drawText("✓", {
        x: 335,
        y: height - 192,
        size: 24,
        font: customFont,
      });
    }
    if (formData.claims.includes("advance")) {
      page.drawText("✓", {
        x: 522,
        y: height - 192,
        size: 24,
        font: customFont,
      });
    }

    // signature
    if (formData.signature) {
      const img = formData.signature.includes("png")
        ? await pdfDoc.embedPng(formData.signature)
        : await pdfDoc.embedJpg(formData.signature);

      page.drawImage(img, {
        x: 50,
        y: height - 965,
        width: 120,
        height: 40,
      });
    }

    const pdfBytes = await pdfDoc.save();
    saveAs(new Blob([pdfBytes]), "Filled_PF_Form.pdf");
  };

  /* ================= UI ================= */

  return (
    <>
      <style>{`
        .field-row {
          display: flex;
          gap: 8px;
          margin-bottom: 14px;
        }

        .text-input {
          flex: 1;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          font-size: 14px;
          text-transform: uppercase;
        }

        .mini-btn {
          padding: 8px 10px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background: #f1f5f9;
          cursor: pointer;
          font-weight: 600;
        }

        .mini-btn:hover {
          background: #e2e8f0;
        }

        .bold-btn {
          background: #2563eb;
          color: white;
          border-color: #2563eb;
        }

        .section-title {
          margin: 18px 0 8px;
          font-weight: bold;
          color: #1e293b;
        }

        .claim-box {
          background: #f8fafc;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          margin-bottom: 15px;
        }

        .file-input {
          margin: 10px 0 20px;
        }

        .primary-btn {
          padding: 12px 22px;
          background: #16a34a;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          font-size: 15px;
        }

        .primary-btn:hover {
          background: #15803d;
        }
      `}</style>

      <h3>PF Claim Fill System</h3>

      <FieldControl
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
        onInc={() => changeFont("name", "inc")}
        onDec={() => changeFont("name", "dec")}
        onBold={() => changeFont("name", "bold")}
      />

      <FieldControl
        name="father"
        placeholder="Father Name"
        value={formData.father}
        onChange={handleChange}
        onInc={() => changeFont("father", "inc")}
        onDec={() => changeFont("father", "dec")}
        onBold={() => changeFont("father", "bold")}
      />

      <FieldControl
        name="uan"
        placeholder="UAN"
        value={formData.uan}
        onChange={handleChange}
        onInc={() => changeFont("uan", "inc")}
        onDec={() => changeFont("uan", "dec")}
        onBold={() => changeFont("uan", "bold")}
      />

      <FieldControl
        name="aadhaar"
        placeholder="Aadhaar"
        value={formData.aadhaar}
        onChange={handleChange}
        onInc={() => changeFont("aadhaar", "inc")}
        onDec={() => changeFont("aadhaar", "dec")}
        onBold={() => changeFont("aadhaar", "bold")}
      />

      <FieldControl
        name="resoneLeavingService"
        placeholder="RESOONE OF LEAVING"
        value={formData.resoneLeavingService}
        onChange={handleChange}
        onInc={() => changeFont("uan", "inc")}
        onDec={() => changeFont("uan", "dec")}
        onBold={() => changeFont("uan", "bold")}
      />

      <FieldControl
        name="mobile"
        placeholder="Mobile"
        value={formData.mobile}
        onChange={handleChange}
        onInc={() => changeFont("mobile", "inc")}
        onDec={() => changeFont("mobile", "dec")}
        onBold={() => changeFont("mobile", "bold")}
      />

      <FieldControl
        name="email"
        placeholder="email"
        value={formData.email}
        onChange={handleChange}
        onInc={() => changeFont("email", "inc")}
        onDec={() => changeFont("email", "dec")}
        onBold={() => changeFont("email", "bold")}
      />

      <FieldControl
        name="accountNo"
        placeholder="account No"
        value={formData.accountNo}
        onChange={handleChange}
        onInc={() => changeFont("accountNo", "inc")}
        onDec={() => changeFont("accountNo", "dec")}
        onBold={() => changeFont("accountNo", "bold")}
      />

      <FieldControl
        name="bankAdress"
        placeholder="bankAdress "
        value={formData.bankAdress}
        onChange={handleChange}
        onInc={() => changeFont("bankAdress", "inc")}
        onDec={() => changeFont("bankAdress", "dec")}
        onBold={() => changeFont("bankAdress", "bold")}
      />

      <FieldControl
        name="ifsccode"
        placeholder="IFSC CODE "
        value={formData.ifsccode}
        onChange={handleChange}
        onInc={() => changeFont("ifsccode", "inc")}
        onDec={() => changeFont("ifsccode", "dec")}
        onBold={() => changeFont("ifsccode", "bold")}
      />

      <FieldControl
        name="advanceAmount"
        placeholder="advanceAmount"
        value={formData.advanceAmount}
        onChange={handleChange}
        onInc={() => changeFont("advanceAmount", "inc")}
        onDec={() => changeFont("advanceAmount", "dec")}
        onBold={() => changeFont("advanceAmount", "bold")}
      />

      <FieldControl
        name="address"
        placeholder="Address"
        value={formData.address}
        onChange={handleChange}
        onInc={() => changeFont("address", "inc")}
        onDec={() => changeFont("address", "dec")}
        onBold={() => changeFont("address", "bold")}
      />

      <FieldControl
        name="pin"
        placeholder="Pin Code"
        value={formData.pin}
        onChange={handleChange}
        onInc={() => changeFont("pin", "inc")}
        onDec={() => changeFont("pin", "dec")}
        onBold={() => changeFont("pin", "bold")}
      />

      <FieldControl
        name="dateOfBirth"
        placeholder="Date of birth (DD/MM/YYYY)"
        value={formData.dateOfBirth}
        onChange={handleChange}
        onInc={() => changeFont("dateOfBirth", "inc")}
        onDec={() => changeFont("dateOfBirth", "dec")}
        onBold={() => changeFont("dateOfBirth", "bold")}
      />

      <FieldControl
        name="dateJoining"
        placeholder="Date of Joining (DD/MM/YYYY)"
        value={formData.dateJoining}
        onChange={handleChange}
        onInc={() => changeFont("dateJoining", "inc")}
        onDec={() => changeFont("dateJoining", "dec")}
        onBold={() => changeFont("dateJoining", "bold")}
      />

      <FieldControl
        name="dateLeaving"
        placeholder="Date of Leaving (DD/MM/YYYY)"
        value={formData.dateLeaving}
        onChange={handleChange}
        onInc={() => changeFont("dateLeaving", "inc")}
        onDec={() => changeFont("dateLeaving", "dec")}
        onBold={() => changeFont("dateLeaving", "bold")}
      />

      <div className="section-title">Claims</div>

      <div className="claim-box">
        <label>
          <input type="checkbox" value="final" onChange={handleClaimChange} />{" "}
          Final
        </label>
        <br />
        <label>
          <input type="checkbox" value="pension" onChange={handleClaimChange} />{" "}
          Pension
        </label>
        <br />
        <label>
          <input type="checkbox" value="advance" onChange={handleClaimChange} />{" "}
          Advance
        </label>
      </div>

      <input
        className="file-input"
        type="file"
        accept="image/png,image/jpeg"
        onChange={handleSignature}
      />

      <button className="primary-btn" onClick={fillPDF}>
        Generate PDF
      </button>
    </>
  );
}

export default NoneAadhaarForm;
