import { useState, memo } from "react";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { saveAs } from "file-saver";
import epfForm from "../assets/Form13.pdf";
import notoFont from "../assets/NotoSans-Regular.ttf";

/* ================= FIELD ================= */

const InputRow = memo(
  ({ name, placeholder, value, onChange, onInc, onDec, size }) => {
    const isAddress =
      name.toLowerCase().includes("address");

    const commonProps = {
      name,
      placeholder,
      value,
      onChange,
      className: "input",
    };

    return (
      <div className="fieldRow">
        {isAddress ? (
          <textarea {...commonProps} rows={2} />
        ) : (
          <input {...commonProps} />
        )}

        <div className="fontBtns">
          <button type="button" onClick={onDec}>−</button>
          <span>{size}</span>
          <button type="button" onClick={onInc}>+</button>
        </div>
      </div>
    );
  }
);

/* ================= MAIN ================= */

export default function Form13() {
  const [formData, setFormData] = useState({
    officeName: "",
    officeAddress: "",
    trustName: "",
    trustAddress: "",

    name: "",
    fatherName: "",
    mobile: "",
    email: "",
    bankAccount: "",
    ifsc: "",

    previousPfNo: "",
    previousEstablishment: "",
    previousPfOffice: "",
    dob: "",
    prevJoin: "",
    prevLeave: "",

    presentPfNo: "",
    presentEstablishment: "",
    presentPfOffice: "",
    presentJoin: "",
    trustFundName: "",
    employeeCode: "",

    signature: null,
    memberDate: "",
  });

  /* ===== per-field font sizes ===== */

  const [fontSizes, setFontSizes] = useState({});

  const getSize = (key) => fontSizes[key] || 10;

  const incFont = (key) =>
    setFontSizes((p) => ({
      ...p,
      [key]: Math.min(getSize(key) + 1, 24),
    }));

  const decFont = (key) =>
    setFontSizes((p) => ({
      ...p,
      [key]: Math.max(getSize(key) - 1, 6),
    }));

  /* ================= HANDLERS ================= */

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

  /* ===== multiline drawer ===== */

  const drawMultiline = (page, text, x, y, size, font) => {
    if (!text) return;
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      page.drawText(line, {
        x,
        y: y - i * (size + 2),
        size,
        font,
      });
    });
  };

  /* ================= PDF ================= */

  const fillPDF = async () => {
    const bytes = await fetch(epfForm).then((r) => r.arrayBuffer());
    const pdfDoc = await PDFDocument.load(bytes);
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch(notoFont).then((r) => r.arrayBuffer());
    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();
    const p1 = pages[0];
    const p2 = pages[1];

    const { height } = p1.getSize();
    const { height: h2 } = p2.getSize();

    const draw = (page, key, text, x, y) => {
      if (!text) return;

      const size = getSize(key);

      if (key.toLowerCase().includes("address")) {
        drawMultiline(page, text, x, y, size, font);
      } else {
        page.drawText(text, { x, y, size, font });
      }
    };

    /* PAGE 1 */

    draw(p1, "officeName", formData.officeName, 145, height - 220);
    draw(p1, "officeAddress", formData.officeAddress, 60, height - 242);
    draw(p1, "trustName", formData.trustName, 360, height - 205);
    draw(p1, "trustAddress", formData.trustAddress, 360, height - 220);

    draw(p1, "name", formData.name, 130, height - 367);
    draw(p1, "fatherName", formData.fatherName, 220, height - 387);
    draw(p1, "mobile", formData.mobile, 185, height - 405);
    draw(p1, "email", formData.email, 340, height - 405);
    draw(p1, "bankAccount", formData.bankAccount, 180, height - 427);
    draw(p1, "ifsc", formData.ifsc, 430, height - 427);

    draw(p1, "previousPfNo", formData.previousPfNo, 170, height - 485);
    draw(
      p1,
      "previousEstablishment",
      formData.previousEstablishment,
      90,
      height - 558
    );
    draw(
      p1,
      "previousPfOffice",
      formData.previousPfOffice,
      335,
      height - 574
    );
    draw(p1, "dob", formData.dob, 155, height - 596);
    draw(p1, "prevJoin", formData.prevJoin, 395, height - 596);
    draw(p1, "prevLeave", formData.prevLeave, 163, height - 615);

    /* PAGE 2 */

    draw(p1, "presentPfNo", formData.presentPfNo, 163, h2 - 670);
    draw(
      p1,
      "presentEstablishment",
      formData.presentEstablishment,
      90,
      h2 - 738
    );
    draw(
      p2,
      "presentPfOffice",
      formData.presentPfOffice,
      315,
      h2 - 85
    );
    draw(p2, "presentJoin", formData.presentJoin, 190, h2 - 106);
    draw(
      p2,
      "trustFundName",
      formData.trustFundName,
      205,
      h2 - 146
    );
    draw(p2, "employeeCode", formData.employeeCode, 232, h2 - 164);
    draw(p2, "memberDate", formData.memberDate, 440, h2 - 290);

    if (formData.signature) {
      const img = formData.signature.includes("png")
        ? await pdfDoc.embedPng(formData.signature)
        : await pdfDoc.embedJpg(formData.signature);

      p2.drawImage(img, {
        x: 400,
        y: 580,
        width: 120,
        height: 40,
      });
    }

    const pdfBytes = await pdfDoc.save();
    saveAs(new Blob([pdfBytes]), "Form13_Filled.pdf");
  };

  /* ================= UI ================= */

  return (
    <div className="wrapper">
      <h2>Form 13 Transfer Fill</h2>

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
        .wrapper{max-width:720px;margin:auto;font-family:Arial}
        .input{
          width:100%;
          padding:10px;
          margin-bottom:6px;
          border-radius:8px;
          border:1px solid #ccc;
        }
        .btn{
          padding:12px 20px;
          background:#16a34a;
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