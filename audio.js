// PIXEL BEAT JUMP - Multi-Track Studio MP3 Audio Engine (Web Audio Buffer + Instant Chiptune Fallback + Interactive Notes)
(() => {
  class PBAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.musicFilter = null;
      this.sfxGain = null;
      this.noteGain = null;

      // Interactive Note Mode (Guitar Hero feel: player hits sparkle & misses briefly duck filter!)
      this.interactiveNotes = true;
      this.manualMode = true;

      // Active track configuration
      this.activeTrack = null;
      this.bpm = 138;

      // Sample-accurate Web Audio buffer cache (MP3 studio tracks + DJ Studio custom uploads)
      this.bufferCache = new Map();
      this.rawCache = new Map();
      this.activeBuffer = null;
      this.bufferFailed = false;
      this.bufferSource = null;
      this.bufferStartCtxTime = 0;
      this.bufferStartOffset = 0;
      this.lastAudioCtxTime = -1;
      this.audioStallSec = 0;
      this.audioClockSynced = false;

      // Fallback HTMLAudioElement
      this.mediaEl = null;
      this.mediaFailed = false;

      this.musicVol = 0.88;
      this.sfxVol = 0.78;
      this.muted = false;

      // Master game clock
      this.playing = false;
      this.paused = false;
      this.looping = false;
      this.playbackRate = 1.0;
      this.songTime = 0;
      this.lastPerfMs = 0;
      this.synthStepIdx = -1;
      this._iosUnlocked = false;
      this._bindFirstTapUnlock();

      // Prefetch starter mastered track immediately!
      this._prefetchUrl('assets/starlight-hop.mp3');
    }

    _bindFirstTapUnlock() {
      if (typeof window === 'undefined') return;
      const unlock = () => {
        this.ensureContext();
        if (this._iosUnlocked && this.ctx && this.ctx.state === 'running') {
          window.removeEventListener('touchstart', unlock, true);
          window.removeEventListener('pointerdown', unlock, true);
        }
      };
      window.addEventListener('touchstart', unlock, { capture: true, passive: true });
      window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    }

    _prefetchUrl(url) {
      if (!url || this.rawCache.has(url) || this.bufferCache.has(url)) return;
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((buf) => {
          this.rawCache.set(url, buf);
          if (this.ctx) this._decodeUrl(url);
        })
        .catch(() => {
          this.bufferFailed = true;
          this._initMediaFallback(url);
        });
    }

    _decodeUrl(url) {
      if (!this.ctx || !this.rawCache.has(url) || this.bufferCache.has(url)) return;
      const copy = this.rawCache.get(url).slice(0);
      this.ctx.decodeAudioData(copy)
        .then((decoded) => {
          this.bufferCache.set(url, decoded);
          if (this.activeTrack && this.activeTrack.mp3Url === url) {
            this.activeBuffer = decoded;
            if (this.playing && !this.paused) {
              this._startBufferAt(this.songTime);
            }
          }
        })
        .catch(() => {
          this.bufferFailed = true;
          this._initMediaFallback(url);
        });
    }

    _initMediaFallback(url) {
      if (this.mediaEl && this.mediaEl.src.endsWith(url)) return;
      const audio = new Audio();
      audio.src = url;
      audio.preload = 'metadata';
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.addEventListener('error', () => { this.mediaFailed = true; });
      this.mediaEl = audio;
    }

    setTrack(track) {
      this._stopBufferSource();
      if (this.mediaEl) this.mediaEl.pause();
      this.activeTrack = track;
      this.bpm = (track && track.bpm) || 138;
      this.activeBuffer = null;
      this.bufferFailed = false;

      if (track && track.audioType === 'customBuffer' && track.customBuffer) {
        this.activeBuffer = track.customBuffer;
      } else if (track && track.audioType === 'mp3' && track.mp3Url) {
        if (this.bufferCache.has(track.mp3Url)) {
          this.activeBuffer = this.bufferCache.get(track.mp3Url);
        } else {
          this._prefetchUrl(track.mp3Url);
          if (this.ctx && this.rawCache.has(track.mp3Url)) {
            this._decodeUrl(track.mp3Url);
          }
        }
      }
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
      if (this.ctx && !this._iosUnlocked) {
        try {
          const b = this.ctx.createBuffer(1, 1, 22050);
          const s = this.ctx.createBufferSource();
          s.buffer = b;
          s.connect(this.ctx.destination);
          s.start(0);
          this._iosUnlocked = true;
        } catch {}
      }
      if (this.activeTrack && this.activeTrack.mp3Url && this.rawCache.has(this.activeTrack.mp3Url) && !this.bufferCache.has(this.activeTrack.mp3Url)) {
        this._decodeUrl(this.activeTrack.mp3Url);
      }
      return this.ctx;
    }

    _isUsingBuffer() {
      if (!this.activeTrack) return false;
      if (this.activeTrack.audioType === 'customBuffer') return Boolean(this.activeBuffer);
      if (this.activeTrack.audioType === 'mp3') return Boolean(this.activeBuffer);
      return false;
    }

    _applyVolumes() {
      const m = this.muted ? 0 : this.musicVol;
      const s = this.muted ? 0 : this.sfxVol;
      if (this.mediaEl) this.mediaEl.volume = m;
      if (this.musicGain && this.ctx) {
        const gainVal = this._isUsingBuffer() ? m : m * 0.34;
        this.musicGain.gain.setTargetAtTime(gainVal, this.ctx.currentTime, 0.015);
      }
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(s * 0.34, this.ctx.currentTime, 0.01);
      }
      if (this.noteGain && this.ctx) {
        this.noteGain.gain.setTargetAtTime(Math.max(m, s) * 0.36, this.ctx.currentTime, 0.01);
      }
    }

    _stopBufferSource() {
      if (this.bufferSource) {
        try {
          this.bufferSource.onended = null;
          this.bufferSource.stop();
          this.bufferSource.disconnect();
        } catch {}
        this.bufferSource = null;
      }
      this.lastAudioCtxTime = -1;
      this.audioStallSec = 0;
      this.audioClockSynced = false;
    }

    _startBufferAt(offsetSec) {
      if (!this.ctx || !this.activeBuffer || !Number.isFinite(this.activeBuffer.duration) || this.activeBuffer.duration <= 0.1) return;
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
      this.lastAudioCtxTime = this.ctx.currentTime;
      this.audioStallSec = 0;
      this.audioClockSynced = false;
      src.loop = Boolean(this.looping);
      src.playbackRate.value = this.playbackRate;
      src.onended = () => {
        if (this.bufferSource === src) this.bufferSource = null;
      };
      try {
        src.start(0, safeOffset);
        this.bufferSource = src;
        if (this.ctx.state !== 'running') {
          this.ctx.resume().then(() => {
            if (this.playing && !this.paused && this.bufferSource === src && this.ctx) {
              this.bufferStartOffset = this.songTime;
              this.bufferStartCtxTime = this.ctx.currentTime;
              this.lastAudioCtxTime = this.ctx.currentTime;
              this.audioClockSynced = false;
            }
          }).catch(() => {});
        }
      } catch {
        this.bufferSource = null;
      }
      this._applyVolumes();
    }

    setLooping(flag) {
      this.looping = Boolean(flag);
      if (this.bufferSource) {
        try { this.bufferSource.loop = this.looping; } catch {}
      }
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
      if (this.mediaEl) this.mediaEl.pause();

      const beatSec = 60 / this.bpm;
      this.songTime = Math.max(0, startTimeSec);
      this.lastPerfMs = performance.now();
      this.playing = true;
      this.paused = false;
      this.synthStepIdx = Math.floor(this.songTime / (beatSec / 2)) - 1;

      if (this._isUsingBuffer()) {
        this._startBufferAt(this.songTime);
      } else if (this.activeTrack && this.activeTrack.audioType === 'mp3' && this.bufferFailed && this.mediaEl && !this.mediaFailed) {
        try {
          this.mediaEl.currentTime = this.songTime;
          this.mediaEl.playbackRate = this.playbackRate;
          this._applyVolumes();
          const p = this.mediaEl.play();
          if (p && typeof p.catch === 'function') p.catch(() => { this.mediaFailed = true; });
        } catch {
          this.mediaFailed = true;
        }
      } else {
        this._applyVolumes();
      }
    }

    pause() {
      if (!this.playing || this.paused) return;
      this.paused = true;
      this._stopBufferSource();
      if (this.mediaEl) this.mediaEl.pause();
    }

    resume() {
      if (!this.playing || !this.paused) return;
      this.ensureContext();
      this.paused = false;
      this.lastPerfMs = performance.now();
      if (this._isUsingBuffer()) {
        this._startBufferAt(this.songTime);
      } else if (this.activeTrack && this.activeTrack.audioType === 'mp3' && this.bufferFailed && this.mediaEl && !this.mediaFailed) {
        this.mediaEl.currentTime = this.songTime;
        this.mediaEl.playbackRate = this.playbackRate;
        this.mediaEl.play().catch(() => {});
      }
    }

    setPlaybackRate(rate) {
      const nextRate = Math.max(0.75, Math.min(1.78, Number(rate) || 1.0));
      if (this.playing && !this.paused && this._isUsingBuffer() && this.bufferSource && this.ctx && this.ctx.state === 'running') {
        const ctxNow = this.ctx.currentTime;
        if (this.audioClockSynced && Number.isFinite(ctxNow)) {
          const synced = this.bufferStartOffset + (ctxNow - this.bufferStartCtxTime) * this.playbackRate;
          if (synced > this.songTime) this.songTime = synced;
        }
        this.bufferStartOffset = this.songTime;
        this.bufferStartCtxTime = Number.isFinite(ctxNow) ? ctxNow : 0;
        this.playbackRate = nextRate;
        try {
          this.bufferSource.playbackRate.setValueAtTime(this.playbackRate, this.ctx.currentTime);
        } catch {}
        return;
      }
      this.playbackRate = nextRate;
      if (this.mediaEl) this.mediaEl.playbackRate = this.playbackRate;
    }

    stop() {
      this.playing = false;
      this.paused = false;
      this._stopBufferSource();
      if (this.mediaEl) {
        this.mediaEl.pause();
        this.mediaEl.currentTime = 0;
      }
      this.songTime = 0;
    }

    tick() {
      if (!this.playing || this.paused) return this.songTime;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - this.lastPerfMs) / 1000));
      this.lastPerfMs = now;

      if (this._isUsingBuffer() && this.bufferSource && this.ctx && this.ctx.state === 'running') {
        const ctxNow = this.ctx.currentTime;
        if (Number.isFinite(ctxNow) && ctxNow > this.lastAudioCtxTime + 0.0005) {
          this.lastAudioCtxTime = ctxNow;
          this.audioStallSec = 0;
          if (!this.audioClockSynced) {
            this.songTime += dt * this.playbackRate;
            this.bufferStartOffset = this.songTime;
            this.bufferStartCtxTime = ctxNow;
            this.audioClockSynced = true;
          } else {
            const synced = this.bufferStartOffset + (ctxNow - this.bufferStartCtxTime) * this.playbackRate;
            if (synced > this.songTime) this.songTime = synced;
          }
        } else {
          // Guard against temporary AudioContext.currentTime stalls on Android/iOS resume or lap restart
          this.songTime += dt * this.playbackRate;
          this.audioStallSec += dt;
          if (this.audioStallSec > 0.25) {
            this.audioClockSynced = false;
          }
        }
      } else {
        this.songTime += dt * this.playbackRate;
        // Zero-latency instant music: play chiptune groove immediately while MP3 loads/decodes!
        // The instant _decodeUrl finishes, _startBufferAt seamlessly takes over!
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

    // Play glowing harmonic note accent synced to the mastered stereo MP3!
    playMusicalNote(midi = 73, durSec = 0.28, isPerfect = false) {
      if (!this.ctx || this.muted || (this.sfxVol <= 0.01 && this.musicVol <= 0.01)) return;
      const now = this.ctx.currentTime;

      if (this.musicFilter && this.interactiveNotes) {
        this.musicFilter.frequency.cancelScheduledValues(now);
        this.musicFilter.frequency.setTargetAtTime(22000, now, 0.015);
      }

      const freq = this._midiToHz(midi);
      const dur = Math.max(0.12, Math.min(0.55, durSec));
      const dest = this.noteGain || this.sfxGain;
      const leadVol = this._isUsingBuffer() ? (isPerfect ? 0.22 : 0.16) : (isPerfect ? 0.48 : 0.36);

      this._playTone(freq, 'triangle', now, dur, leadVol, dest);
      if (isPerfect) {
        this._playTone(freq * 2, 'sine', now + 0.01, Math.min(0.18, dur * 0.55), leadVol * 0.45, dest);
      }
    }

    // Guitar Hero miss feedback: briefly muffle mastered MP3 when player drops a note!
    notifyNoteMiss() {
      if (!this.ctx || !this.interactiveNotes || !this.manualMode) return;
      const now = this.ctx.currentTime;
      if (this.musicFilter && this._isUsingBuffer()) {
        this.musicFilter.frequency.cancelScheduledValues(now);
        this.musicFilter.frequency.setTargetAtTime(760, now, 0.025);
        this.musicFilter.frequency.setTargetAtTime(22000, now + 0.42, 0.16);
      }
    }

    // Fallback 4-Channel 8-Bit Chiptune Sequencer (used only if MP3 cannot load offline)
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
      if (bMidi > 0) this._playTone(this._midiToHz(bMidi), 'triangle', now, eighth * 0.85, 0.62, this.musicGain);
      if (lMidi > 0) this._playTone(this._midiToHz(lMidi), 'square', now, eighth * 0.72, 0.32, this.musicGain);
      if (aMidi > 0) this._playTone(this._midiToHz(aMidi), 'square', now, eighth * 0.42, 0.14, this.musicGain);
      if (idx % 4 === 0) this._playKick(now, this.musicGain);
      else if (idx % 4 === 2) this._playNoise(now, 0.085, 0.28, this.musicGain);
      else this._playNoise(now, 0.03, 0.13, this.musicGain);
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
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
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
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    sfxCoin() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(987.77, 'square', now, 0.055, 0.30, this.sfxGain);
      this._playTone(1318.51, 'square', now + 0.055, 0.14, 0.30, this.sfxGain);
    }

    sfxSwap() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(440, 'square', now, 0.04, 0.22, this.sfxGain);
      this._playTone(659.25, 'square', now + 0.035, 0.05, 0.22, this.sfxGain);
      this._playTone(880, 'square', now + 0.07, 0.08, 0.22, this.sfxGain);
    }

    sfxCountdown(step) {
      this.ensureContext();
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      if (step > 0) {
        const freqs = { 3: 523.25, 2: 659.25, 1: 783.99 };
        this._playTone(freqs[step] || 523.25, 'triangle', now, 0.09, 0.32, this.sfxGain);
      } else {
        this._playTone(880, 'square', now, 0.075, 0.32, this.sfxGain);
        this._playTone(1174.66, 'square', now + 0.07, 0.16, 0.34, this.sfxGain);
      }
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
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);
    }

    sfxPowerup() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((hz, i) => {
        this._playTone(hz, 'square', now + i * 0.045, 0.09, 0.24, this.sfxGain);
      });
    }

    sfxFeverStart() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((hz) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, now);
        osc.frequency.exponentialRampToValueAtTime(hz * 1.5, now + 0.28);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.36);
      });
      this._playNoise(now + 0.02, 0.14, 0.2, this.sfxGain);
      this._playTone(1567.98, 'square', now + 0.12, 0.12, 0.2, this.sfxGain);
      this._playTone(2093.0, 'square', now + 0.2, 0.2, 0.24, this.sfxGain);
    }

    sfxQuestComplete() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playTone(659.25, 'triangle', now, 0.08, 0.3, this.sfxGain);
      this._playTone(880.0, 'triangle', now + 0.08, 0.08, 0.3, this.sfxGain);
      this._playTone(1318.51, 'square', now + 0.16, 0.22, 0.28, this.sfxGain);
    }

    sfxRevive() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const melody = [659.25, 783.99, 1318.51, 1046.5, 1174.66, 1567.98];
      melody.forEach((hz, i) => {
        this._playTone(hz, 'square', now + i * 0.065, 0.1, 0.24, this.sfxGain);
      });
    }

    sfxSlam() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.13);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.15);
      this._playNoise(now, 0.055, 0.24, this.sfxGain);
    }

    sfxBallPop() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.09);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
      this._playTone(1760, 'triangle', now + 0.03, 0.07, 0.16, this.sfxGain);
    }

    sfxBossAppear() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.36);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.44);
      this._playKick(now, this.sfxGain);
      this._playKick(now + 0.18, this.sfxGain);
    }

    sfxBossHit() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    sfxBossDefeat() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      this._playNoise(now, 0.24, 0.28, this.sfxGain);
      const fanfare = [523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((hz, i) => {
        this._playTone(hz, 'square', now + 0.12 + i * 0.08, 0.16, 0.26, this.sfxGain);
      });
    }

    sfxNoteThrow() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const notes = [880, 1174.66, 1567.98];
      notes.forEach((hz, i) => {
        this._playTone(hz, 'triangle', now + i * 0.032, 0.11, 0.24, this.sfxGain);
      });
    }

    sfxDuckDodge() {
      if (!this.ctx || this.muted || this.sfxVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  window.PBAudioEngine = PBAudioEngine;
})();
