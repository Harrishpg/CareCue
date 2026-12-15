import { FaceLandmarker, FilesetResolver, NormalizedLandmark } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const FACE_LANDMARKER_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// MediaPipe FaceMesh indices for brows, eyes, and mouth
const BROW_INDICES = [70, 63, 105, 66, 107, 300, 293, 334, 296, 336];
const EYE_INDICES = [33, 160, 158, 133, 153, 144, 362, 385, 387, 263, 373, 380];
const MOUTH_INDICES = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 146, 91, 181, 84, 17, 314, 405, 321, 375];

export interface FaceAnalysisResult {
  detected: boolean;
  score: number;
  browScore: number;
  eyeSqueezeScore: number;
  mouthTensionScore: number;
  corsBlocked?: boolean;
}

class CareCueFaceLandmarkerService {
  private landmarker: FaceLandmarker | null = null;
  private loadingPromise: Promise<boolean> | null = null;
  private loadError: string | null = null;
  private hiddenCanvas: HTMLCanvasElement | null = null;

  public isReady(): boolean {
    return this.landmarker !== null;
  }

  public getLoadError(): string | null {
    return this.loadError;
  }

  public async init(): Promise<{ ready: boolean; error: string | null }> {
    if (this.landmarker) return { ready: true, error: null };
    if (this.loadingPromise) {
      const ok = await this.loadingPromise;
      return { ready: ok, error: this.loadError };
    }

    this.loadingPromise = (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
        try {
          this.landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL, delegate: 'GPU' },
            runningMode: 'IMAGE',
            outputFaceBlendshapes: true,
            numFaces: 1,
          });
        } catch {
          this.landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL, delegate: 'CPU' },
            runningMode: 'IMAGE',
            outputFaceBlendshapes: true,
            numFaces: 1,
          });
        }
        this.loadError = null;
        return true;
      } catch (err) {
        this.loadError =
          err instanceof Error
            ? `Face overlay unavailable (${err.message})`
            : 'Face overlay unavailable';
        return false;
      } finally {
        this.loadingPromise = null;
      }
    })();

    const ok = await this.loadingPromise;
    return { ready: ok, error: this.loadError };
  }

  /**
   * Draws the current image/video frame to a hidden canvas, runs MediaPipe Face Landmarker,
   * and overlays a teal bounding box + dots on brows, eyes, and mouth.
   */
  public analyzeElement(
    source: HTMLImageElement | HTMLVideoElement,
    overlayCanvas: HTMLCanvasElement | null
  ): FaceAnalysisResult | null {
    if (!this.landmarker) return null;

    const width =
      source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
    const height =
      source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

    if (!width || !height) return null;

    if (!this.hiddenCanvas) {
      this.hiddenCanvas = document.createElement('canvas');
    }
    this.hiddenCanvas.width = width;
    this.hiddenCanvas.height = height;
    const hiddenCtx = this.hiddenCanvas.getContext('2d', { willReadFrequently: true });
    if (!hiddenCtx) return null;

    try {
      hiddenCtx.drawImage(source, 0, 0, width, height);
      hiddenCtx.getImageData(0, 0, 1, 1);
    } catch {
      return {
        detected: false,
        score: 0,
        browScore: 0,
        eyeSqueezeScore: 0,
        mouthTensionScore: 0,
        corsBlocked: true,
      };
    }

    const result = this.landmarker.detect(this.hiddenCanvas);
    const landmarks = result.faceLandmarks?.[0];

    if (overlayCanvas && (overlayCanvas.width !== width || overlayCanvas.height !== height)) {
      overlayCanvas.width = width;
      overlayCanvas.height = height;
    }
    const overlayCtx = overlayCanvas?.getContext('2d') ?? null;
    if (overlayCtx && overlayCanvas) {
      overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    }

    if (!landmarks) {
      return {
        detected: false,
        score: 0,
        browScore: 0,
        eyeSqueezeScore: 0,
        mouthTensionScore: 0,
      };
    }

    // Draw teal bounding box + dots on brows, eyes, and mouth
    if (overlayCtx) {
      let minX = 1;
      let minY = 1;
      let maxX = 0;
      let maxY = 0;
      for (const pt of landmarks) {
        if (pt.x < minX) minX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y > maxY) maxY = pt.y;
      }

      const padX = 0.025 * width;
      const padY = 0.03 * height;
      const bx = Math.max(2, minX * width - padX);
      const by = Math.max(2, minY * height - padY);
      const bw = Math.min(width - bx - 2, (maxX - minX) * width + padX * 2);
      const bh = Math.min(height - by - 2, (maxY - minY) * height + padY * 2);

      overlayCtx.strokeStyle = '#13A89E';
      overlayCtx.lineWidth = 2.5;
      overlayCtx.strokeRect(bx, by, bw, bh);

      const drawGroup = (indices: number[], color: string, r: number) => {
        overlayCtx.fillStyle = color;
        for (const idx of indices) {
          const pt = landmarks[idx];
          if (!pt) continue;
          overlayCtx.beginPath();
          overlayCtx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
          overlayCtx.fill();
        }
      };

      drawGroup(BROW_INDICES, '#2DD4BF', 2.6);
      drawGroup(EYE_INDICES, '#13A89E', 2.3);
      drawGroup(MOUTH_INDICES, '#5EEAD4', 2.2);
    }

    const blend = result.faceBlendshapes?.[0]?.categories;
    if (blend && blend.length > 0) {
      const getBs = (name: string) => blend.find((c) => c.categoryName === name)?.score ?? 0;
      const brow = ((getBs('browDownLeft') + getBs('browDownRight')) / 2) * 100;
      const eyeSqueeze = ((getBs('eyeSquintLeft') + getBs('eyeSquintRight')) / 2) * 100;
      const mouthTension =
        ((getBs('mouthStretchLeft') +
          getBs('mouthStretchRight') +
          getBs('mouthPressLeft') +
          getBs('mouthPressRight')) /
          4) *
        100;

      const combined = Math.min(
        100,
        Math.round(brow * 0.42 + eyeSqueeze * 0.33 + mouthTension * 0.25)
      );

      return {
        detected: true,
        score: combined,
        browScore: Math.round(brow),
        eyeSqueezeScore: Math.round(eyeSqueeze),
        mouthTensionScore: Math.round(mouthTension),
      };
    }

    return this.computeGeometricTension(landmarks);
  }

  private computeGeometricTension(lm: NormalizedLandmark[]): FaceAnalysisResult {
    const faceHeight = Math.max(0.05, Math.hypot(lm[10].x - lm[152].x, lm[10].y - lm[152].y));
    const leftBrowDist = Math.abs(lm[159].y - lm[105].y) / faceHeight;
    const rightBrowDist = Math.abs(lm[386].y - lm[334].y) / faceHeight;
    const avgBrow = (leftBrowDist + rightBrowDist) / 2;
    const browScore = Math.max(0, Math.min(100, Math.round((0.14 - avgBrow) * 900)));

    const leftEyeOpen = Math.abs(lm[145].y - lm[159].y) / faceHeight;
    const rightEyeOpen = Math.abs(lm[374].y - lm[386].y) / faceHeight;
    const avgEye = (leftEyeOpen + rightEyeOpen) / 2;
    const eyeSqueezeScore = Math.max(0, Math.min(100, Math.round((0.055 - avgEye) * 1800)));

    const mouthWidth = Math.hypot(lm[61].x - lm[291].x, lm[61].y - lm[291].y) / faceHeight;
    const mouthOpen = Math.abs(lm[14].y - lm[13].y) / faceHeight;
    const mouthTensionScore = Math.max(
      0,
      Math.min(100, Math.round((mouthWidth - 0.32) * 320 + mouthOpen * 160))
    );

    const score = Math.min(
      100,
      Math.round(browScore * 0.4 + eyeSqueezeScore * 0.35 + mouthTensionScore * 0.25)
    );

    return {
      detected: true,
      score,
      browScore,
      eyeSqueezeScore,
      mouthTensionScore,
    };
  }

  public dispose(): void {
    this.landmarker?.close();
    this.landmarker = null;
  }
}

export const faceLandmarkerService = new CareCueFaceLandmarkerService();
