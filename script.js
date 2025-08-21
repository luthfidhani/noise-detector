class NoiseDetector {
  constructor() {
    this.isMonitoring = false;
    this.isInitializing = false;
    this.currentRMS = 0;
    this.audioContext = null;
    this.analyser = null;
    this.microphone = null;
    this.dataArray = null;
    this.animationId = null;
    this.beepAudio = null;
    this.availableMicrophones = [];
    this.selectedMicrophoneId = "";

    this.init();
  }

  async init() {
    this.createBeepSound();
    await this.loadAvailableMicrophones();
  }

  async loadAvailableMicrophones() {
    try {
      // Request permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Get all audio devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.availableMicrophones = devices.filter(
        (device) => device.kind === "audioinput"
      );

      // Set default microphone if available
      if (this.availableMicrophones.length > 0) {
        this.selectedMicrophoneId = this.availableMicrophones[0].deviceId;
      }

      // Listen for device changes
      navigator.mediaDevices.addEventListener("devicechange", () => {
        this.loadAvailableMicrophones();
      });
    } catch (error) {
      console.error("Error loading microphones:", error);
    }
  }

  async onMicrophoneChange() {
    if (this.isMonitoring) {
      // Stop current monitoring and restart with new microphone
      this.stopMonitoring();
      await this.startMonitoring();
    }
  }

  async toggleMonitoring() {
    if (this.isMonitoring) {
      this.stopMonitoring();
    } else {
      await this.startMonitoring();
    }
  }

  async startMonitoring() {
    this.isInitializing = true;

    try {
      // Create audio context
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;

      // Get microphone stream with selected device
      const constraints = {
        audio: {
          deviceId: this.selectedMicrophoneId
            ? { exact: this.selectedMicrophoneId }
            : undefined,
        },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.microphone = this.audioContext.createMediaStreamSource(stream);
      this.microphone.connect(this.analyser);

      // Setup data array for analysis
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      // Start monitoring
      this.isMonitoring = true;
      this.isInitializing = false;
      this.monitorNoise();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      this.audioStatus = "Error: Could not access microphone";
      this.isInitializing = false;
    }
  }

  stopMonitoring() {
    this.isMonitoring = false;
    this.currentRMS = 0;

    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (this.microphone && this.microphone.mediaStream) {
      this.microphone.mediaStream.getTracks().forEach((track) => track.stop());
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }

  monitorNoise() {
    if (!this.isMonitoring) return;

    // Get frequency data
    this.analyser.getByteFrequencyData(this.dataArray);

    // Calculate RMS (Root Mean Square) for noise level
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += (this.dataArray[i] / 255) ** 2;
    }
    this.currentRMS = Math.sqrt(sum / this.dataArray.length);

    // Check if noise exceeds threshold and play beep
    if (this.currentRMS > 0.2) {
      this.playBeep();
    }

    // Continue monitoring
    this.animationId = requestAnimationFrame(() => this.monitorNoise());
  }

  getNoiseColor() {
    if (this.currentRMS < 0.1) return "#10b981"; // Green
    if (this.currentRMS < 0.2) return "#f59e0b"; // Yellow
    return "#ef4444"; // Red
  }

  // Compute an approximate dBFS value (-60 dB to 0 dB)
  approximateDb() {
    const safeRms = Math.max(this.currentRMS, 1e-6);
    const db = 20 * Math.log10(safeRms);
    return Math.max(-60, Math.min(db, 0));
  }

  // Text display for the center of the gauge
  get displayDb() {
    return this.approximateDb().toFixed(1);
  }

  // SVG arc path for the gauge based on current dB
  gaugeArcPath() {
    const cx = 50,
      cy = 50,
      r = 40;
    const tRaw = (this.approximateDb() + 60) / 60; // 0..1
    const t = Math.max(0, Math.min(1, tRaw));
    const theta = Math.PI * (1 - t); // from pi (left) to 0 (right)
    const x = cx + r * Math.cos(theta);
    const y = cy - r * Math.sin(theta);
    return `M10,50 A40,40 0 0 1 ${x.toFixed(3)},${y.toFixed(3)}`;
  }

  createBeepSound() {
    // Create a simple beep sound using Web Audio API
    this.beepAudio = new (window.AudioContext || window.webkitAudioContext)();
  }

  playBeep() {
    if (!this.beepAudio) return;

    try {
      const oscillator = this.beepAudio.createOscillator();
      const gainNode = this.beepAudio.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.beepAudio.destination);

      oscillator.frequency.setValueAtTime(800, this.beepAudio.currentTime);
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.1, this.beepAudio.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        this.beepAudio.currentTime + 0.1
      );

      oscillator.start(this.beepAudio.currentTime);
      oscillator.stop(this.beepAudio.currentTime + 0.1);
    } catch (error) {
      console.log("Beep sound not available");
    }
  }

  get statusText() {
    if (this.currentRMS > 0.2) {
      return "Too Loud! 🔊";
    }
    return "Normal ✅";
  }

  get statusDescription() {
    if (this.currentRMS > 0.2) {
      return "Noise level exceeds safe threshold";
    }
    return "Ambient noise is within normal range";
  }

  get audioStatus() {
    if (this.isInitializing) return "Initializing audio...";
    if (this.isMonitoring) return "Monitoring active";
    return "Click Start Monitoring to begin";
  }
}

// Initialize Alpine.js component
function noiseDetector() {
  return new NoiseDetector();
}
