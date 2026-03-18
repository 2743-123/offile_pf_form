import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { saveAs } from "file-saver";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";

import epfForm from "../assets/DeathClaim.pdf";
import notoFont from "../assets/NotoSans-Regular.ttf";

const workerUrl =
  "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

/* ================= INITIAL STATE ================= */

const initialState = {
  claimType: {
    providentFund: false,
    pension: false,
    edli: false,
  },

  member: {
    memberName: "",
    fatherName: "",
    spouseName: "",
    maritalStatus: "",
    aadhaar: "",
    uan: "",
    mobile: "",
    pfAccountNumber: "",
    dateOfLeaving: "",
    deathDate: "",
    schemeCertificateIssued: "",
    schemeCertificateNumber: "",
    schemeCertificateOffice: "",
    nonContributoryService: "",
    diedWhileInService: "",
  },

  claimants: [
    {
      name: "",
      guardian: "",
      aadhaar: "",
      gender: "",
      dob: "",
      maritalStatus: "",
      relation: "",
    },
  ],

  bankPF: [
    {
      name: "",
      account: "",
      bank: "",
      ifsc: "",
      branch: "",
    },
  ],

  bankPension: [
    {
      name: "",
      account: "",
      bank: "",
      ifsc: "",
      branch: "",
    },
  ],

  address: {
    line1: "",
    line2: "",
    city: "",
    state: "",
    pin: "",
  },

  declaration: {
    place: "",
    date: "",
  },

  signature: null,
};

/* ================= COMPONENT ================= */

export default function DeathClaim() {
  const [formData, setFormData] = useState(initialState);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fontSize, setFontSize] = useState(9);

  /* ================= HANDLERS ================= */

  const handleMemberChange = (e) => {
    const { name, value } = e.target;

    setFormData((p) => ({
      ...p,
      member: {
        ...p.member,
        [name]: value.toUpperCase(),
      },
    }));
  };

  const handleCheckbox = (e) => {
    const { name, checked } = e.target;

    setFormData((p) => ({
      ...p,
      claimType: {
        ...p.claimType,
        [name]: checked,
      },
    }));
  };

  /* CLAIMANTS */

  const updateClaimant = (i, field, value) => {
    const list = [...formData.claimants];
    list[i][field] = value.toUpperCase();

    setFormData({ ...formData, claimants: list });
  };

  const addClaimant = () => {
    setFormData((p) => ({
      ...p,
      claimants: [
        ...p.claimants,
        {
          name: "",
          guardian: "",
          aadhaar: "",
          gender: "",
          dob: "",
          maritalStatus: "",
          relation: "",
        },
      ],
    }));
  };

  /* BANK */

  const updateBank = (type, i, field, value) => {
    const list = [...formData[type]];
    list[i][field] = value.toUpperCase();

    setFormData({ ...formData, [type]: list });
  };

  const addBankRow = (type) => {
    setFormData((p) => ({
      ...p,
      [type]: [
        ...p[type],
        { name: "", account: "", bank: "", ifsc: "", branch: "" },
      ],
    }));
  };

  /* SIGNATURE */

  const handleSignature = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((p) => ({
        ...p,
        signature: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  /* FONT SIZE */

  const increaseFont = () => setFontSize((p) => p + 1);
  const decreaseFont = () => setFontSize((p) => Math.max(6, p - 1));

  /* ================= PDF ================= */

const generatePdfBytes = async () => {

const bytes = await fetch(epfForm).then(r => r.arrayBuffer())

const pdfDoc = await PDFDocument.load(bytes)

pdfDoc.registerFontkit(fontkit)

const fontBytes = await fetch(notoFont).then(r => r.arrayBuffer())

const font = await pdfDoc.embedFont(fontBytes)

const page = pdfDoc.getPages()[0]

const { height } = page.getSize()

const draw = (text,x,y)=>{

if(!text) return

page.drawText(text,{
x,
y,
size:fontSize,
font
})

}

/* CLAIM TYPE */

if(formData.claimType.providentFund)
draw("✓",247,height-100)

if(formData.claimType.pension)
draw("✓",362,height-91)

if(formData.claimType.edli)
draw("✓",487,height-99)

/* MEMBER */

draw(formData.member.memberName,302,height-115)
draw(formData.member.fatherName,310,height-128)
draw(formData.member.spouseName,310,height-138)
draw(formData.member.maritalStatus,310,height-155)
draw(formData.member.aadhaar,310,height-170)
draw(formData.member.uan,310,height-185)
draw(formData.member.mobile,446,height-42)

/* CLAIMANTS */

let claimantStartY = height-470

formData.claimants.forEach((c,i)=>{

const y = claimantStartY - (i*16)

draw(c.name,70,y)
draw(c.guardian,150,y)
draw(c.aadhaar,240,y)
draw(c.gender,300,y)
draw(c.dob,340,y)
draw(c.relation,440,y)

})

/* PF / EDLI BANK DETAILS */

let pfStartY = height-560

formData.bankPF.forEach((b,i)=>{

const y = pfStartY - (i*16)

draw(b.name,70,y)
draw(b.account,200,y)
draw(b.bank,330,y)
draw(b.ifsc,470,y)

})

/* PENSION BANK DETAILS */

let pensionStartY = height-620

formData.bankPension.forEach((b,i)=>{

const y = pensionStartY - (i*16)

draw(b.name,70,y)
draw(b.account,200,y)
draw(b.bank,330,y)
draw(b.ifsc,470,y)

})

/* ADDRESS */

draw(formData.address.line1,120,height-720)
draw(formData.address.pin,500,height-745)

/* SIGNATURE */

if(formData.signature){

const img = formData.signature.includes("png")
? await pdfDoc.embedPng(formData.signature)
: await pdfDoc.embedJpg(formData.signature)

page.drawImage(img,{
x:420,
y:90,
width:120,
height:40
})

}

return await pdfDoc.save()

}

  /* PREVIEW */

  const generatePreview = async () => {
    const pdfBytes = await generatePdfBytes();

    const blob = new Blob([pdfBytes], { type: "application/pdf" });

    setPreviewUrl(URL.createObjectURL(blob));
  };

  const downloadPdf = async () => {
    const pdfBytes = await generatePdfBytes();

    saveAs(new Blob([pdfBytes]), "DeathClaim.pdf");
  };

  /* ================= UI ================= */

  return (
    <div className="wrapper">
      <h2>EPFO Death Claim Form</h2>

      <button onClick={increaseFont}>Font +</button>
      <button onClick={decreaseFont}>Font -</button>

      <div className="section">
        <h3>Claim Type</h3>

        <label>
          <input
            type="checkbox"
            name="providentFund"
            onChange={handleCheckbox}
          />
          PF
        </label>

        <label>
          <input type="checkbox" name="pension" onChange={handleCheckbox} />
          Pension
        </label>

        <label>
          <input type="checkbox" name="edli" onChange={handleCheckbox} />
          EDLI
        </label>
      </div>

      <div className="section">
        <h3>Member Details</h3>

        {Object.keys(formData.member).map((k) => (
          <input
            key={k}
            name={k}
            placeholder={k}
            value={formData.member[k]}
            onChange={handleMemberChange}
            className="input"
          />
        ))}
      </div>

      <div className="section">
        <h3>Claimants</h3>

        {formData.claimants.map((c, i) => (
          <div key={i}>
            {Object.keys(c).map((field) => (
              <input
                key={field}
                placeholder={field}
                value={c[field]}
                onChange={(e) => updateClaimant(i, field, e.target.value)}
                className="input"
              />
            ))}
          </div>
        ))}

        <button onClick={addClaimant} className="btn">
          Add Claimant
        </button>
      </div>

      <div className="section">
        <h3>Address</h3>

        <input
          placeholder="Address Line 1"
          value={formData.address.line1}
          onChange={(e) =>
            setFormData({
              ...formData,
              address: { ...formData.address, line1: e.target.value },
            })
          }
        />

        <input
          placeholder="PIN"
          value={formData.address.pin}
          onChange={(e) =>
            setFormData({
              ...formData,
              address: { ...formData.address, pin: e.target.value },
            })
          }
        />
      </div>

      <div className="section">
        <h3>Bank Details (PF / EDLI)</h3>

        {formData.bankPF.map((b, i) => (
          <div key={i}>
            <input
              className="input"
              placeholder="Claimant Name"
              value={b.name}
              onChange={(e) => updateBank("bankPF", i, "name", e.target.value)}
            />

            <input
              className="input"
              placeholder="Account Number"
              value={b.account}
              onChange={(e) =>
                updateBank("bankPF", i, "account", e.target.value)
              }
            />

            <input
              className="input"
              placeholder="Bank Name"
              value={b.bank}
              onChange={(e) => updateBank("bankPF", i, "bank", e.target.value)}
            />

            <input
              className="input"
              placeholder="IFSC Code"
              value={b.ifsc}
              onChange={(e) => updateBank("bankPF", i, "ifsc", e.target.value)}
            />

            <input
              className="input"
              placeholder="Branch"
              value={b.branch}
              onChange={(e) =>
                updateBank("bankPF", i, "branch", e.target.value)
              }
            />
          </div>
        ))}

        <button className="btn" onClick={() => addBankRow("bankPF")}>
          Add PF Bank Row
        </button>
      </div>
      <div className="section">
        <h3>Bank Account Details For Pension</h3>

        {formData.bankPension.map((b, i) => (
          <div key={i}>
            <input
              className="input"
              placeholder="Claimant Name"
              value={b.name}
              onChange={(e) =>
                updateBank("bankPension", i, "name", e.target.value)
              }
            />

            <input
              className="input"
              placeholder="Account Number"
              value={b.account}
              onChange={(e) =>
                updateBank("bankPension", i, "account", e.target.value)
              }
            />

            <input
              className="input"
              placeholder="Bank Name"
              value={b.bank}
              onChange={(e) =>
                updateBank("bankPension", i, "bank", e.target.value)
              }
            />

            <input
              className="input"
              placeholder="IFSC Code"
              value={b.ifsc}
              onChange={(e) =>
                updateBank("bankPension", i, "ifsc", e.target.value)
              }
            />

            <input
              className="input"
              placeholder="Branch"
              value={b.branch}
              onChange={(e) =>
                updateBank("bankPension", i, "branch", e.target.value)
              }
            />
          </div>
        ))}

        <button className="btn" onClick={() => addBankRow("bankPension")}>
          Add Pension Bank Row
        </button>
      </div>

      <div className="section">
        <h3>Signature</h3>

        <input type="file" accept="image/*" onChange={handleSignature} />
      </div>

      <button className="btn" onClick={generatePreview}>
        Live Preview
      </button>

      <button className="btn" onClick={downloadPdf}>
        Download PDF
      </button>

      {previewUrl && (
        <div style={{ marginTop: 20, height: 600 }}>
          <Worker workerUrl={workerUrl}>
            <Viewer fileUrl={previewUrl} />
          </Worker>
        </div>
      )}

      <style>{`

.wrapper{max-width:1100px;margin:auto;font-family:Arial}

.section{margin:20px 0;padding:15px;border:1px solid #ddd;border-radius:10px}

.input{width:100%;padding:10px;margin-bottom:8px;border-radius:8px;border:1px solid #ccc}

.btn{padding:12px 20px;background:#dc2626;color:#fff;border:none;border-radius:10px;font-weight:bold;cursor:pointer;margin-right:10px}

`}</style>
    </div>
  );
}
