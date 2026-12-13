// PIXEL BEAT JUMP - 4-Channel 8-Bit Chiptune Synthesizer + Interactive Note Playback + Custom MP3 Engine
(() => {
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  class PBAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.masterGain = null;
      this.noiseBuffer = null;

      this.musicVol = 0.85;
      this.sfxVol = 0.8;
      this.muted = false;

      this.track = null;
      this.playing = false;
      this.paused = false;

      this.startCtxTime = 0;
      this.pauseOffset = 0;
      this.duration = 96;

      this.lastStepScheduled = -1;
      this.customSource = null;

      // Guitar Hero Mode: when player manually lands on note platforms, they play the lead!
      this.interactiveLeadMode = true;
      this.duckAutoLead = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicVol;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVol;
        this.sfxGain.connect(this.masterGain);

        // White noise buffer for 8-bit hi-hat & snare
        const sampleRate = this.ctx.sampleRate;
        const len = Math.floor(sampleRate * 0.25);
        this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMusicVolume(v) {
      this.musicVol = Math.max(0, Math.min(1, v));
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicVol, this.ctx.currentTime, 0.02);
      }
    }

    setSfxVolume(v) {
      this.sfxVol = Math.max(0, Math.min(1, v));
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxVol, this.ctx.currentTime, 0.02);
      }
    }

    setMuted(m) {
      this.muted = Boolean(m);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
      }
    }

    setInteractiveLeadMode(enabled) {
      this.interactiveLeadMode = Boolean(enabled);
    }

    setAutoLeadDucked(ducked) {
      this.duckAutoLead = Boolean(ducked);
    }

    loadTrack(track) {
      this.stop();
      this.track = track;
      this.duration = track.duration || 96;
      this.pauseOffset = 0;
      this.lastStepScheduled = -1;
    }

    _stopCustomSource() {
      if (this.customSource) {
        try {
          this.customSource.onended = null;
          this.customSource.stop();
          this.customSource.disconnect();
        } catch {}
        this.customSource = null;
      }
    }

    start(offsetSec = 0) {
      this.ensureContext();
      this._stopCustomSource();

      const clamped = Math.max(0, Math.min(this.duration - 0.1, offsetSec));
      this.pauseOffset = clamped;
      this.startCtxTime = this.ctx.currentTime - clamped;
      this.playing = true;
      this.paused = false;

      if (this.track && this.track.audioType === 'customBuffer' && this.track.customBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.track.customBuffer;
        src.connect(this.musicGain);
        src.start(0, clamped);
        this.customSource = src;
      } else if (this.track) {
        const stepSec = 60 / (this.track.bpm || 138) / 2;
        this.lastStepScheduled = Math.floor(clamped / stepSec) - 1;
      }
    }

    pause() {
      if (!this.playing || this.paused) return;
      this.pauseOffset = this.getCurrentTime();
      this._stopCustomSource();
      this.paused = true;
    }

    resume() {
      if (!this.playing || !this.paused) return;
      this.start(this.pauseOffset);
    }

    seek(sec) {
      if (this.playing && !this.paused) {
        this.start(sec);
      } else {
        this.pauseOffset = Math.max(0, Math.min(this.duration, sec));
        if (this.track) {
          const stepSec = 60 / (this.track.bpm || 138) / 2;
          this.lastStepScheduled = Math.floor(this.pauseOffset / stepSec) - 1;
        }
      }
    }

    stop() {
      this._stopCustomSource();
      this.playing = false;
      this.paused = false;
      this.pauseOffset = 0;
      this.lastStepScheduled = -1;
    }

    getCurrentTime() {
      if (!this.playing || !this.ctx) return this.pauseOffset;
      if (this.paused) return this.pauseOffset;
      return Math.max(0, this.ctx.currentTime - this.startCtxTime);
    }

    update() {
      if (!this.playing || this.paused || !this.ctx || !this.track) return;
      if (this.track.audioType !== 'chiptune' || !this.track.score) return;

      const bpm = this.track.bpm || 138;
      const stepSec = 60 / bpm / 2; // 8th-note grid
      const lookahead = 0.14;
      const nowSong = this.getCurrentTime();
      const targetStep = Math.floor((nowSong + lookahead) / stepSec);

      while (this.lastStepScheduled < targetStep) {
        this.lastStepScheduled++;
        if (this.lastStepScheduled < 0) continue;
        const stepSongTime = this.lastStepScheduled * stepSec;
        if (stepSongTime > this.duration) break;
        const when = this.startCtxTime + stepSongTime;
        if (when >= this.ctx.currentTime - 0.05) {
          this._scheduleChiptuneStep(this.lastStepScheduled, Math.max(this.ctx.currentTime, when), stepSec);
        }
      }
    }

    _scheduleChiptuneStep(step, when, stepSec) {
      const score = this.track.score;
      const idx = ((step % 16) + 16) % 16;
      const phrase = Math.floor(step / 32) % 2;

      // 1. Triangle Bass
      const bassMidi = score.bass[idx];
      if (bassMidi > 0) {
        this._oscNote(midiToFreq(bassMidi), 'triangle', when, stepSec * 0.9, 0.28, this.musicGain);
      }

      // 2. Arpeggio Harmony Pulse
      const arpMidi = score.arp[idx];
      if (arpMidi > 0) {
        this._oscNote(midiToFreq(arpMidi), 'square', when, stepSec * 0.45, 0.065, this.musicGain);
      }

      // 3. Lead Melody (ducked during interactive manual platforming so player landings play it!)
      const leadSeq = phrase === 1 && score.leadB ? score.leadB : score.lead;
      const leadMidi = leadSeq[idx];
      if (leadMidi > 0) {
        const duck = this.interactiveLeadMode && this.duckAutoLead;
        const gain = duck ? 0.025 : 0.135;
        this._oscNote(midiToFreq(leadMidi), 'square', when, stepSec * 0.85, gain, this.musicGain);
      }

      // 4. 8-Bit Drum Groove
      const beatInBar = step % 8;
      if (beatInBar === 0 || beatInBar === 4 || (this.track.difficulty >= 4 && beatInBar === 6)) {
        this._kick(when);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this._snare(when);
      }
      if (step % 2 === 1) {
        this._hihat(when);
      }
    }

    _oscNote(freq, type, when, dur, peak, dest) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, when);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(peak, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.03, dur));

      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + Math.max(0.04, dur) + 0.02);
    }

    _kick(when) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, when);
      osc.frequency.exponentialRampToValueAtTime(38, when + 0.09);

      gain.gain.setValueAtTime(0.32, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.11);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(when);
      osc.stop(when + 0.12);
    }

    _snare(when) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1200, when);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.14, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.085);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      src.start(when);
      src.stop(when + 0.09);
    }

    _hihat(when) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5200, when);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.055, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.035);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      src.start(when);
      src.stop(when + 0.04);
    }

    // Player-triggered musical note on platform landing (Guitar Hero feel!)
    playMusicalNote(midi, durSec = 0.24, isPerfect = true) {
      if (!this.ctx || !midi) return;
      const when = this.ctx.currentTime;
      const freq = midiToFreq(midi);
      const dur = Math.max(0.12, Math.min(0.45, durSec));

      // Crisp 8-bit square lead
      this._oscNote(freq, 'square', when, dur, isPerfect ? 0.24 : 0.16, this.sfxGain);
      // Shimmering octave harmonic on perfect hit
      if (isPerfect) {
        this._oscNote(freq * 2, 'triangle', when, dur * 0.65, 0.11, this.sfxGain);
      }
    }

    sfxJump(isDouble = false) {
      if (!this.ctx) return;
      const when = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      const startF = isDouble ? 420 : 280;
      const endF = isDouble ? 860 : 580;
      osc.frequency.setValueAtTime(startF, when);
      osc.frequency.exponentialRampToValueAtTime(endF, when + 0.09);

      gain.gain.setValueAtTime(0.12, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(when);
      osc.stop(when + 0.11);
    }

    sfxCoin() {
      if (!this.ctx) return;
      const when = this.ctx.currentTime;
      this._oscNote(987.77, 'square', when, 0.06, 0.13, this.sfxGain);
      this._oscNote(1318.51, 'square', when + 0.055, 0.13, 0.13, this.sfxGain);
    }

    sfxSwap() {
      if (!this.ctx) return;
      const when = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._oscNote(f, 'triangle', when + i * 0.04, 0.09, 0.15, this.sfxGain);
      });
    }

    sfxUnlock() {
      this.ensureContext();
      const when = this.ctx.currentTime;
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      fanfare.forEach((f, i) => {
        this._oscNote(f, 'square', when + i * 0.075, i === fanfare.length - 1 ? 0.34 : 0.1, 0.18, this.sfxGain);
      });
    }

    sfxMiss() {
      if (!this.ctx) return;
      const when = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, when);
      osc.frequency.linearRampToValueAtTime(85, when + 0.18);

      gain.gain.setValueAtTime(0.18, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(when);
      osc.stop(when + 0.21);
    }
  }

  window.PBAudioEngine = PBAudioEngine;
})();
