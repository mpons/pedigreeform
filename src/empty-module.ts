// Stub for jsPDF's optional raster/HTML dynamic imports (html2canvas, canvg,
// dompurify). We only generate vector PDFs via svg2pdf.js, so these are never
// used at runtime. Aliasing them here keeps them out of the build output.
export default {}
