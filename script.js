const templateRadios = document.querySelectorAll('input[name="template"]');
const templateLabels = document.querySelectorAll('.template-thumbnails label');
const previewBtn = document.getElementById("previewBtn");
const downloadBtn = document.getElementById("downloadBtn");
const cvOutput = document.getElementById("cvOutput");
const imageUpload = document.getElementById("imageUpload");

let uploadedImage = "";

// Highlight selected template & auto-preview
templateRadios.forEach((radio, index) => {
  radio.addEventListener("change", () => {
    templateLabels.forEach(label => label.classList.remove("active"));
    templateLabels[index].classList.add("active");
    generateCV(); // auto preview on template change
  });
});

// Default first template active
templateLabels[0].classList.add("active");

// Upload profile image
imageUpload.addEventListener("change", (event) => {
  const file = event.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    uploadedImage = reader.result;
    generateCV(); // auto update preview with image
  };
  if (file) reader.readAsDataURL(file);
});

// ✅ Trigger Preview on Button Click
previewBtn.addEventListener("click", generateCV);

// ✅ Also auto-update preview whenever any form field changes
document.querySelectorAll("#cvForm input, #cvForm textarea").forEach(field => {
  field.addEventListener("input", generateCV);
});

// Generate CV Preview
function generateCV() {
    const name = document.getElementById("name").value || "Your Name";
    const title = document.getElementById("title").value || "Job Title";
    const email = document.getElementById("email").value || "example@email.com";
    const phone = document.getElementById("phone").value || "123-456-7890";
    const summary = document.getElementById("summary").value || "Short profile summary goes here.";
    const skills = document.getElementById("skills").value ? document.getElementById("skills").value.split(",") : ["Skill 1","Skill 2"];
    const experience = document.getElementById("experience").value || "Work experience details here.";
    const education = document.getElementById("education").value || "Education details here.";
    const template = document.querySelector("input[name='template']:checked").value;

    cvOutput.className = `cv ${template}`;
    let profileImg = uploadedImage ? `<img src="${uploadedImage}" class="profile-pic" />` : "";

    // Template Example (Template 1 + fallback for others)
    if (template === "template1") {
        cvOutput.innerHTML = `
        <div class="left">
          ${profileImg}
          <h2>${name}</h2><p>${title}</p><hr>
          <p>${email}<br>${phone}</p>
          <h4>Skills</h4><ul>${skills.map(s=>`<li>${s.trim()}</li>`).join("")}</ul>
        </div>
        <div class="right">
          <h3>Profile</h3><p>${summary}</p>
          <h3>Experience</h3><p>${experience}</p>
          <h3>Education</h3><p>${education}</p>
        </div>`;
    } else {
        cvOutput.innerHTML = `
        ${profileImg}
        <h2>${name}</h2><h4>${title}</h4><p>${email} | ${phone}</p>
        <h3>Profile</h3><p>${summary}</p>
        <h3>Skills</h3><ul>${skills.map(s=>`<li>${s.trim()}</li>`).join("")}</ul>
        <h3>Experience</h3><p>${experience}</p>
        <h3>Education</h3><p>${education}</p>`;
    }

    downloadBtn.style.display = "block";
}

// ✅ FIXED DOWNLOAD PDF
downloadBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;

    html2canvas(cvOutput, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let heightLeft = imgHeight;
        let position = 0;

        // First page
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add extra pages if content overflows
        while (heightLeft > 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save("My_CV.pdf");
    });
});

