# Kaizen Q Events — API Documentation

This document describes the API endpoints and integration protocols for Kaizen Q Events, including Google Apps Script backend services.

---

## 1. Certificate Verification API

The Certificate Verification API connects to a deployed Google Apps Script Web App that queries the centralized Google Sheets certificate registry.

### Endpoint URL
- **Configured Deployed URLs**:
  - **Generative AI Bootcamp (`VITE_GAI_CERTIFICATE_API_URL`)**:
    `https://script.google.com/macros/s/AKfycbwkfRzdstLEN19l99llDuZdv7gSocPsuVdGJrsmO26nvBi_nfK-2fY8_cALbHql2V-E/exec`
  - **Java with AI & General (`VITE_CERTIFICATE_API_URL`)**:
    `https://script.google.com/macros/s/AKfycbxTKcxuXQeLAV29FmKHvsWL76hdKweJZfnkye8EVdmG4clbMuaL2umKYlaOOFk0-UFU/exec`
  - **Python with AI (`VITE_PYTHON_CERTIFICATE_API_URL`)**:
    `https://script.google.com/macros/s/AKfycbyH1IP4W8EcYLTbHgb7Zr9LCkScGjZsy8zkMN-kieJG8HzogK-YqSlzLsi-Llz524qqng/exec`

### Protocol Support
The endpoint supports standard HTTP `GET` requests returning JSON, as well as JSONP requests via the `callback` query parameter for environments where browser cross-origin redirects require script-tag injection.

---

### Request

#### Method
`GET`

#### Query Parameters
| Parameter | Type | Required | Description | Example |
| :--- | :--- | :--- | :--- | :--- |
| `action` | string | Yes | Must be set to `verify` | `verify` |
| `cert` | string | Yes | Unique Certificate ID to verify | `KQE-GAI-2026-0001` or `KQE-JAI-2026-0001` |
| `callback` | string | Optional | Name of JSONP callback function | `jsonp_callback_12345` |

#### Example Request (Direct JSON)
```http
GET /macros/s/AKfycbxTKcxuXQeLAV29FmKHvsWL76hdKweJZfnkye8EVdmG4clbMuaL2umKYlaOOFk0-UFU/exec?action=verify&cert=KQE-JAI-2026-0001 HTTP/1.1
Host: script.google.com
```

#### Example Request (JSONP)
```http
GET /macros/s/AKfycbxTKcxuXQeLAV29FmKHvsWL76hdKweJZfnkye8EVdmG4clbMuaL2umKYlaOOFk0-UFU/exec?action=verify&cert=KQE-JAI-2026-0001&callback=handleVerification HTTP/1.1
Host: script.google.com
```

---

### Responses

#### Success Response (Certificate Found & Valid)
**HTTP Status**: `200 OK`  
**Content-Type**: `application/json`

```json
{
  "success": true,
  "certificate": {
    "fullName": "S Manoj Kumar",
    "certificateId": "KQE-JAI-2026-0001",
    "completionDate": "02-10-2026",
    "course": "Java with AI Bootcamp",
    "organization": "Kaizen Q Events",
    "verificationUrl": "https://kaizenqevents.click/verify?cert=KQE-JAI-2026-0001",
    "pdfUrl": "https://drive.google.com/file/d/1_w5yz1Jmt31s0dWYYIn2MTuJ1T5R4kJQ/view"
  }
}
```

*When `callback` query parameter is provided, output is wrapped in JSONP:*
```javascript
handleVerification({
  "success": true,
  "certificate": {
    "fullName": "S Manoj Kumar",
    "certificateId": "KQE-JAI-2026-0001",
    "completionDate": "02-10-2026",
    "course": "Java with AI Bootcamp",
    "organization": "Kaizen Q Events",
    "verificationUrl": "https://kaizenqevents.click/verify?cert=KQE-JAI-2026-0001",
    "pdfUrl": "https://drive.google.com/file/d/1_w5yz1Jmt31s0dWYYIn2MTuJ1T5R4kJQ/view"
  }
});
```

#### Not Found Response (Invalid / Missing Certificate)
**HTTP Status**: `200 OK`  
**Content-Type**: `application/json`

```json
{
  "success": false,
  "message": "Certificate not found"
}
```

#### Error Response (Malformed Request or Execution Error)
```json
{
  "result": "error",
  "error": "Missing required cert parameter"
}
```

---

## 2. Frontend Client Integration

The frontend client accesses this API through the `certificateService` module (`src/services/certificateService.ts`).
- Dual transport mechanism: Attempts modern `fetch()` with timeout; automatically falls back to `fetchJSONP()` if CORS prevents direct JSON parsing.
- Dynamic routing: Automatically checks specific prefix endpoints (e.g. `KQE-GAI-`, `KQE-PY-`, `KQE-JAI-`) with fallback to primary registry.
- Normalizes all response schemas to ensure robust handling regardless of Google Sheet column header variations.
