export interface AudioTrack {
  id: string;
  name: string;
  buffer: AudioBuffer | null;
  source: AudioBufferSourceNode | null;
  gainNode: GainNode;
  panNode: StereoPannerNode;
  isPlaying: boolean;
  isLooping: boolean;
  volume: number;
  pan: number;
  startTime: number;
  duration: number;
}

export interface AudioEngineState {
  tracks: Map<string, AudioTrack>;
  masterGain: GainNode;
  masterPan: StereoPannerNode;
  context: AudioContext;
  isInitialized: boolean;
}

export class AudioEngine {
  private state: AudioEngineState;
  private audioContext: AudioContext | null = null;

  constructor() {
    this.state = {
      tracks: new Map(),
      masterGain: null as any,
      masterPan: null as any,
      context: null as any,
      isInitialized: false,
    };
  }

  async initialize(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create master gain and pan nodes
      this.state.masterGain = this.audioContext.createGain();
      this.state.masterPan = this.audioContext.createStereoPanner();
      
      // Connect master chain
      this.state.masterGain.connect(this.state.masterPan);
      this.state.masterPan.connect(this.audioContext.destination);
      
      this.state.context = this.audioContext;
      this.state.isInitialized = true;
      
      console.log('Audio Engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Audio Engine:', error);
      throw error;
    }
  }

  async loadTrack(id: string, name: string, audioData: ArrayBuffer): Promise<void> {
    if (!this.state.isInitialized) {
      throw new Error('Audio Engine not initialized');
    }

    try {
      const audioBuffer = await this.audioContext!.decodeAudioData(audioData);
      
      // Create track nodes
      const gainNode = this.audioContext!.createGain();
      const panNode = this.audioContext!.createStereoPanner();
      
      // Connect track chain
      gainNode.connect(panNode);
      panNode.connect(this.state.masterGain);
      
      const track: AudioTrack = {
        id,
        name,
        buffer: audioBuffer,
        source: null,
        gainNode,
        panNode,
        isPlaying: false,
        isLooping: false,
        volume: 1.0,
        pan: 0.0,
        startTime: 0,
        duration: audioBuffer.duration,
      };
      
      this.state.tracks.set(id, track);
      console.log(`Track "${name}" loaded successfully`);
    } catch (error) {
      console.error(`Failed to load track "${name}":`, error);
      throw error;
    }
  }

  playTrack(id: string, startTime: number = 0): void {
    const track = this.state.tracks.get(id);
    if (!track || !track.buffer) {
      console.error(`Track ${id} not found or not loaded`);
      return;
    }

    this.stopTrack(id);
    
    const source = this.audioContext!.createBufferSource();
    source.buffer = track.buffer;
    source.loop = track.isLooping;
    
    // Connect source to track chain
    source.connect(track.gainNode);
    
    track.source = source;
    track.isPlaying = true;
    track.startTime = this.audioContext!.currentTime - startTime;
    
    source.start(0, startTime);
    console.log(`Playing track "${track.name}"`);
  }

  pauseTrack(id: string): void {
    const track = this.state.tracks.get(id);
    if (!track || !track.isPlaying) return;

    this.stopTrack(id);
    track.isPlaying = false;
    console.log(`Paused track "${track.name}"`);
  }

  stopTrack(id: string): void {
    const track = this.state.tracks.get(id);
    if (!track || !track.source) return;

    try {
      track.source.stop();
    } catch (error) {
      // Source might already be stopped
    }
    
    track.source = null;
    track.isPlaying = false;
    console.log(`Stopped track "${track.name}"`);
  }

  setTrackVolume(id: string, volume: number): void {
    const track = this.state.tracks.get(id);
    if (!track) return;

    track.volume = Math.max(0, Math.min(1, volume));
    track.gainNode.gain.setValueAtTime(track.volume, this.audioContext!.currentTime);
  }

  setTrackPan(id: string, pan: number): void {
    const track = this.state.tracks.get(id);
    if (!track) return;

    track.pan = Math.max(-1, Math.min(1, pan));
    track.panNode.pan.setValueAtTime(track.pan, this.audioContext!.currentTime);
  }

  setTrackLoop(id: string, loop: boolean): void {
    const track = this.state.tracks.get(id);
    if (!track) return;

    track.isLooping = loop;
    if (track.source) {
      track.source.loop = loop;
    }
  }

  setMasterVolume(volume: number): void {
    this.state.masterGain.gain.setValueAtTime(
      Math.max(0, Math.min(1, volume)), 
      this.audioContext!.currentTime
    );
  }

  setMasterPan(pan: number): void {
    this.state.masterPan.pan.setValueAtTime(
      Math.max(-1, Math.min(1, pan)), 
      this.audioContext!.currentTime
    );
  }

  getTrack(id: string): AudioTrack | undefined {
    return this.state.tracks.get(id);
  }

  getAllTracks(): AudioTrack[] {
    return Array.from(this.state.tracks.values());
  }

  removeTrack(id: string): void {
    this.stopTrack(id);
    this.state.tracks.delete(id);
    console.log(`Removed track ${id}`);
  }

  // Utility methods for audio analysis
  async analyzeTrack(id: string): Promise<{
    rms: number;
    peak: number;
    frequencyData: Float32Array;
  }> {
    const track = this.state.tracks.get(id);
    if (!track || !track.buffer) {
      throw new Error(`Track ${id} not found or not loaded`);
    }

    const buffer = track.buffer;
    const channelData = buffer.getChannelData(0);
    
    // Calculate RMS
    let sum = 0;
    for (let i = 0; i < channelData.length; i++) {
      sum += channelData[i] * channelData[i];
    }
    const rms = Math.sqrt(sum / channelData.length);
    
    // Calculate peak
    let peak = 0;
    for (let i = 0; i < channelData.length; i++) {
      peak = Math.max(peak, Math.abs(channelData[i]));
    }
    
    // Get frequency data (simplified - in real implementation, use FFT)
    const frequencyData = new Float32Array(1024);
    for (let i = 0; i < Math.min(1024, channelData.length); i++) {
      frequencyData[i] = Math.abs(channelData[i]);
    }
    
    return { rms, peak, frequencyData };
  }

  destroy(): void {
    // Stop all tracks
    this.state.tracks.forEach((_, id) => this.stopTrack(id));
    
    // Close audio context
    if (this.audioContext) {
      this.audioContext.close();
    }
    
    this.state.tracks.clear();
    this.state.isInitialized = false;
    console.log('Audio Engine destroyed');
  }
}

// Singleton instance
export const audioEngine = new AudioEngine();
