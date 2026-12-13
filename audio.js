// PIXEL BEAT JUMP - Rich 4-Channel 8-Bit Chiptune Synthesizer + Interactive Note Playback + Custom MP3 Buffer Engine
(() => {
  class PBAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.musicFilter = null;
      this.sfxGain = null;
      this.noteGain = null;

      // Interactive Note Mode (Guitar Hero feel: player hits drive the lead melody!)
      this.interactiveNotes = true;
      this.manualMode = true;

      // Active track configuration
      this.activeTrack = null;
      this.bpm = 138;

      // Sample-accurate Web Audio buffer playback (for VIP DJ Studio local MP3/WAV)
      this.activeBuffer = null;
      this.bufferSource = null;
      this.bufferStartCtxTime = 0;
      this.bufferStartOffset = 0;

      this.musicVol = 0.85;
      this.sfxVol = 0.8;
      this.muted = false;

      // Master game clock
      this.playing = false;
      this.paused = false;
      this.songTime = 0;
      this.lastPerfMs = 0;
      this.synthStepIdx = -1;
    }

    setTrack(track) {
      this._stopBufferSource();
      this.activeTrack = track;
      this.bpm = (track && track.bpm) || 138;
      this.activeBuffer = (track && track.audioType === 'customBuffer' && track.customBuffer)
        ? track.customBuffer
        : null;
      this._applyVolumes();
    }

    async decodeUserFile(file) {
      this.ensureContext();
      const arr = await file.arrayBuffer();
      return this.ctx.decodeAudioData(arr);
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.musicFilter = this.ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass';
        this.musicFilter.frequency.value = 22000;
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.noteGain = this.ctx.createGain();
        this.musicFilter.connect(this.musicGain);
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
        this.noteGain.connect(this.ctx.destination);
        this._applyVolumes();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _isUsingBuffer() {
      return Boolean(this.activeTrack && this.activeTrack.audioType === 'customBuffer' && this.activeBuffer);
    }

    _applyVolumes() {
      const m = this.muted ? 0 : this.musicVol;
      const s = this.muted ? 0 : this.sfxVol;
      if (this.musicGain && this.ctx) {
        const gainVal = this._isUsingBuffer() ? m : m * 0.28;
        this.musicGain.gain.setTargetAtTime(gainVal, this.ctx.currentTime, 0.015);
      }
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(s * 0.35, this.ctx.currentTime, 0.01);
      }
      if (this.noteGain && this.ctx) {
        this.noteGain.gain.setTargetAtTime(Math.max(m, s) * 0.42, this.ctx.currentTime, 0.01);
      }
    }

    _stopBufferSource() {
      if (this.bufferSource) {
        try {
          this.bufferSource.stop();
          this.bufferSource.disconnect();
        } catch {}
        this.bufferSource = null;
      }
    }

    _startBufferAt(offsetSec) {
      if (!this.ctx || !this.activeBuffer) return;
      this._stopBufferSource();
      const safeOffset = Math.max(0, Math.min(this.activeBuffer.duration - 0.05, offsetSec));
      const src = this.ctx.createBufferSource();
      src.buffer = this.activeBuffer;
      src.connect(this.musicFilter || this.musicGain);
      if (this.musicFilter) {
        this.musicFilter.frequency.setValueAtTime(22000, this.ctx.currentTime);
      }
      this.bufferStartCtxTime = this.ctx.currentTime;
      this.bufferStartOffset = safeOffset;
      src.start(0, safeOffset);
      this.bufferSource = src;
      this._applyVolumes();
    }

    setMusicVolume(v) {
      this.musicVol = Math.max(0, Math.min(1, v));
      this._applyVolumes();
    }

    setSfxVolume(v) {
      this.sfxVol = Math.max(0, Math.min(1, v));
      this._applyVolumes();
    }

    setMuted(m) {
      this.muted = !!m;
      this._applyVolumes();
    }

    start(startTimeSec = 0) {
      this.ensureContext();
      this._stopBufferSource();

      const beatSec = 60 / this.bpm;
      this.songTime = Math.max(0, startTimeSec);
      this.lastPerfMs = performance.now();
      this.playing = true;
      this.paused = false;
      this.synthStepIdx = Math.floor(this.songTime / (beatSec / 2)) - 1;

      if (this._isUsingBuffer()) {
        this._startBufferAt(this.songTime);
      } else {
        this._applyVolumes();
      }
    }

    pause() {
      if (!this.playing || this.paused) return;
      this.paused = true;
      this._stopBufferSource();
    }

    resume() {
      if (!this.playing || !this.paused) return;
      this.ensureContext();
      this.paused = false;
      this.lastPerfMs = performance.now();
      if (this._isUsingBuffer()) {
        this._startBufferAt(this.songTime);
      }
    }

    stop() {
      this.playing = false;
      this.paused = false;
      this._stopBufferSource();
      this.songTime = 0;
    }

    tick() {
      if (!this.playing || this.paused) return this.songTime;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - this.lastPerfMs) / 1000));
      this.lastPerfMs = now;

      if (this._isUsingBuffer() && this.bufferSource && this.ctx && this.ctx.state === 'running') {
        this.songTime = this.bufferStartOffset + (this.ctx.currentTime - this.bufferStartCtxTime);
      } else {
        this.songTime += dt;
        this._tickChiptuneSequencer(this.songTime);
      }
      return this.songTime;
    }

    setInteractiveNotes(flag) {
      this.interactiveNotes = !!flag;
      if (!this.interactiveNotes && this.musicFilter && this.ctx) {
        this.musicFilter.frequency.setTargetAtTime(22000, this.ctx.currentTime, 0.03);
      }
    }

    setManualMode(isManual) {
      this.manualMode = !!isManual;
    }

    // Play the EXACT musical MIDI note when landing on a platform (Interactive Piano/Synth!)
    playMusicalNote(midi = 73, durSec = 0.28, isPerfect = false) {
      if (!this.ctx || this.muted || (this.sfxVol <= 0.01 && this.musicVol <= 0.01)) return;
      const now = this.ctx.currentTime;

      if (this.musicFilter && this.interactiveNotes) {
        this.musicFilter.frequency.cancelScheduledValues(now);
        this.musicFilter.frequency.setTargetAtTime(22000, now, 0.015);
      }

      const freq = this._midiToHz(midi);
      const dur = Math.max(0.14, Math.min(0.85, durSec));
      const dest = this.noteGain || this.sfxGain;
      const isChiptunePlayerLead = this.interactiveNotes && this.manualMode && this.activeTrack && this.activeTrack.audioType === 'chiptune';
      const leadVol = isChiptunePlayerLead ? (isPerfect ? 0.56 : 0.44) : (isPerfect ? 0.32 : 0.24);

      this._playTone(freq, 'square', now, dur, leadVol, dest);
      this._playTone(freq * 0.5, 'triangle', now, dur * 0.9, leadVol * 0.45, dest);
      if (isPerfect) {
        this._playTone(freq * 2, 'square', now + 0.01, Math.min(0.16, dur * 0.5), leadVol * 0.26, dest);
      }
    }

    // Guitar Hero miss feedback: briefly muffle custom MP3 melody when player drops a note!
    notifyNoteMiss() {
      if (!this.ctx || !this.interactiveNotes || !this.manualMode) return;
      const now = this.ctx.currentTime;
      if (this.musicFilter && this._isUsingBuffer()) {
        this.musicFilter.frequency.cancelScheduledValues(now);
        this.musicFilter.frequency.setTargetAtTime(820, now, 0.025);
        this.musicFilter.frequency.setTargetAtTime(22000, now + 0.42, 0.16);
      }
    }

    // Rich 4-Channel 8-Bit Chiptune Sequencer
    _tickChiptuneSequencer(t) {
      if (!this.ctx || this.muted || this.musicVol <= 0.01) return;
      const beatSec = 60 / this.bpm;
      const eighth = beatSec / 2;
      const step = Math.floor(t / eighth);
      if (step <= this.synthStepIdx) return;
      this.synthStepIdx = step;

      const score = (this.activeTrack && this.activeTrack.score) || {
        bass: [42, 42, 54, 42, 38, 38, 50, 38, 45, 45, 57, 45, 40, 40, 52, 44],
        lead: [73, 0, 76, 78, 81, 78, 76, 73, 74, 0, 78, 81, 80, 76, 73, 71],
        leadB: [85, 85, 83, 81, 78, 0, 81, 83, 85, 88, 90, 88, 85, 83, 81, 78],
        arp: [66, 69, 73, 78, 62, 66, 69, 74, 69, 73, 76, 81, 64, 68, 71, 76],
      };

      const phrase = Math.floor(step / 32) % 2;
      const idx = ((step % 16) + 16) % 16;
      const bMidi = score.bass[idx];
      const lMidi = phrase === 1 && score.leadB ? score.leadB[idx] : score.lead[idx];
      const aMidi = score.arp ? score.arp[step % score.arp.length] : 0;

      const now = this.ctx.currentTime;
      // Ch 1: Punchy Triangle Bass
      if (bMidi > 0) {
        this._playTone(this._midiToHz(bMidi), 'triangle', now, eighth * 0.85, 0.62, this.musicGain);
      }
      // Ch 2: Crisp Square Lead (ducked softly when player controls lead in Interactive Mode)
      if (lMidi > 0) {
        const playerControlsLead = this.interactiveNotes && this.manualMode && this.activeTrack && this.activeTrack.audioType === 'chiptune';
        const vol = playerControlsLead ? 0.09 : (phrase === 1 ? 0.42 : 0.34);
        this._playTone(this._midiToHz(lMidi), 'square', now, eighth * 0.72, vol, this.musicGain);
      }
      // Ch 3: Rapid 16th-note Pulse Arpeggio
      if (aMidi > 0) {
        const arpVol = phrase === 1 ? 0.2 : 0.11;
        this._playTone(this._midiToHz(aMidi), 'square', now, eighth * 0.42, arpVol, this.musicGain);
        if (phrase === 1) {
          this._playTone(this._midiToHz(aMidi + 12), 'square', now + eighth * 0.5, eighth * 0.4, 0.14, this.musicGain);
        }
      }
      // Ch 4: NES Percussion
      if (idx % 4 === 0) {
        this._playKick(now, this.musicGain);
      } else if (idx % 4 === 2) {
        this._playNoise(now, 0.085, 0.28, this.musicGain);
      } else {
        this._playNoise(now, 0.03, 0.13, this.musicGain);
      }
    }

    _midiToHz(m) {
      return 440 * Math.pow(2, (m - 69) / 12);
    }

    _playTone(freq, type, startTime, dur, vol, dest) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.01);
    }

    _playKick(startTime, dest) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, startTime);
      osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
      gain.gain.setValueAtTime(0.78, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.11);
    }

    _playNoise(startTime, dur, vol, dest) {
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      src.connect(gain);
      gain.connect(dest);
      src.start(startTime);
    }

    // --- 8-Bit Arcade Sound Effects ---
    sfxJump(isDouble = false) {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(isDouble ? 420 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(isDouble ? 860 : 620, now + 0.09);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    sfxCoin() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(987.77, 'square', now, 0.055, 0.34, this.sfxGain);
      this._playTone(1318.51, 'square', now + 0.055, 0.14, 0.34, this.sfxGain);
    }

    sfxPlatformHit(tier = 1) {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const f = notes[Math.max(0, Math.min(notes.length - 1, tier))];
      this._playTone(f, 'triangle', now, 0.075, 0.32, this.sfxGain);
    }

    sfxSquadJump(perfect = true) {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      if (perfect) {
        this._playTone(587.33, 'square', now, 0.06, 0.3, this.sfxGain);
        this._playTone(880.0, 'square', now + 0.04, 0.12, 0.3, this.sfxGain);
      } else {
        this._playTone(440.0, 'square', now, 0.08, 0.25, this.sfxGain);
      }
    }

    sfxSwap() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(440, 'square', now, 0.04, 0.22, this.sfxGain);
      this._playTone(659.25, 'square', now + 0.035, 0.05, 0.22, this.sfxGain);
      this._playTone(880, 'square', now + 0.07, 0.08, 0.22, this.sfxGain);
    }

    sfxUnlock() {
      this.ensureContext();
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(523.25, 'square', now, 0.08, 0.32, this.sfxGain);
      this._playTone(659.25, 'square', now + 0.075, 0.08, 0.32, this.sfxGain);
      this._playTone(783.99, 'square', now + 0.15, 0.08, 0.32, this.sfxGain);
      this._playTone(1046.5, 'square', now + 0.225, 0.24, 0.36, this.sfxGain);
    }

    sfxMiss() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.18);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);
    }
  }

  window.PBAudioEngine = PBAudioEngine;
})();
