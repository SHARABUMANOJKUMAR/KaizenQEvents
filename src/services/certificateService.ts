export interface CertificateData {
  fullName: string;
  certificateId: string;
  completionDate: string;
  course: string;
  organization: string;
  verificationUrl: string;
  pdfUrl: string;
}

const getEnvVar = (key: string, defaultValue: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return import.meta.env[key];
    }
  } catch {
    // Ignore in non-Vite environments
  }
  return defaultValue;
};

// Configured deployed Apps Script Web App endpoints
const PRIMARY_CERT_API = 
  getEnvVar('VITE_CERTIFICATE_API_URL', 'https://script.google.com/macros/s/AKfycbxTKcxuXQeLAV29FmKHvsWL76hdKweJZfnkye8EVdmG4clbMuaL2umKYlaOOFk0-UFU/exec');

const PYTHON_CERT_API = 
  getEnvVar('VITE_PYTHON_CERTIFICATE_API_URL', 'https://script.google.com/macros/s/AKfycbyH1IP4W8EcYLTbHgb7Zr9LCkScGjZsy8zkMN-kieJG8HzogK-YqSlzLsi-Llz524qqng/exec');

const GAI_CERT_API = 
  getEnvVar('VITE_GAI_CERTIFICATE_API_URL', 'https://script.google.com/macros/s/AKfycbwkfRzdstLEN19l99llDuZdv7gSocPsuVdGJrsmO26nvBi_nfK-2fY8_cALbHql2V-E/exec');

const LEGACY_CERT_API = 
  "https://script.google.com/macros/s/AKfycbxlZtIKCjqnijS0-Iw7GJnm70f0l4ak2OCrQrPX5AXyKYjTbJbefkUm0pGS8zXYvFhY/exec";

/**
 * Resilient JSONP request with timeout and automatic DOM cleanup.
 * Used as a fallback when browser CORS prevents direct fetch() to Google Apps Script.
 */
const fetchJSONP = (baseUrl: string, timeoutMs = 8000): Promise<any> => {
  return new Promise((resolve, reject) => {
    const callbackName = 'jsonp_cert_' + Math.round(1000000 * Math.random());
    const script = document.createElement('script');
    let hasTimedOut = false;

    const timer = window.setTimeout(() => {
      hasTimedOut = true;
      cleanup();
      reject(new Error(`JSONP request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const cleanup = () => {
      window.clearTimeout(timer);
      try {
        if ((window as any)[callbackName]) {
          delete (window as any)[callbackName];
        }
      } catch {
        (window as any)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    // Setup callback
    (window as any)[callbackName] = (data: any) => {
      if (hasTimedOut) return;
      cleanup();
      resolve(data);
    };

    // Handle script tag load error
    script.onerror = () => {
      if (hasTimedOut) return;
      cleanup();
      reject(new Error('JSONP script load error'));
    };

    const separator = baseUrl.includes('?') ? '&' : '?';
    script.src = `${baseUrl}${separator}callback=${callbackName}`;
    script.async = true;
    document.body.appendChild(script);
  });
};

/**
 * Dual-transport query helper:
 * 1. Tries direct fetch() with a timeout.
 * 2. If blocked by CORS or network, falls back seamlessly to fetchJSONP().
 */
async function queryAppsScript(endpointUrl: string, certificateId: string): Promise<any> {
  const queryUrl = `${endpointUrl}?action=verify&cert=${encodeURIComponent(certificateId.trim())}`;

  // Attempt 1: Direct fetch
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(queryUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        // If response is not pure JSON (e.g., wrapped in callback or HTML redirect), fall back to JSONP
      }
    }
  } catch (directFetchError) {
    // Network or CORS error; transparently fall through to JSONP
  }

  // Attempt 2: JSONP fallback
  try {
    return await fetchJSONP(queryUrl, 8000);
  } catch (jsonpError) {
    throw new Error(`Failed to query verification API: ${jsonpError instanceof Error ? jsonpError.message : String(jsonpError)}`);
  }
}

/**
 * Normalizes different Google Apps Script and Google Sheet data schemas into CertificateData.
 */
function normalizeCertificateResponse(raw: any, fallbackId: string): CertificateData | null {
  if (!raw) return null;

  // Explicit failure response from Apps Script
  if (raw.success === false || raw.result === 'error' || raw.found === false) {
    return null;
  }

  // Nested certificate object
  const certObj = raw.certificate || raw;

  const fullName = 
    certObj.fullName || 
    certObj['Full Name'] || 
    certObj.name || 
    certObj.Name || 
    certObj.studentName || 
    '';

  const certificateId = 
    certObj.certificateId || 
    certObj.CertificateID || 
    certObj['Certificate ID'] || 
    certObj.id || 
    fallbackId;

  // If no recipient name could be extracted, this is not a valid certificate record
  if (!fullName || fullName.trim() === '') {
    return null;
  }

  const completionDate = 
    certObj.completionDate || 
    certObj['Completion Date'] || 
    certObj.Date || 
    certObj.date || 
    certObj.issueDate || 
    '';

  const course = 
    certObj.course || 
    certObj['Program'] || 
    certObj.courseName || 
    certObj.eventTitle || 
    'Kaizen Q Events Bootcamp';

  const organization = 
    certObj.organization || 
    certObj.IssuedBy || 
    certObj.Organization || 
    'Kaizen Q Events';

  const verificationUrl = 
    certObj.verificationUrl || 
    certObj['Verification URL'] || 
    `https://kaizenqevents.click/verify?cert=${encodeURIComponent(certificateId)}`;

  const pdfUrl = 
    certObj.pdfUrl || 
    certObj['PDF URL'] || 
    certObj.pdf_url || 
    certObj.driveUrl || 
    certObj.fileUrl || 
    '';

  return {
    fullName: fullName.trim(),
    certificateId: certificateId.trim(),
    completionDate: completionDate.trim(),
    course: course.trim(),
    organization: organization.trim(),
    verificationUrl: verificationUrl.trim(),
    pdfUrl: pdfUrl.trim(),
  };
}

export const certificateService = {
  /**
   * Queries the Google Apps Script backend to verify a Certificate ID against live Google Sheets records.
   * Returns CertificateData if valid, null if invalid or not found.
   * Throws an error only on network/infrastructure failure.
   */
  getCertificateById: async (certificateId: string): Promise<CertificateData | null> => {
    const trimmedId = certificateId.trim();
    if (!trimmedId) return null;

    const upperId = trimmedId.toUpperCase();
    const candidateEndpoints: string[] = [];

    // Route by certificate prefix
    if (upperId.startsWith('KQE-PY-')) {
      candidateEndpoints.push(PYTHON_CERT_API);
      if (PRIMARY_CERT_API !== PYTHON_CERT_API) {
        candidateEndpoints.push(PRIMARY_CERT_API);
      }
    } else if (upperId.startsWith('KQE-GAI-') || upperId.startsWith('KQE-GENAI-') || upperId.startsWith('KQE-AAI-')) {
      candidateEndpoints.push(GAI_CERT_API);
      if (PRIMARY_CERT_API !== GAI_CERT_API) {
        candidateEndpoints.push(PRIMARY_CERT_API);
      }
    } else {
      candidateEndpoints.push(PRIMARY_CERT_API);
      if (LEGACY_CERT_API !== PRIMARY_CERT_API) {
        candidateEndpoints.push(LEGACY_CERT_API);
      }
    }

    let lastError: Error | null = null;

    for (const endpoint of candidateEndpoints) {
      try {
        const rawResponse = await queryAppsScript(endpoint, trimmedId);
        const cert = normalizeCertificateResponse(rawResponse, trimmedId);
        if (cert) {
          return cert;
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        // Continue to next candidate endpoint
      }
    }

    // If all candidate endpoints failed due to network errors
    if (lastError && candidateEndpoints.length === 1) {
      throw lastError;
    }

    // No certificate found in the registry
    return null;
  },
};
