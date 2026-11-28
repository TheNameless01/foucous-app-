import { AMBIENT_SOUNDS } from '../constants';
import type { AmbientSoundId } from '../types';
import { getAudioContext } from './sound';

export interface AmbientPlaybackSnapshot {
  playingIds: AmbientSoundId[];
  loadingIds: AmbientSoundId[];
  errorMessage: string | null;
}

interface TrackRuntime {
  id: AmbientSoundId;
  gainNode: GainNode | null;
  sourceNode: AudioBufferSourceNode | null;
  startedAt: number;
  pausedOffset: number;
  volume: number; // 0 - 100
  isPlaying: boolean;
  isLoading: boolean;
  playToken: number;
}

type Listener = (snapshot: AmbientPlaybackSnapshot) => void;

class AmbientAudioEngine {
  private masterGain: GainNode | null = null;
  private masterVolume = 75;
  private isMuted = false;
  private loopEnabled = true;

  private tracks = new Map<AmbientSoundId, TrackRuntime>();
  private bufferCache = new Map<AmbientSoundId, AudioBuffer>();
  private inFlightFetches = new Map<AmbientSoundId, Promise<AudioBuffer>>();
  private listeners = new Set<Listener>();
  private errorMessage: string | null = null;
  private visibilityListenerAttached = false;

  private ensureMasterGain(ctx: AudioContext): GainNode {
    if (!this.masterGain || this.masterGain.context !== ctx) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.isMuted ? 0 : this.masterVolume / 100,
        ctx.currentTime
      );
      this.masterGain.connect(ctx.destination);
    }

    if (!this.visibilityListenerAttached && typeof document !== 'undefined') {
      this.visibilityListenerAttached = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.hasActivePlayback()) {
          const activeCtx = getAudioContext();
          if (activeCtx && activeCtx.state === 'suspended') {
            void activeCtx.resume();
          }
        }
      });
    }

    return this.masterGain;
  }

  private getOrCreateTrack(id: AmbientSoundId): TrackRuntime {
    let track = this.tracks.get(id);
    if (!track) {
      track = {
        id,
        gainNode: null,
        sourceNode: null,
        startedAt: 0,
        pausedOffset: 0,
        volume: 75,
        isPlaying: false,
        isLoading: false,
        playToken: 0,
      };
      this.tracks.set(id, track);
    }
    return track;
  }

  private ensureTrackGain(ctx: AudioContext, track: TrackRuntime): GainNode {
    const master = this.ensureMasterGain(ctx);
    if (!track.gainNode || track.gainNode.context !== ctx) {
      track.gainNode = ctx.createGain();
      track.gainNode.gain.setValueAtTime(track.volume / 100, ctx.currentTime);
      track.gainNode.connect(master);
    }
    return track.gainNode;
  }

  private hasActivePlayback(): boolean {
    for (const track of this.tracks.values()) {
      if (track.isPlaying) return true;
    }
    return false;
  }

  private emit(): void {
    const snapshot = this.getSnapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  public getSnapshot(): AmbientPlaybackSnapshot {
    const playingIds: AmbientSoundId[] = [];
    const loadingIds: AmbientSoundId[] = [];
    for (const track of this.tracks.values()) {
      if (track.isPlaying) playingIds.push(track.id);
      if (track.isLoading) loadingIds.push(track.id);
    }
    return {
      playingIds,
      loadingIds,
      errorMessage: this.errorMessage,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public clearError(): void {
    if (this.errorMessage !== null) {
      this.errorMessage = null;
      this.emit();
    }
  }

  private async loadBuffer(id: AmbientSoundId, ctx: AudioContext): Promise<AudioBuffer> {
    const cached = this.bufferCache.get(id);
    if (cached) return cached;

    const existingFetch = this.inFlightFetches.get(id);
    if (existingFetch) return existingFetch;

    const meta = AMBIENT_SOUNDS.find((s) => s.id === id);
    if (!meta) {
      throw new Error(`Unknown ambient sound: ${id}`);
    }

    const promise = (async () => {
      const response = await fetch(meta.src);
      if (!response.ok) {
        throw new Error(`Failed to fetch audio asset (${response.status}): ${meta.src}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      this.bufferCache.set(id, decoded);
      return decoded;
    })();

    this.inFlightFetches.set(id, promise);
    try {
      return await promise;
    } finally {
      this.inFlightFetches.delete(id);
    }
  }

  public async playTrack(id: AmbientSoundId, volume?: number): Promise<void> {
    const ctx = getAudioContext();
    if (!ctx) {
      this.errorMessage = 'Web Audio is unavailable in this browser.';
      this.emit();
      return;
    }

    const track = this.getOrCreateTrack(id);
    if (typeof volume === 'number') {
      track.volume = Math.min(100, Math.max(0, volume));
    }

    // Prevent starting duplicate overlapping playback on the same track
    if (track.isPlaying && track.sourceNode) {
      return;
    }

    const token = ++track.playToken;
    this.errorMessage = null;
    track.isLoading = !this.bufferCache.has(id);
    this.emit();

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const buffer = await this.loadBuffer(id, ctx);

      // Abort if user paused/stopped/replaced while loading
      if (track.playToken !== token) {
        track.isLoading = false;
        this.emit();
        return;
      }

      // Defensive cleanup of any stale source node
      if (track.sourceNode) {
        try {
          track.sourceNode.onended = null;
          track.sourceNode.stop();
          track.sourceNode.disconnect();
        } catch {
          // ignore already-stopped source
        }
        track.sourceNode = null;
      }

      const gainNode = this.ensureTrackGain(ctx, track);
      gainNode.gain.setTargetAtTime(track.volume / 100, ctx.currentTime, 0.02);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = this.loopEnabled;
      source.connect(gainNode);

      const offset =
        buffer.duration > 0 ? track.pausedOffset % buffer.duration : 0;

      source.onended = () => {
        if (track.sourceNode === source && !this.loopEnabled && track.isPlaying) {
          track.sourceNode = null;
          track.isPlaying = false;
          track.pausedOffset = 0;
          this.emit();
        }
      };

      source.start(0, offset);
      track.sourceNode = source;
      track.startedAt = ctx.currentTime;
      track.isPlaying = true;
      track.isLoading = false;
      this.emit();
    } catch {
      if (track.playToken === token) {
        track.isLoading = false;
        track.isPlaying = false;
        this.errorMessage = 'playback_error';
        this.emit();
      }
    }
  }

  public pauseTrack(id: AmbientSoundId): void {
    const track = this.tracks.get(id);
    if (!track) return;

    track.playToken += 1;
    track.isLoading = false;

    const ctx = getAudioContext();
    if (track.isPlaying && track.sourceNode) {
      const bufferDuration = track.sourceNode.buffer?.duration ?? 0;
      if (ctx && bufferDuration > 0) {
        const elapsed = Math.max(0, ctx.currentTime - track.startedAt);
        track.pausedOffset = (track.pausedOffset + elapsed) % bufferDuration;
      }
      try {
        track.sourceNode.onended = null;
        track.sourceNode.stop();
        track.sourceNode.disconnect();
      } catch {
        // ignore
      }
      track.sourceNode = null;
    }

    track.isPlaying = false;
    this.emit();
  }

  public stopTrack(id: AmbientSoundId): void {
    const track = this.tracks.get(id);
    if (!track) return;

    track.playToken += 1;
    track.isLoading = false;
    track.pausedOffset = 0;

    if (track.sourceNode) {
      try {
        track.sourceNode.onended = null;
        track.sourceNode.stop();
        track.sourceNode.disconnect();
      } catch {
        // ignore
      }
      track.sourceNode = null;
    }

    track.isPlaying = false;
    this.emit();
  }

  public pauseAll(): void {
    for (const track of this.tracks.values()) {
      if (track.isPlaying || track.isLoading) {
        this.pauseTrack(track.id);
      }
    }
  }

  public stopAll(): void {
    for (const track of this.tracks.values()) {
      this.stopTrack(track.id);
    }
  }

  public syncAllowedTracks(allowedIds: AmbientSoundId[]): void {
    const allowed = new Set(allowedIds);
    for (const track of this.tracks.values()) {
      if (!allowed.has(track.id) && (track.isPlaying || track.isLoading)) {
        this.stopTrack(track.id);
      }
    }
  }

  public setTrackVolume(id: AmbientSoundId, volume: number): void {
    const clamped = Math.min(100, Math.max(0, volume));
    const track = this.getOrCreateTrack(id);
    track.volume = clamped;

    const ctx = getAudioContext();
    if (ctx && track.gainNode) {
      track.gainNode.gain.setTargetAtTime(clamped / 100, ctx.currentTime, 0.02);
    }
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.min(100, Math.max(0, volume));
    const ctx = getAudioContext();
    if (ctx && this.masterGain) {
      const target = this.isMuted ? 0 : this.masterVolume / 100;
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.02);
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    const ctx = getAudioContext();
    if (ctx && this.masterGain) {
      const target = this.isMuted ? 0 : this.masterVolume / 100;
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.02);
    }
  }

  public setLoopEnabled(enabled: boolean): void {
    this.loopEnabled = enabled;
    for (const track of this.tracks.values()) {
      if (track.sourceNode) {
        track.sourceNode.loop = enabled;
      }
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
