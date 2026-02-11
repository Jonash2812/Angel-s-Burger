
class AudioEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isBgmPlaying = false;
  private isMuted = false;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.bgmGain.gain.value = 0.15;
      this.sfxGain.gain.value = 0.3;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playBgm() {
    this.init();
    if (this.isBgmPlaying || this.isMuted) return;
    this.isBgmPlaying = true;
    this.loopMelody();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.bgmGain) this.bgmGain.gain.value = this.isMuted ? 0 : 0.15;
    if (this.sfxGain) this.sfxGain.gain.value = this.isMuted ? 0 : 0.3;
    return this.isMuted;
  }

  private async loopMelody() {
    if (!this.ctx || !this.bgmGain || this.isMuted) return;
    const notes = [261.63, 293.66, 329.63, 392.00, 440.00]; // Pentatonic C
    let step = 0;

    const playStep = () => {
      if (!this.isBgmPlaying || this.isMuted) return;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)] * 0.5, this.ctx!.currentTime);
      g.gain.setValueAtTime(0, this.ctx!.currentTime);
      g.gain.linearRampToValueAtTime(0.1, this.ctx!.currentTime + 0.5);
      g.gain.linearRampToValueAtTime(0, this.ctx!.currentTime + 2);
      osc.connect(g);
      g.connect(this.bgmGain!);
      osc.start();
      osc.stop(this.ctx!.currentTime + 2);
      
      step++;
      setTimeout(playStep, 2000);
    };
    playStep();
  }

  playSfx(type: 'click' | 'powerup' | 'hit' | 'win' | 'level') {
    this.init();
    if (this.isMuted || !this.ctx || !this.sfxGain) return;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.connect(g);
    g.connect(this.sfxGain);

    const now = this.ctx.currentTime;

    switch (type) {
      case 'click':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        g.gain.setValueAtTime(0.3, now);
        g.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'powerup':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.5);
        g.gain.setValueAtTime(0.2, now);
        g.gain.linearRampToValueAtTime(0, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      case 'hit':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(40, now + 0.2);
        g.gain.setValueAtTime(0.4, now);
        g.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      case 'win':
        [0, 0.1, 0.2].forEach(t => {
          const o = this.ctx!.createOscillator();
          const gn = this.ctx!.createGain();
          o.connect(gn);
          gn.connect(this.sfxGain!);
          o.frequency.setValueAtTime(400 + t * 400, now + t);
          gn.gain.setValueAtTime(0.2, now + t);
          gn.gain.linearRampToValueAtTime(0, now + t + 0.3);
          o.start(now + t);
          o.stop(now + t + 0.3);
        });
        break;
    }
  }
}

export const sound = new AudioEngine();
