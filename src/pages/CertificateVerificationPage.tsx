import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ArrowLeft, 
  BadgeCheck, 
  Download, 
  Share2, 
  Copy,
  ExternalLink,
  Search,
  GraduationCap,
  Calendar,
  Building2,
  ShieldCheck,
  Award,
  RefreshCw
} from 'lucide-react';
import { Button, Card, Typography, Input, Badge } from '../components/ui';
import { certificateService, type CertificateData } from '../services/certificateService';

/**
 * Normalizes Google Drive and storage URLs for preview, direct view, and instant download.
 */
const normalizePdfUrl = (url?: string) => {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();

  let fileId = '';
  const fileIdMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (fileIdMatch && fileIdMatch[1]) {
    fileId = fileIdMatch[1];
  } else {
    const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch && idMatch[1]) {
      fileId = idMatch[1];
    }
  }

  if (fileId) {
    return {
      fileId,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isGoogleDrive: true,
    };
  }

  return {
    fileId: '',
    previewUrl: trimmed,
    viewUrl: trimmed,
    downloadUrl: trimmed,
    isGoogleDrive: false,
  };
};

export const CertificateVerificationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const certIdParam = searchParams.get('cert');
  const navigate = useNavigate();

  const [manualCertId, setManualCertId] = useState(certIdParam || '');
  const [loading, setLoading] = useState<boolean>(!!certIdParam);
  const [networkError, setNetworkError] = useState<boolean>(false);
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<boolean>(false);

  // Sync manual input with query param when query param changes
  const prevCertParamRef = React.useRef(certIdParam);
  useEffect(() => {
    if (certIdParam !== prevCertParamRef.current) {
      prevCertParamRef.current = certIdParam;
      if (certIdParam) {
        setManualCertId(certIdParam);
      }
    }
  }, [certIdParam]);

  // Execute verification query
  useEffect(() => {
    async function performVerification() {
      if (!certIdParam || !certIdParam.trim()) {
        setLoading(false);
        setCertificate(null);
        setNetworkError(false);
        return;
      }

      setLoading(true);
      setNetworkError(false);
      setCertificate(null);

      try {
        const result = await certificateService.getCertificateById(certIdParam.trim());
        setCertificate(result);
      } catch (err) {
        console.error('Certificate verification failed:', err);
        setNetworkError(true);
      } finally {
        setLoading(false);
      }
    }

    performVerification();
  }, [certIdParam]);

  const pdfInfo = useMemo(() => {
    return normalizePdfUrl(certificate?.pdfUrl);
  }, [certificate?.pdfUrl]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = manualCertId.trim();
    if (cleanId) {
      navigate(`/verify?cert=${encodeURIComponent(cleanId)}`);
    }
  };

  const handleQuickSearch = (id: string) => {
    setManualCertId(id);
    navigate(`/verify?cert=${encodeURIComponent(id)}`);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback if clipboard API is restricted
    }
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleShare = async () => {
    if (navigator.share && certificate) {
      try {
        await navigator.share({
          title: `Verified ${certificate.course} Certificate`,
          text: `Official Certificate for ${certificate.fullName} in ${certificate.course} from Kaizen Q Events.`,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    handleCopyLink();
  };

  const handleLinkedInShare = () => {
    const currentUrl = encodeURIComponent(window.location.href);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A2E] flex flex-col">
      <SEO 
        title={
          certificate 
            ? `Verified Certificate — ${certificate.fullName} | Kaizen Q Events` 
            : 'QR Certificate Verification | Kaizen Q Events'
        }
        description="Verify official certificates of completion issued by Kaizen Q Events for bootcamps and workshops."
        noindex={!certificate}
      />

      {/* Top Header & Trust Navigation */}
      <header className="bg-white border-b border-[#E8EAED] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <img 
                src="https://res.cloudinary.com/dwv8kc9vb/image/upload/v1788465282/KAIZEN_Q_EVENTS_kxjtz4.png" 
                alt="Kaizen Q Events" 
                className="h-9 sm:h-10 object-contain group-hover:opacity-90 transition-opacity"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-[#E8EAED]" />
            <Badge 
              variant="navy" 
              size="sm" 
              label="Credential Registry" 
              icon={<ShieldCheck size={14} className="text-[#0891B2]" />}
              className="hidden sm:inline-flex"
            />
          </div>

          <Link to="/">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={16} />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        
        {/* Verification Hero & Manual Verification Card */}
        <section className="space-y-4">
          <div className="text-center space-y-2">
            <Typography variant="h1" color="navy" align="center">
              Certificate Verification
            </Typography>
            <Typography variant="body" color="muted" align="center" className="max-w-2xl mx-auto">
              Scan the QR code on your certificate or enter the dynamic Certificate ID below to confirm authenticity against our live registry.
            </Typography>
          </div>

          <Card className="shadow-sm border-[#E8EAED] p-5 sm:p-6 bg-white">
            <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3 items-center">
              <div className="flex-1 w-full">
                <Input
                  id="certificate-id-input"
                  aria-label="Certificate ID"
                  placeholder="e.g. KQE-GAI-2026-0001 or KQE-JAI-2026-0001"
                  value={manualCertId}
                  onChange={(e) => setManualCertId(e.target.value)}
                  leftIcon={<Search size={18} />}
                  className="font-mono uppercase text-center sm:text-left text-sm"
                  required
                />
              </div>
              <Button 
                type="submit" 
                variant="royal" 
                size="md" 
                loading={loading}
                leftIcon={<BadgeCheck size={18} />}
                className="w-full sm:w-auto shrink-0"
              >
                Verify Certificate
              </Button>
            </form>

            {/* Quick Suggestions / Sample IDs */}
            <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center gap-2">
              <Typography variant="caption" color="subtle">
                Try Sample:
              </Typography>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuickSearch('KQE-JAI-2026-0001')}
                className="text-xs h-7 px-2 font-mono text-[#1D4ED8] bg-[#EBF3FF] hover:bg-[#DBEAFE]"
              >
                KQE-JAI-2026-0001
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuickSearch('KQE-GAI-2026-0001')}
                className="text-xs h-7 px-2 font-mono text-[#0891B2] bg-[#ECFEFF] hover:bg-[#CFFAFE]"
              >
                KQE-GAI-2026-0001
              </Button>
            </div>
          </Card>
        </section>

        {/* Dynamic Verification Result Section */}

        {/* 1. Loading State */}
        {loading && (
          <Card className="text-center p-8 sm:p-12 border-[#E8EAED] shadow-sm bg-white space-y-4">
            <div className="flex justify-center">
              <div className="w-14 h-14 rounded-full border-4 border-[#E8EAED] border-t-[#1D4ED8] border-r-[#0891B2] animate-spin" />
            </div>
            <div className="space-y-1">
              <Typography variant="h3" color="navy" align="center">
                Verifying Certificate Authenticity...
              </Typography>
              <Typography variant="body" color="muted" align="center">
                Querying the Kaizen Q Events registry to securely validate the credential ledger.
              </Typography>
            </div>
            {certIdParam && (
              <div className="inline-block bg-[#F8F9FA] border border-[#E8EAED] px-4 py-1.5 rounded-lg">
                <Typography variant="mono" color="subtle">
                  Checking: {certIdParam}
                </Typography>
              </div>
            )}
          </Card>
        )}

        {/* 2. Network / API Error State */}
        {!loading && networkError && (
          <Card className="text-center p-8 border-[#FDE68A] shadow-sm bg-white space-y-5">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <Typography variant="h3" color="navy" align="center">
                Verification Service Unavailable
              </Typography>
              <Typography variant="body" color="muted" align="center" className="max-w-md mx-auto">
                We were unable to reach the certificate verification registry due to a temporary network issue. Please retry your request.
              </Typography>
            </div>
            <div className="flex justify-center gap-3">
              <Button 
                variant="royal" 
                size="md" 
                leftIcon={<RefreshCw size={16} />}
                onClick={() => {
                  if (certIdParam) {
                    navigate(`/verify?cert=${encodeURIComponent(certIdParam)}`);
                  }
                }}
              >
                Retry Verification
              </Button>
            </div>
          </Card>
        )}

        {/* 3. Missing Certificate ID State */}
        {!loading && !networkError && !certIdParam && (
          <Card className="text-center p-8 sm:p-12 border-[#E8EAED] shadow-sm bg-white space-y-8">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#EBF3FF] text-[#1D4ED8] flex items-center justify-center">
              <Award size={36} />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <Typography variant="h2" color="navy" align="center">
                Verify Your Official Credential
              </Typography>
              <Typography variant="body" color="muted" align="center">
                Every certificate issued by Kaizen Q Events includes an alphanumeric Certificate ID and an encoded QR code. Enter the ID above to inspect verified credentials.
              </Typography>
            </div>

            {/* How verification works grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left pt-4 border-t border-[#F1F5F9]">
              <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#E8EAED] space-y-2">
                <div className="w-8 h-8 rounded-lg bg-[#EBF3FF] text-[#1D4ED8] flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <Typography variant="h4" color="navy">
                  Unique ID
                </Typography>
                <Typography variant="body-sm" color="muted">
                  Each student receives a cryptographically unique identifier printed on their certificate.
                </Typography>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#E8EAED] space-y-2">
                <div className="w-8 h-8 rounded-lg bg-[#ECFEFF] text-[#0891B2] flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <Typography variant="h4" color="navy">
                  Live Registry
                </Typography>
                <Typography variant="body-sm" color="muted">
                  Verified instantly against our centralized registry maintained by Kaizen Q Events.
                </Typography>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#E8EAED] space-y-2">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <Typography variant="h4" color="navy">
                  Authentic PDF
                </Typography>
                <Typography variant="body-sm" color="muted">
                  Inspect the original archived PDF document to verify tampering resistance.
                </Typography>
              </div>
            </div>
          </Card>
        )}

        {/* 4. Invalid / Not Found State */}
        {!loading && !networkError && certIdParam && !certificate && (
          <Card className="text-center p-8 sm:p-12 border-[#FFCDD2] shadow-sm bg-white space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#FFEBEE] text-[#EA4335] flex items-center justify-center">
              <XCircle size={36} />
            </div>
            
            <div className="space-y-2">
              <Badge variant="red" size="md" label="CERTIFICATE NOT FOUND" icon={<XCircle size={16} />} />
              <Typography variant="h2" color="navy" align="center" className="pt-2">
                Certificate Could Not Be Verified
              </Typography>
              <Typography variant="body" color="muted" align="center" className="max-w-lg mx-auto">
                No official credential matching this Certificate ID was found in our registry. Please check for typographical errors or scan the QR code again.
              </Typography>
            </div>

            <div className="bg-[#F8F9FA] border border-[#E8EAED] p-4 rounded-xl max-w-sm mx-auto text-center space-y-1">
              <Typography variant="caption" color="subtle">
                Queried Identifier
              </Typography>
              <Typography variant="mono" color="danger" className="text-lg">
                {certIdParam}
              </Typography>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Button 
                variant="outline" 
                size="md" 
                onClick={() => {
                  setManualCertId('');
                  navigate('/verify');
                }}
              >
                Clear Search
              </Button>
              <Link to="/about">
                <Button variant="secondary" size="md">
                  Contact Support
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {/* 5. Valid Certificate State */}
        {!loading && !networkError && certificate && (
          <div className="space-y-6">
            
            {/* Status Confirmation Banner */}
            <div className="bg-[#E8F5E9] border border-[#C8E6C9] p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="w-12 h-12 rounded-full bg-[#34A853] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <CheckCircle2 size={26} />
                </div>
                <div>
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <Badge variant="green" size="sm" label="VERIFIED CERTIFICATE" icon={<CheckCircle2 size={14} />} />
                  </div>
                  <Typography variant="h3" color="success" className="mt-1">
                    Official Certificate Verified
                  </Typography>
                  <Typography variant="body-sm" color="muted">
                    This certificate is authentic, untampered, and officially issued by Kaizen Q Events.
                  </Typography>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  leftIcon={<Copy size={15} />}
                  onClick={handleCopyLink}
                >
                  {copiedLink ? 'Link Copied' : 'Copy Verification Link'}
                </Button>
              </div>
            </div>

            {/* Official Credential Details Card */}
            <Card className="border-[#E8EAED] shadow-md overflow-hidden bg-white" padding={false}>
              
              {/* Card Header with Navy & Gold Styling */}
              <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <Badge variant="gold" size="sm" label="Official Credential" />
                  <Typography variant="h3" color="white" className="mt-2">
                    Certificate of Completion
                  </Typography>
                  <Typography variant="body-sm" color="subtle">
                    Kaizen Q Events Professional Development & Bootcamps
                  </Typography>
                </div>
                
                <div className="flex items-center gap-3">
                  <img 
                    src="https://res.cloudinary.com/dwv8kc9vb/image/upload/v1788465282/KAIZEN_Q_EVENTS_kxjtz4.png" 
                    alt="Seal" 
                    className="h-12 w-auto object-contain brightness-0 invert opacity-90"
                  />
                </div>
              </div>

              {/* Certificate Information Grid */}
              <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#F1F5F9]">
                
                {/* Column 1: Recipient & Course */}
                <div className="space-y-6">
                  <div>
                    <Typography variant="caption" color="subtle" className="mb-1 block">
                      Recipient / Student Name
                    </Typography>
                    <div className="flex items-center gap-2">
                      <Typography variant="h2" color="navy">
                        {certificate.fullName}
                      </Typography>
                      <BadgeCheck className="text-[#1D4ED8] shrink-0" size={24} />
                    </div>
                  </div>

                  <div>
                    <Typography variant="caption" color="subtle" className="mb-1 block">
                      Bootcamp / Program Completed
                    </Typography>
                    <div className="flex items-start gap-2.5">
                      <GraduationCap className="text-[#0891B2] shrink-0 mt-0.5" size={20} />
                      <Typography variant="h4" color="default">
                        {certificate.course}
                      </Typography>
                    </div>
                  </div>
                </div>

                {/* Column 2: Certificate ID, Date & Issuer */}
                <div className="space-y-6 pt-6 md:pt-0 md:pl-8">
                  <div>
                    <Typography variant="caption" color="subtle" className="mb-1 block">
                      Certificate ID
                    </Typography>
                    <div className="flex flex-wrap items-center gap-3">
                      <Typography variant="mono" color="royal" className="text-base sm:text-lg">
                        {certificate.certificateId}
                      </Typography>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Copy size={14} />}
                        onClick={() => handleCopyId(certificate.certificateId)}
                        className="text-xs h-7 px-2"
                      >
                        {copiedId ? 'Copied' : 'Copy ID'}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Typography variant="caption" color="subtle" className="mb-1 block">
                      Completion Date
                    </Typography>
                    <div className="flex items-center gap-2.5">
                      <Calendar className="text-[#D97706] shrink-0" size={18} />
                      <Typography variant="body" color="default" weight="medium">
                        {certificate.completionDate || 'Verified Record'}
                      </Typography>
                    </div>
                  </div>

                  <div>
                    <Typography variant="caption" color="subtle" className="mb-1 block">
                      Issuing Organization
                    </Typography>
                    <div className="flex items-center gap-2.5">
                      <Building2 className="text-[#1D4ED8] shrink-0" size={18} />
                      <Typography variant="body" color="default" weight="medium">
                        {certificate.organization || 'Kaizen Q Events'}
                      </Typography>
                    </div>
                  </div>
                </div>

              </div>

              {/* Card Footer Authenticity Guarantee */}
              <div className="bg-[#F8F9FA] border-t border-[#E8EAED] px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F6368]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#34A853]" />
                  <span>Authenticated via Google Sheets Registry Ledger</span>
                </div>
                <div className="flex items-center gap-2">
                  <Typography variant="mono" color="subtle" className="text-xs">
                    STATUS: ACTIVE & VERIFIED
                  </Typography>
                </div>
              </div>
            </Card>

            {/* Certificate PDF Document Preview */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <Typography variant="h3" color="navy">
                  Certificate Document
                </Typography>
                {pdfInfo?.downloadUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Download size={16} />}
                    onClick={() => window.open(pdfInfo.downloadUrl, '_blank', 'noopener,noreferrer')}
                  >
                    Direct Download
                  </Button>
                )}
              </div>

              <Card className="border-[#E8EAED] shadow-sm overflow-hidden bg-[#F1F5F9] p-0 min-h-[380px] flex items-center justify-center">
                {pdfInfo?.previewUrl ? (
                  <iframe 
                    src={pdfInfo.previewUrl} 
                    title={`Certificate Preview for ${certificate.fullName}`}
                    className="w-full aspect-[1.414/1] bg-white border-0"
                    loading="lazy"
                  />
                ) : (
                  <div className="p-8 text-center space-y-3 max-w-sm">
                    <ExternalLink size={36} className="mx-auto text-[#9AA0A6]" />
                    <Typography variant="h4" color="navy">
                      PDF Document Archive
                    </Typography>
                    <Typography variant="body-sm" color="muted">
                      The certificate credentials have been verified. The embedded document preview will appear once processing completes.
                    </Typography>
                  </div>
                )}
              </Card>
            </section>

            {/* Action Buttons Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {pdfInfo?.downloadUrl ? (
                <Button 
                  variant="royal" 
                  size="lg" 
                  leftIcon={<Download size={18} />} 
                  fullWidth
                  onClick={() => window.open(pdfInfo.downloadUrl, '_blank', 'noopener,noreferrer')}
                >
                  Download Certificate PDF
                </Button>
              ) : (
                <Button 
                  variant="royal" 
                  size="lg" 
                  disabled
                  leftIcon={<Download size={18} />} 
                  fullWidth
                >
                  Download PDF Unavailable
                </Button>
              )}

              {pdfInfo?.viewUrl ? (
                <Button 
                  variant="outline" 
                  size="lg" 
                  leftIcon={<ExternalLink size={18} />} 
                  fullWidth
                  onClick={() => window.open(pdfInfo.viewUrl, '_blank', 'noopener,noreferrer')}
                >
                  View Full Screen
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  size="lg" 
                  leftIcon={<Share2 size={18} />} 
                  fullWidth
                  onClick={handleShare}
                >
                  Share Credential
                </Button>
              )}

              <Button 
                variant="secondary" 
                size="lg" 
                leftIcon={<Share2 size={18} />} 
                fullWidth
                onClick={handleShare}
              >
                Share Certificate
              </Button>
            </div>

            {/* Social Sharing & Career Showcase Card */}
            <Card className="border-[#E8EAED] shadow-sm p-6 bg-white space-y-4">
              <div className="text-center space-y-1">
                <Typography variant="h4" color="navy" align="center">
                  Share Your Achievement
                </Typography>
                <Typography variant="body-sm" color="muted" align="center">
                  Add this verified credential to your professional profile or share with your network.
                </Typography>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button 
                  variant="royal" 
                  size="md" 
                  leftIcon={<ExternalLink size={16} />}
                  onClick={handleLinkedInShare}
                >
                  Share on LinkedIn
                </Button>
                <Button 
                  variant="outline" 
                  size="md" 
                  leftIcon={<Copy size={16} />}
                  onClick={handleCopyLink}
                >
                  {copiedLink ? 'Link Copied!' : 'Copy Verification Link'}
                </Button>
              </div>
            </Card>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E8EAED] py-6 mt-12 text-center">
        <Typography variant="body-sm" color="muted" align="center">
          &copy; {new Date().getFullYear()} Kaizen Q Events. All rights reserved. Official Credential Verification System.
        </Typography>
      </footer>
    </div>
  );
};

export default CertificateVerificationPage;
