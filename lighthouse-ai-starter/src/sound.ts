export class Soundscape {
  private context?: AudioContext;
  private volume?: GainNode;
  enabled = false;

  async toggle() {
    if (this.enabled) {
      this.enabled = false;
      if (this.context && this.volume) {
        this.volume.gain.setTargetAtTime(0, this.context.currentTime, .065);
      }
      return;
    }
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      const volume = context.createGain();
      volume.gain.value = 0;
      volume.connect(context.destination);
      this.volume = volume;

      // A filtered noise loop and slow tide envelope, synthesized locally.
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const lowpass = context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 410;
      const tide = context.createGain();
      tide.gain.value = .37;
      const swell = context.createOscillator();
      swell.frequency.value = .14;
      const depth = context.createGain();
      depth.gain.value = .19;
      swell.connect(depth).connect(tide.gain);
      noise.connect(lowpass).connect(tide).connect(volume);
      noise.start();
      swell.start();
    }
    await this.context.resume();
    this.enabled = true;
    this.volume?.gain.setTargetAtTime(.24, this.context.currentTime, .08);
  }

  arrival() {
    const context = this.context;
    const volume = this.volume;
    if (!context || !volume || !this.enabled) return;
    [392, 523.25, 587.33].forEach((frequency, index) => {
      const start = context.currentTime + index * .17;
      const tone = context.createOscillator();
      tone.frequency.value = frequency;
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(.17, start + .055);
      envelope.gain.exponentialRampToValueAtTime(.001, start + 1.18);
      tone.connect(envelope).connect(volume);
      tone.start(start);
      tone.stop(start + 1.2);
    });
  }
}
