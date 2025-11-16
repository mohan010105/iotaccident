let audioCtx: AudioContext | null = null;

/**
 * Initializes the global AudioContext.
 * This function should be called as a result of a user gesture (e.g., a button click)
 * to comply with browser autoplay policies.
 */
export const initAudioContext = () => {
  // If context already exists and is running, do nothing.
  if (audioCtx && audioCtx.state === 'running') {
    return;
  }
  
  // Create a new AudioContext if it doesn't exist.
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.error("Web Audio API is not supported in this browser.");
      return;
    }
  }

  // If the context is suspended (common before a user gesture), resume it.
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

/**
 * Plays a short, attention-grabbing alert sound.
 * Requires the AudioContext to be initialized via `initAudioContext`.
 */
export const playAlertSound = () => {
  if (!audioCtx || audioCtx.state !== 'running') {
    console.warn("AudioContext not running. Cannot play alert sound. It must be initialized by a user action.");
    return;
  }

  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  // A sawtooth wave is more piercing and "alert-like" than a sine wave.
  oscillator.type = 'sawtooth';
  oscillator.frequency.value = 1200; // A high frequency for urgency.

  const now = audioCtx.currentTime;

  // Set initial gain to 0 (silent).
  gainNode.gain.setValueAtTime(0, now);

  // Schedule three short, loud beeps by manipulating the gain.
  gainNode.gain.linearRampToValueAtTime(0.4, now + 0.01);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.15);

  gainNode.gain.linearRampToValueAtTime(0.4, now + 0.25);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.40);
  
  gainNode.gain.linearRampToValueAtTime(0.4, now + 0.50);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.65);

  oscillator.start(now);
  // Stop the oscillator after the sound sequence is complete.
  oscillator.stop(now + 0.7);
};
