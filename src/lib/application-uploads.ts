const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

// Leave space for the fields and multipart headers below Vercel's default request limit.
export const maxUploadBytes = 4_000_000;

export function validateApplicationUploads(files: File[]) {
  if (files.length > 12) return "Please select no more than 12 files.";
  if (files.reduce((total, file) => total + file.size, 0) > maxUploadBytes) {
    return "Your files exceed 4 MB total. Choose smaller files or remove them to continue without uploads.";
  }
  const unsupported = files.find((file) => !allowedTypes.has(file.type));
  return unsupported ? `${unsupported.name} must be a JPG, PNG, WebP, or PDF.` : null;
}
