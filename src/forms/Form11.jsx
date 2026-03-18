import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { saveAs } from "file-saver";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";

import form11Pdf from "../assets/Form11.pdf";
import notoFont from "../assets/NotoSans-Regular.ttf";

const workerUrl =
  "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

/* ================= STATE ================= */

const initialState = {
  name_title:"", //tick mark 3 radio button 1 MR 2 MS 3 MRS
  dob: "",
  name: "",
  fatherName: "",
  relation: "",
  gender: "",
  mobile: "",
  email: "",
  epfMember: "",
  epsMember: "",
  uan: "",
  previos_pf_member_id: "",// isme 5 box hai 1 region code 2 office code 3 ESTABLISHMENT ID 4 EXTENSION 5 ACCOUNT NUMBER
  date_of_exit_for_previous_member_id: "", // isme 8 box hai ddmmyyyy ye formate me hai
  scheme_certificate_number: "",// certificate number
  ppo_number: "",// isme ppo number

  other_details: {
    international_worker: "", // isme yes or no ke niche box hai usme radio button se tick karna hai
    country_of_origin: "", // isme 2 box hai india or otherthan india usme ye 2 radio button chahiye
    passport_number: "",// yaha passport number
    passport_valid_from: "", // passport valid from ddmmyyyy ye formate me box me hai 16 box uper 8 niche 8 ddmmyyyy me starting se expiry
    educational_qualification: "", // isme 8 box hai 1 illiterate 2 non-matric 3 matric 4 senior secondary 5 graduate 6 post graduate 7 doctor 8 technical/profession ye radio button hai
    marital_status: "", // meriatl statuse me 4 box hai 1 married 2 unmerried 3 widow/widower 4 divorce isme radion button hai
    specially_abled: "", // pahle 2 box hai ye or no nagar no tick kare to koy bat nahi lakin yes karte or 3 box aate hai 1 locamotive 2 visual 3 hearing ye radio button hai
  },

  kyc: {
    bankAccount_name: "",// asper aaddharname aayega
    bankAccount_number: "", 
    ifsc: "", // ye sirf capital me chahiye

    aadhaar_name: "",
    aadhar_number: "",

    pan_name: "",
    pan_number: "",

    passport_name: "",
    passport_number: "",
    passport_expiry_date: "",

    driving_licence_name: "",
    driving_licence_number: "",
    driving_licence_expiry_date: "",

    election_card_name: "",
    election__card_number: "",

    ration_card_name: "",
    ration_card_number: "",

    esic_card_name: "",
    esic_card_number: "",
  },

  declaration: {
    place: "",
    date: "",
  },

  signature: null,
};

export default function Form11() {
  const [formData, setFormData] = useState(initialState);
  const [previewUrl, setPreviewUrl] = useState(null);

  const fontSize = 9;

  /* ================= DRAW FUNCTIONS ================= */

  const draw = (page, text, x, y, font) => {
    if (!text) return;

    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
    });
  };

  const drawCheck = (page, condition, x, y, font) => {
    if (!condition) return;

    page.drawText("✓", {
      x,
      y,
      size: fontSize + 2,
      font,
    });
  };

  /* ===== MULTI ROW BOX FUNCTION ===== */

  const drawBoxes = (
    page,
    text,
    startX,
    startY,
    gapX,
    gapY,
    boxesPerRow,
    font,
  ) => {
    if (!text) return;

    const chars = text.toUpperCase().split("");

    chars.forEach((c, i) => {
      const row = Math.floor(i / boxesPerRow);
      const col = i % boxesPerRow;

      if (c !== " ") {
        page.drawText(c, {
          x: startX + col * gapX,
          y: startY - row * gapY,
          size: fontSize,
          font,
        });
      }
    });
  };

  /* ================= SIGNATURE ================= */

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

  /* ================= PDF GENERATION ================= */

  const generatePdfBytes = async () => {
    const bytes = await fetch(form11Pdf).then((r) => r.arrayBuffer());

    const pdfDoc = await PDFDocument.load(bytes);

    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch(notoFont).then((r) => r.arrayBuffer());

    const font = await pdfDoc.embedFont(fontBytes);

    const pages = pdfDoc.getPages();

    /* correct page index */

    const page1 = pages[2];
    const page2 = pages[3];
    const page3 = pages[4];

    const { height } = page1.getSize();

    /* ===== PAGE 1 ===== */

    const fatherBoxes = [
      183, 203, 217, 231, 245, 259, 276, 295, 309, 323, 342, 358, 375, 395, 411,
      427, 445, 458, 477, 495, 512, 530, 546, 563, 579, 595,
    ];

    drawBoxes(page1, formData.name, 180, height - 230, 16.5, 30, 25, font);

    drawBoxes(
      page1,
      formData.dob.replace(/\D/g, ""),
      198,
      height - 322,
      24,
      20,
      8,
      font,
    );

    const drawBoxesVariable = (
      page,
      text,
      xArray,
      startY,
      rowGap,
      boxesPerRow,
      font,
    ) => {
      if (!text) return;

      const chars = text.toUpperCase().split("");

      chars.forEach((c, i) => {
        const row = Math.floor(i / boxesPerRow);
        const col = i % boxesPerRow;

        if (c !== " " && xArray[col]) {
          page.drawText(c, {
            x: xArray[col],
            y: startY - row * rowGap,
            size: fontSize,
            font,
          });
        }
      });
    };

    drawBoxes(page1, formData.mobile, 153, height - 550, 35, 20, 10, font);

    drawBoxes(
      page1,
      formData.email,
      155, // startX
      height - 590, // Y
      32, // box gap
      16, // row gap
      14, // total boxes
      font,
    );

    /* checkbox */

    drawBoxesVariable(
      page1,
      formData.fatherName,
      fatherBoxes,
      height - 352, // first row Y
      22, // row gap
      25, // boxes per row
      font,
    );
    drawCheck(page1, formData.relation === "HUSBAND", 330, height - 445, font);
    drawCheck(page1, formData.relation === "FATHER", 245, height - 445, font);

    drawCheck(page1, formData.gender === "MALE", 215, height - 505, font);
    drawCheck(page1, formData.gender === "FEMALE", 280, height - 505, font);
    drawCheck(
      page1,
      formData.gender === "TRANSGENDER",
      350,
      height - 505,
      font,
    );

    drawCheck(page1, formData.epfMember === "YES", 318, height - 665, font);
    drawCheck(page1, formData.epfMember === "NO", 435, height - 665, font);

    drawCheck(page1, formData.epsMember === "YES", 318, height - 702, font);
    drawCheck(page1, formData.epsMember === "NO", 435, height - 702, font);

    /* ===== PAGE 2 ===== */

    drawBoxes(page2, formData.uan, 120, height - 90, 34, 22, 12, font);

    /* ===== PAGE 3 ===== */

    draw(
      page3,
      formData.kyc.aadhaar,
      250,
      height - 85,

      font,
    );

    drawBoxes(page3, formData.kyc.pan, 150, height - 210, 12, 20, 10, font);

    drawBoxes(
      page3,
      formData.kyc.bankAccount,
      150,
      height - 240,
      12,
      20,
      20,
      font,
    );

    draw(page3, formData.kyc.ifsc, 150, height - 265, font);

    draw(page3, formData.declaration.place, 150, height - 320, font);

    draw(page3, formData.declaration.date, 300, height - 320, font);

    /* ===== SIGNATURE ===== */

    if (formData.signature) {
      const img = formData.signature.includes("png")
        ? await pdfDoc.embedPng(formData.signature)
        : await pdfDoc.embedJpg(formData.signature);

      page3.drawImage(img, {
        x: 420,
        y: 100,
        width: 120,
        height: 40,
      });
    }

    return await pdfDoc.save();
  };

  /* ================= PREVIEW ================= */

  const preview = async () => {
    const bytes = await generatePdfBytes();

    const blob = new Blob([bytes], { type: "application/pdf" });

    setPreviewUrl(URL.createObjectURL(blob));
  };

  const download = async () => {
    const bytes = await generatePdfBytes();

    saveAs(new Blob([bytes]), "Form11.pdf");
  };

  /* ================= UI ================= */

  return (
    <div className="wrapper">
      <h2>EPFO Form 11</h2>

      <input
        placeholder="Name"
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />

      <input
        placeholder="DOB"
        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
      />

      <input
        placeholder="Father Name"
        onChange={(e) =>
          setFormData({ ...formData, fatherName: e.target.value })
        }
      />

        <h3>Relation</h3>

      <label>
        <input
          type="radio"
          name="relation"
          value="FATHER"
          onChange={(e) =>
            setFormData({ ...formData, relation: e.target.value })
          }
        />
        Father
      </label>

      <label>
        <input
          type="radio"
          name="relation"
          value="HUSBAND"
          onChange={(e) =>
            setFormData({ ...formData, relation: e.target.value })
          }
        />
        Husband
      </label>

           <h3>Gender</h3>

      <label>
        <input
          type="radio"
          name="gender"
          value="MALE"
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
        />
        Male
      </label>

      <label>
        <input
          type="radio"
          name="gender"
          value="FEMALE"
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
        />
        Female
      </label>

      <label>
        <input
          type="radio"
          name="gender"
          value="TRANSGENDER"
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
        />
        Transgender
      </label>
<p>
      <input
        placeholder="Mobile"
        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
      />
      </p>

      <input
        placeholder="Email"
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />

      <input
        placeholder="UAN"
        onChange={(e) => setFormData({ ...formData, uan: e.target.value })}
      />

      <input
        placeholder="Aadhaar"
        onChange={(e) =>
          setFormData({
            ...formData,
            kyc: { ...formData.kyc, aadhaar: e.target.value },
          })
        }
      />

      <input
        placeholder="PAN"
        onChange={(e) =>
          setFormData({
            ...formData,
            kyc: { ...formData.kyc, pan: e.target.value },
          })
        }
      />

      <input
        placeholder="Bank Account"
        onChange={(e) =>
          setFormData({
            ...formData,
            kyc: { ...formData.kyc, bankAccount: e.target.value },
          })
        }
      />

      <input
        placeholder="IFSC"
        onChange={(e) =>
          setFormData({
            ...formData,
            kyc: { ...formData.kyc, ifsc: e.target.value },
          })
        }
      />

      {/* checkbox UI */}

    

 

      <h3>Earlier Member</h3>

      <label>
        <input
          type="radio"
          name="epf"
          value="YES"
          onChange={(e) =>
            setFormData({ ...formData, epfMember: e.target.value })
          }
        />
        EPF Yes
      </label>

      <label>
        <input
          type="radio"
          name="epf"
          value="NO"
          onChange={(e) =>
            setFormData({ ...formData, epfMember: e.target.value })
          }
        />
        EPF No
      </label>

      <label>
        <input
          type="radio"
          name="eps"
          value="YES"
          onChange={(e) =>
            setFormData({ ...formData, epsMember: e.target.value })
          }
        />
        EPS Yes
      </label>

      <label>
        <input
          type="radio"
          name="eps"
          value="NO"
          onChange={(e) =>
            setFormData({ ...formData, epsMember: e.target.value })
          }
        />
        EPS No
      </label>

      <input type="file" accept="image/*" onChange={handleSignature} />

      <br />

      <button onClick={preview}>Preview</button>

      <button onClick={download}>Download</button>

      {previewUrl && (
        <div style={{ height: 600 }}>
          <Worker workerUrl={workerUrl}>
            <Viewer fileUrl={previewUrl} />
          </Worker>
        </div>
      )}
    </div>
  );
}
