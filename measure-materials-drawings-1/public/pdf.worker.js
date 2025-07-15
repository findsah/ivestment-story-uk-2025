// PDF.js worker fallback
// This file serves as a fallback for PDF.js worker
// The actual worker will be loaded from CDN

// If CDN fails, this provides a basic fallback
if (typeof importScripts === 'function') {
  try {
    importScripts('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js');
  } catch (e) {
    console.warn('Failed to load PDF.js worker from CDN:', e);
  }
}