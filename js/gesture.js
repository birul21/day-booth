const TASKS_VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';
const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function dist(a, b, aspect = 1) {
  const dx = (a.x - b.x) * aspect;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Deteksi gestur Peace Sign (V-Sign / 2 jari) yang tahan miring & rasio layar.
 * Landmark MediaPipe:
 * 0 = wrist
 * 5..8 = index (MCP, PIP, DIP, TIP)
 * 9..12 = middle
 * 13..16 = ring
 * 17..20 = pinky
 */
function isPeaceSign(landmarks, aspect) {
  if (!landmarks || landmarks.length < 21) return false;
  const w = landmarks[0];

  const isExtended = (mcpIdx, pipIdx, tipIdx) => {
    const dTip = dist(w, landmarks[tipIdx], aspect);
    const dPip = dist(w, landmarks[pipIdx], aspect);
    const dMcp = dist(w, landmarks[mcpIdx], aspect);
    return dTip > dPip * 1.12 && dTip > dMcp * 1.25;
  };

  const isFolded = (pipIdx, tipIdx) => {
    const dTip = dist(w, landmarks[tipIdx], aspect);
    const dPip = dist(w, landmarks[pipIdx], aspect);
    return dTip < dPip * 1.06;
  };

  const indexUp = isExtended(5, 6, 8);
  const middleUp = isExtended(9, 10, 12);
  const ringCurled = isFolded(14, 16);
  const pinkyCurled = isFolded(18, 20);

  if (!indexUp || !middleUp || !ringCurled || !pinkyCurled) {
    return false;
  }

  // Pastikan jari telunjuk & tengah terbuka membentuk huruf "V", bukan rapat
  const tipGap = dist(landmarks[8], landmarks[12], aspect);
  const knuckleGap = dist(landmarks[5], landmarks[9], aspect);
  if (knuckleGap <= 0.001) return false;

  return tipGap > knuckleGap * 1.08;
}

export class PeaceGestureController {
  constructor({
    videoEl,
    isPausedFn = () => false,
    onStateChange = () => {},
    onProgress = () => {},
    onTrigger = () => {},
    holdMs = 850,
    cooldownMs = 2600,
    intervalMs = 100,
    missGraceMs = 220
  }) {
    this.videoEl = videoEl;
    this.isPausedFn = isPausedFn;
    this.onStateChange = onStateChange;
    this.onProgress = onProgress;
    this.onTrigger = onTrigger;

    this.holdMs = holdMs;
    this.cooldownMs = cooldownMs;
    this.intervalMs = intervalMs;
    this.missGraceMs = missGraceMs;

    this.handLandmarker = null;
    this.loadPromise = null;
    this.active = false;
    this.rafId = null;

    this.lastRunAt = 0;
    this.lastVideoTime = -1;
    this.lastTimestamp = 0;

    this.holdStartAt = null;
    this.lastSeenAt = 0;
    this.cooldownUntil = 0;
  }

  async ensureModel() {
    if (this.handLandmarker) return this.handLandmarker;
    if (this.loadPromise) return this.loadPromise;

    this.onStateChange('loading');

    this.loadPromise = (async () => {
      const visionMod = await import(TASKS_VISION_CDN);
      const { FilesetResolver, HandLandmarker } = visionMod;
      const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

      try {
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5
        });
      } catch {
        // Fallback otomatis ke CPU untuk perangkat / WebView lama
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5
        });
      }

      return this.handLandmarker;
    })();

    try {
      return await this.loadPromise;
    } catch (err) {
      this.loadPromise = null;
      throw err;
    }
  }

  async start() {
    this.stopLoop();
    try {
      await this.ensureModel();
    } catch (err) {
      this.active = false;
      this.onStateChange('error', err);
      throw err;
    }

    this.active = true;
    this.holdStartAt = null;
    this.lastSeenAt = 0;
    this.lastVideoTime = -1;
    this.onStateChange('ready');
    this.onProgress(0, false);

    const tick = (now) => {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(tick);

      if (this.isPausedFn() || now < this.cooldownUntil) {
        if (this.holdStartAt !== null) {
          this.holdStartAt = null;
          this.onProgress(0, false);
        }
        return;
      }

      if (now - this.lastRunAt < this.intervalMs) return;

      const v = this.videoEl;
      if (!v || v.readyState < 2 || !v.videoWidth || !v.videoHeight) return;
      if (v.currentTime === this.lastVideoTime) return;

      this.lastRunAt = now;
      this.lastVideoTime = v.currentTime;

      // MediaPipe mewajibkan timestamp integer yang selalu naik
      const ts = Math.max(Math.floor(performance.now()), this.lastTimestamp + 1);
      this.lastTimestamp = ts;

      let detected = false;
      try {
        const result = this.handLandmarker.detectForVideo(v, ts);
        if (result && result.landmarks && result.landmarks.length > 0) {
          const aspect = v.videoWidth / v.videoHeight;
          detected = isPeaceSign(result.landmarks[0], aspect);
        }
      } catch {
        detected = false;
      }

      if (detected) {
        if (this.holdStartAt === null) this.holdStartAt = now;
        this.lastSeenAt = now;
        const progress = Math.min(1, (now - this.holdStartAt) / this.holdMs);
        this.onProgress(progress, true);

        if (progress >= 1) {
          this.holdStartAt = null;
          this.cooldownUntil = now + this.cooldownMs;
          this.onProgress(0, false);
          this.onTrigger();
        }
      } else if (this.holdStartAt !== null && now - this.lastSeenAt > this.missGraceMs) {
        this.holdStartAt = null;
        this.onProgress(0, false);
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.holdStartAt = null;
    this.onProgress(0, false);
  }

  stop() {
    this.stopLoop();
    this.onStateChange('idle');
  }
}
