import { useState, memo } from "react";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { saveAs } from "file-saver";
import epfForm from "../assets/JoinDeclaration.pdf";
import notoFont from "../assets/NotoSans-Regular.ttf";

/* ================= FIELD ================= */

const InputRow = memo(
  ({ name, placeholder, value, onChange, onInc, onDec, size }) => (
    <div className="fieldRow">
      <input
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="input"
      />
      <div className="fontBtns">
        <button type="button" onClick={onDec}>
          −
        </button>
        <span>{size}</span>
        <button type="button" onClick={onInc}>
          +
        </button>
      </div>
    </div>
  ),
);

/* ================= MAIN ================= */

export default function JointDeclaration() {
  const [formData, setFormData] = useState({
    /* ===== PAGE 1 ===== */
    memberName: "",
    uan: "",
    pfNumber: "",
    aadharNo: "",

    establishment: "",
    

    /* ===== ANNEXURE ===== */
    memberName_existing: "",
    memberName_correct: "",
    dob_existing: "",
    dob_correct: "",
    gender_existing: "",
    gender_correct: "",
    father_existing: "",
    father_correct: "",
    mother_existing: "",
    mother_correct: "",
    spouse_name_existing: "",
    spouse_name_correct: "",
    date_of_joining_existing: "",
    date_of_joining_correct: "",
    date_of_leaving_existing: "",
    date_of_leaving_correct: "",
    resone_of_leaving_existing: "",
    resone_of_leaving_correct: "",
    marital_status_existing: "",
    marital_status_correct: "",
    nationality_existing: "",
    nationality_correct: "",

    signature: null,
  });

  /* ===== font ===== */

  const [fontSizes, setFontSizes] = useState({});
  const getSize = (k) => fontSizes[k] || 9;

  const incFont = (k) =>
    setFontSizes((p) => ({ ...p, [k]: Math.min(getSize(k) + 1, 24) }));

  const decFont = (k) =>
    setFontSizes((p) => ({ ...p, [k]: Math.max(getSize(k) - 1, 6) }));

  /* ================= handlers ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value.toUpperCase() }));
  };

  const handleSignature = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () =>
      setFormData((p) => ({ ...p, signature: reader.result }));
    reader.readAsDataURL(file);
  };

  /* ================= PDF ================= */

  const fillPDF = async () => {
    const bytes = await fetch(epfForm).then((r) => r.arrayBuffer());
    const pdfDoc = await PDFDocument.load(bytes);
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch(notoFont).then((r) => r.arrayBuffer());
    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const p1 = pages[5]; // FIRST PAGE
    const pLast = pages[pages.length - 1]; // ANNEXURE PAGE

    const { height } = p1.getSize();
    const { height: hLast } = pLast.getSize();

    const draw = (page, key, text, x, y) => {
      if (!text) return;
      page.drawText(text, { x, y, size: getSize(key), font });
    };

    /* =====================================================
       PAGE 1 — MEMBER DETAILS
    ====================================================== */
    draw(p1, "memberName", formData.memberName, 80, height - 90);
    draw(p1, "uan", formData.uan, 365, height - 90);
    draw(p1, "pfNumber", formData.pfNumber, 107, height - 100);
    draw(p1, "aadharNo", formData.aadharNo, 290, height - 100);
    

    draw(p1, "establishment", formData.establishment, 90, height - 112);
    

    /* =====================================================
       LAST PAGE — EXISTING vs CORRECT
    ====================================================== */

    const rows = [
      ["memberName_existing", "memberName_correct", hLast - 180],
      ["dob_existing", "dob_correct", hLast - 195],
      ["gender_existing", "gender_correct", hLast - 212],
      ["father_existing", "father_correct", hLast - 228],

      ["mother_existing", "mother_correct", hLast - 246],
      ["spouse_name_existing", "spouse_name_correct", hLast - 262],
      ["date_of_joining_existing", "date_of_joining_correct", hLast - 278],
      ["date_of_leaving_existing", "date_of_leaving_correct", hLast - 295],

      ["resone_of_leaving_existing", "resone_of_leaving_correct", hLast - 313],
      ["marital_status_existing", "marital_status_correct", hLast - 328],
      ["nationality_existing", "nationality_correct", hLast - 345],
    ];

    rows.forEach(([existKey, correctKey, y]) => {
      draw(pLast, existKey, formData[existKey], 280, y);
      draw(pLast, correctKey, formData[correctKey], 405, y);
    });

    /* ===== SIGNATURE ===== */

    if (formData.signature) {
      const img = formData.signature.includes("png")
        ? await pdfDoc.embedPng(formData.signature)
        : await pdfDoc.embedJpg(formData.signature);

      pLast.drawImage(img, {
        x: 395,
        y: 445,
        width: 120,
        height: 40,
      });
    }

    const pdfBytes = await pdfDoc.save();
    saveAs(new Blob([pdfBytes]), "Joint_Declaration_Filled.pdf");
  };

  /* ================= UI ================= */

  return (
    <div className="wrapper">
      <h2>Joint Declaration Full</h2>

      {Object.keys(formData)
        .filter((k) => k !== "signature")
        .map((key) => (
          <InputRow
            key={key}
            name={key}
            placeholder={key}
            value={formData[key]}
            onChange={handleChange}
            size={getSize(key)}
            onInc={() => incFont(key)}
            onDec={() => decFont(key)}
          />
        ))}

      <input type="file" accept="image/*" onChange={handleSignature} />

      <button className="btn" onClick={fillPDF}>
        Generate PDF
      </button>

      <style>{`
        .wrapper{max-width:760px;margin:auto;font-family:Arial}
        .input{
          width:100%;
          padding:10px;
          margin-bottom:6px;
          border-radius:8px;
          border:1px solid #ccc;
        }
        .btn{
          padding:12px 20px;
          background:#2563eb;
          color:#fff;
          border:none;
          border-radius:8px;
          font-weight:bold;
          cursor:pointer;
        }
        .fieldRow{margin-bottom:12px}
        .fontBtns{
          display:flex;
          gap:6px;
          align-items:center;
          margin-bottom:10px;
        }
        .fontBtns button{
          padding:4px 10px;
          cursor:pointer;
        }
      `}</style>
    </div>
  );
}
