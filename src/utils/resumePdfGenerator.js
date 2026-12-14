import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

/**
 * Captures A4 .resume-sheet nodes inside containerEl (or containerEl itself)
 * and builds a multi-page A4 PDF Blob.
 */
export const generateResumePdfBlob = async (containerEl) => {
  if (!containerEl) {
    throw new Error("Resume preview container not mounted.");
  }

  const sheetNodes = Array.from(containerEl.querySelectorAll(".resume-sheet"));
  const targets = sheetNodes.length > 0 ? sheetNodes : [containerEl];

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < targets.length; i++) {
    const canvas = await html2canvas(targets[i], {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    const imgData = canvas.toDataURL("image/jpeg", 0.92);
    if (i > 0) pdf.addPage();
    pdf.addImage(imgData, "JPEG", 0, 0, pageWidth, pageHeight);
  }

  return pdf.output("blob");
};
