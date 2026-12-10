import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  QrCode,
  ScanLine,
  Sprout,
  Upload,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { HealthLabel } from '../components/HealthLabel';
import { ResilientImage } from '../components/ResilientImage';
import { processImageFiles, type ProcessedImage } from '../utils/imageUpload';
import type { PlantScanResult } from '../types/greentrack';

export function ScannerPage() {
  const {
    sites,
    trees,
    registerScannedTree,
    attachScanToTree,
    addTreePhotos,
    openTreeProfile,
    t,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'vision' | 'qr'>('vision');

  // Optical AI Vision Scanner state
  const [photoQueue, setPhotoQueue] = useState<ProcessedImage[]>([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fieldNotes, setFieldNotes] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<PlantScanResult | null>(null);
  const [selectedSiteId, setSelectedSiteId] = useState(sites[0]?.id ?? '');
  const [attachTargetTreeId, setAttachTargetTreeId] = useState(trees[0]?.id ?? '');

  // Camera capture state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // QR / Tag ID Scanner state
  const [qrInput, setQrInput] = useState('');
  const [qrMatchedId, setQrMatchedId] = useState<string | null>(trees[0]?.id ?? null);
  const [qrCameraActive, setQrCameraActive] = useState(false);
  const qrVideoRef = useRef<HTMLVideoElement | null>(null);
  const qrStreamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const stopQrCamera = () => {
    if (qrStreamRef.current) {
      qrStreamRef.current.getTracks().forEach((tr) => tr.stop());
      qrStreamRef.current = null;
    }
    setQrCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      stopQrCamera();
    };
  }, []);

  const applyProcessedPhotos = (items: ProcessedImage[]) => {
    if (!items.length) return;
    setScanError(null);
    setScanResult(null);
    const nextQueue = [...photoQueue, ...items];
    const targetIdx = photoQueue.length;
    setPhotoQueue(nextQueue);
    setActivePhotoIndex(targetIdx);
    setPreviewUrl(nextQueue[targetIdx].dataUrl);
    setImageBase64(nextQueue[targetIdx].base64);
    setMimeType(nextQueue[targetIdx].mimeType);
    showToast(`Added ${items.length} ${items.length === 1 ? 'photo' : 'photos'} to scanner`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    try {
      const processed = await processImageFiles(files);
      applyProcessedPhotos(processed);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Could not read selected photo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!e.dataTransfer.files?.length) return;
    try {
      const processed = await processImageFiles(e.dataTransfer.files);
      applyProcessedPhotos(processed);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Could not read dropped photos.');
    }
  };

  const selectPhotoFromQueue = (idx: number) => {
    const item = photoQueue[idx];
    if (!item) return;
    setActivePhotoIndex(idx);
    setPreviewUrl(item.dataUrl);
    setImageBase64(item.base64);
    setMimeType(item.mimeType);
    setScanResult(null);
  };

  const handleLoadSamplePhoto = async () => {
    setScanError(null);
    setScanResult(null);
    try {
      const sampleUrl = '/src/assets/images/tree_sapling_timeline_1796910430231.jpg';
      const resp = await fetch(sampleUrl);
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPreviewUrl(dataUrl);
        setMimeType(blob.type || 'image/jpeg');
        setImageBase64(dataUrl.split(',')[1] ?? '');
      };
      reader.readAsDataURL(blob);
    } catch {
      setScanError('Could not load sample sapling image.');
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera access is unavailable in this browser. Please upload a photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError('Camera permission denied or no camera device detected. You can upload a photo instead.');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewUrl(dataUrl);
    setMimeType('image/jpeg');
    setImageBase64(dataUrl.split(',')[1] ?? '');
    setScanResult(null);
    stopCamera();
  };

  const runOpticalScan = async () => {
    if (!imageBase64) {
      setScanError('Select, capture, or load a sample plant/tree photo first.');
      return;
    }
    setScanning(true);
    setScanError(null);

    try {
      const res = await fetch('/api/scan-tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          notes: fieldNotes.trim() || undefined,
        }),
      });
      const rawBody = await res.text();
      let data: { scan?: PlantScanResult; error?: string } = {};
      try {
        data = JSON.parse(rawBody) as { scan?: PlantScanResult; error?: string };
      } catch {
        throw new Error(
          res.ok ? 'Invalid response format from scan server.' : `Server error (${res.status}): please try a smaller photo.`
        );
      }
      if (!res.ok || !data.scan) {
        throw new Error(data.error || 'Failed to scan plant or tree image.');
      }
      setScanResult(data.scan);
      showToast(`Identified ${data.scan.commonName} (${data.scan.healthScore}/100)`);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Unable to scan image.');
    } finally {
      setScanning(false);
    }
  };

  const handleQrLookup = (query: string) => {
    const q = query.trim().toLowerCase();
    setQrInput(query);
    if (!q) {
      setQrMatchedId(null);
      return;
    }
    // Support full URLs like https://greentrack360.app/tree/GT-2026-WG-0147 or bare IDs / tag codes
    const cleaned = q.split('/').pop() ?? q;
    const found = trees.find(
      (tr) =>
        tr.id.toLowerCase() === cleaned ||
        tr.tagCode.toLowerCase() === cleaned ||
        tr.id.toLowerCase().includes(cleaned)
    );
    setQrMatchedId(found?.id ?? null);
  };

  const startQrCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera unavailable. Enter a Tree ID or Tag Code below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      qrStreamRef.current = stream;
      setQrCameraActive(true);
      window.setTimeout(() => {
        if (qrVideoRef.current) {
          qrVideoRef.current.srcObject = stream;
          qrVideoRef.current.play().catch(() => {});
        }
      }, 60);

      // Use native BarcodeDetector if available in Chromium browsers
      const Detector = (window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => {
          detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
        };
      }).BarcodeDetector;

      if (Detector) {
        const detector = new Detector({ formats: ['qr_code'] });
        const interval = window.setInterval(async () => {
          if (!qrVideoRef.current || !qrStreamRef.current) {
            window.clearInterval(interval);
            return;
          }
          try {
            const codes = await detector.detect(qrVideoRef.current);
            if (codes[0]?.rawValue) {
              handleQrLookup(codes[0].rawValue);
              showToast('QR tag detected');
              window.clearInterval(interval);
              stopQrCamera();
            }
          } catch {
            // Ignore frame errors
          }
        }, 500);
      }
    } catch {
      setCameraError('Camera permission denied or unavailable. Use the Tree ID lookup below.');
    }
  };

  const qrMatchedTree = qrMatchedId ? trees.find((tr) => tr.id === qrMatchedId) : null;

  return (
    <WorkspaceShell title={t('scannerTitle')} breadcrumb="GreenTrack 360 / Individual Plant & Tree Scanner">
      {/* Scanner Mode Switch */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2EB] dark:bg-[#18251C]">
        <button
          type="button"
          onClick={() => {
            stopQrCamera();
            setMode('vision');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === 'vision'
              ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
              : 'text-[#546557] dark:text-[#9CB0A1]'
          }`}
        >
          <ScanLine className="w-3.5 h-3.5" />
          <span>Plant & Tree AI Vision Scanner</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setMode('qr');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === 'qr'
              ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
              : 'text-[#546557] dark:text-[#9CB0A1]'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Digital Twin QR / Tag Scanner</span>
        </button>
      </div>

      {mode === 'vision' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Capture / Upload Controls */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                Capture or Upload Plant Photo
              </h2>
              <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                Identify individual tree or plant species, estimate vigor score (0–100), and create or update a Digital Twin.
              </p>
            </div>

            {/* Viewport with Drag & Drop */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative aspect-[4/3] rounded-xl border border-dashed overflow-hidden flex flex-col items-center justify-center p-4 text-center transition-colors ${
                isDragging
                  ? 'border-[#1B5E20] bg-[#1B5E20]/10 dark:border-[#84CC16] dark:bg-[#84CC16]/15'
                  : 'border-[#CBD6C5] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C]'
              }`}
            >
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 inset-x-3 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="px-4 py-2 rounded-xl bg-[#84CC16] text-[#0B120D] text-xs font-bold shadow cursor-pointer"
                    >
                      Capture Frame
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      aria-label="Cancel camera"
                      className="p-2 rounded-xl bg-black/70 text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Selected individual plant or tree for scanning"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setImageBase64(null);
                      setScanResult(null);
                    }}
                    aria-label="Clear selected photo"
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/65 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="space-y-2 max-w-xs">
                  <Sprout className="w-8 h-8 mx-auto text-[#1B5E20] dark:text-[#A3E635] opacity-80" />
                  <p className="text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">
                    Drag and drop plant or tree photos here, or upload from your device.
                  </p>
                </div>
              )}
            </div>

            {/* Uploaded Multi-Photo Thumbnails */}
            {photoQueue.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {photoQueue.map((item, idx) => (
                  <button
                    key={`${item.fileName}-${idx}`}
                    type="button"
                    onClick={() => selectPhotoFromQueue(idx)}
                    className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer ${
                      idx === activePhotoIndex && previewUrl === item.dataUrl
                        ? 'border-[#1B5E20] dark:border-[#84CC16]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={item.dataUrl} alt={item.fileName} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {cameraError && (
              <p className="text-xs text-[#B45309] dark:text-[#FBBF24]">{cameraError}</p>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <label className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-xs font-semibold cursor-pointer min-h-[42px]">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={cameraActive ? stopCamera : startCamera}
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-xs font-semibold cursor-pointer min-h-[42px]"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{cameraActive ? 'Stop Camera' : 'Use Camera'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadSamplePhoto}
              className="w-full py-2 text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:underline cursor-pointer"
            >
              Load Sample Oak Sapling Photo
            </button>

            <div>
              <label htmlFor="scan-notes" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                Optional Context / Location Notes
              </label>
              <input
                id="scan-notes"
                type="text"
                placeholder="e.g. Dry slope sapling, leaves slightly curled"
                value={fieldNotes}
                onChange={(e) => setFieldNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-xs"
              />
            </div>

            <button
              type="button"
              onClick={runOpticalScan}
              disabled={scanning || !imageBase64}
              className="w-full py-3 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] disabled:opacity-50 text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-sm font-semibold cursor-pointer min-h-[44px]"
            >
              {scanning ? 'Analyzing Species & Foliage Vigor...' : 'Scan Individual Plant / Tree'}
            </button>

            {scanError && (
              <div
                role="alert"
                className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] dark:bg-[#450A0A]/40 p-3 flex items-start gap-2 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
            )}
          </div>

          {/* Right: Structured Botanical & Health Diagnostic Results */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-6">
            {scanResult ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E7DD] dark:border-[#243529]">
                  <div>
                    <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">
                      Identified {scanResult.plantType}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#141F16] dark:text-[#F2F6F3] mt-0.5">
                      {scanResult.commonName}
                    </h3>
                    <p className="text-sm italic text-[#5A6B5D] dark:text-[#9CB0A1]">
                      {scanResult.scientificName}
                    </p>
                  </div>
                  <HealthLabel status={scanResult.healthStatus} score={scanResult.healthScore} />
                </div>

                {!scanResult.isTreeOrPlant && (
                  <p className="text-xs text-[#B45309] dark:text-[#FBBF24]">
                    Note: The scanned image may not clearly depict a tree or plant. Try capturing closer foliage.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">Health Score</span>
                    <span className="mt-1 block font-mono text-2xl font-bold tabular-nums">
                      {scanResult.healthScore}/100
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">Est. Height</span>
                    <span className="mt-1 block font-mono text-2xl font-bold tabular-nums">
                      {scanResult.estimatedHeightCm} cm
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">Est. Annual CO₂</span>
                    <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                      {scanResult.estimatedAnnualCo2Kg} kg/yr
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h4 className="font-display text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">
                      Botanical Observations
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#4B5B4E] dark:text-[#B0C1B4] list-disc pl-4">
                      {scanResult.observations.map((obs, idx) => (
                        <li key={idx}>{obs}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-display text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">
                      Care Recommendations
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#4B5B4E] dark:text-[#B0C1B4] list-disc pl-4">
                      {scanResult.careRecommendations.map((rec, idx) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Save to Registry Actions */}
                <div className="pt-5 border-t border-[#E2E7DD] dark:border-[#243529] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-6">
                      <label htmlFor="scan-site" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                        Assign Corridor for New Digital Twin
                      </label>
                      <select
                        id="scan-site"
                        value={selectedSiteId}
                        onChange={(e) => setSelectedSiteId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-xs"
                      >
                        {sites.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-6">
                      <button
                        type="button"
                        onClick={() => {
                          if (!previewUrl) return;
                          const created = registerScannedTree({
                            scan: scanResult,
                            siteId: selectedSiteId,
                            imageDataUrl: previewUrl,
                          });
                          openTreeProfile(created.id);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[42px]"
                      >
                        Register as New Tree Digital Twin
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-6">
                      <label htmlFor="attach-tree" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                        Or Update Existing Tree Twin
                      </label>
                      <select
                        id="attach-tree"
                        value={attachTargetTreeId}
                        onChange={(e) => setAttachTargetTreeId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-xs"
                      >
                        {trees.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {tr.id} — {tr.speciesName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-6">
                      <button
                        type="button"
                        onClick={() => {
                          if (!previewUrl || !attachTargetTreeId) return;
                          attachScanToTree({
                            treeId: attachTargetTreeId,
                            scan: scanResult,
                            imageDataUrl: previewUrl,
                          });
                          openTreeProfile(attachTargetTreeId);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl border border-[#1B5E20] dark:border-[#84CC16] text-[#1B5E20] dark:text-[#A3E635] text-xs font-semibold cursor-pointer min-h-[42px]"
                      >
                        Log Audit Scan to Selected Tree
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center p-6 space-y-3">
                <ScanLine className="w-10 h-10 text-[#1B5E20] dark:text-[#A3E635] opacity-75" />
                <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                  Ready to Scan Individual Plant or Tree
                </h3>
                <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] max-w-md">
                  Upload a photo, capture via camera, or load the sample oak sapling on the left. The scanner returns species identification, health score, carbon potential, and creates a verified Digital Twin.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* QR / Tag ID Scanner Mode */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                Scan Field QR Tag or Enter Tree ID
              </h2>
              <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                Point your camera at an aluminum forestry QR tag or enter a Digital Twin code to view telemetry.
              </p>
            </div>

            {qrCameraActive && (
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-black">
                <video ref={qrVideoRef} playsInline muted className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={stopQrCamera}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-semibold cursor-pointer"
                >
                  Stop QR Camera
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={qrCameraActive ? stopQrCamera : startQrCamera}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-xs font-semibold cursor-pointer min-h-[42px]"
            >
              <Camera className="w-4 h-4" />
              <span>{qrCameraActive ? 'Close Camera' : 'Open Camera to Scan QR Tag'}</span>
            </button>

            <div>
              <label htmlFor="qr-lookup" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                Tree ID or Tag Code
              </label>
              <input
                id="qr-lookup"
                type="text"
                placeholder="e.g. GT-2026-WG-0147 or WG-0192"
                value={qrInput}
                onChange={(e) => handleQrLookup(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm font-mono"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Quick Test Tags:</p>
              <div className="flex flex-wrap gap-2">
                {trees.slice(0, 4).map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleQrLookup(tr.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E7DD] dark:border-[#243529] text-xs font-mono hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer"
                  >
                    {tr.tagCode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6">
            {qrMatchedTree ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center pb-5 border-b border-[#E2E7DD] dark:border-[#243529]">
                  <div className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E7DD] dark:border-[#243529]">
                    <ResilientImage
                      src={
                        qrMatchedTree.photoTimeline[0]?.imageUrl ??
                        '/src/assets/images/tree_sapling_timeline_1796910430231.jpg'
                      }
                      alt={`${qrMatchedTree.speciesName} field photo`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#1B5E20] dark:text-[#A3E635]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{qrMatchedTree.id}</span>
                      </span>
                      <HealthLabel status={qrMatchedTree.healthStatus} score={qrMatchedTree.healthScore} />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#141F16] dark:text-[#F2F6F3]">
                      {qrMatchedTree.speciesName}
                    </h3>
                    <p className="text-xs italic text-[#5A6B5D] dark:text-[#9CB0A1]">
                      {qrMatchedTree.scientificName}
                    </p>
                    <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                      {qrMatchedTree.siteName} · Planted {qrMatchedTree.plantedDate}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Soil Moisture</span>
                    <span className="mt-1 block font-mono text-lg font-bold tabular-nums">
                      {qrMatchedTree.iot.soilMoisturePct}%
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Height</span>
                    <span className="mt-1 block font-mono text-lg font-bold tabular-nums">
                      {qrMatchedTree.heightCm} cm
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">CO₂ Absorbed</span>
                    <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                      {qrMatchedTree.co2AbsorbedKg} kg
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openTreeProfile(qrMatchedTree.id)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer"
                  >
                    <span>Open Full Digital Twin & Sensor Timeline</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <label className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload Tree / Plant Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={async (e) => {
                        const files = e.target.files;
                        if (!files?.length) return;
                        try {
                          const processed = await processImageFiles(files);
                          addTreePhotos({
                            treeId: qrMatchedTree.id,
                            photos: processed.map((p) => p.dataUrl),
                          });
                        } catch (err: unknown) {
                          showToast(err instanceof Error ? err.message : 'Could not upload tree photo.');
                        } finally {
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 space-y-2">
                <QrCode className="w-9 h-9 text-[#5A6B5D] opacity-60" />
                <p className="text-sm font-medium text-[#141F16] dark:text-[#F2F6F3]">
                  No matching Tree Digital Twin selected
                </p>
                <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                  Scan a QR code or pick one of the sample tags on the left.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
