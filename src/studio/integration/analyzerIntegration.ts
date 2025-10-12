import { aiAnalyzer, AnalysisResult, MixSuggestion } from '../../ai/analyzer';
import { audioEngine, AudioTrack } from '../core/audioEngine';
import { Plugin } from '../../plugins/rack';

export interface TrackAnalysis {
  trackId: string;
  analysis: AnalysisResult;
  plugins: Plugin[];
  isAnalyzed: boolean;
}

export interface StudioState {
  tracks: Map<string, TrackAnalysis>;
  isAnalyzing: boolean;
  analysisProgress: number;
}

export class AnalyzerIntegration {
  private state: StudioState;

  constructor() {
    this.state = {
      tracks: new Map(),
      isAnalyzing: false,
      analysisProgress: 0,
    };
  }

  async analyzeTrack(trackId: string): Promise<TrackAnalysis> {
    const track = audioEngine.getTrack(trackId);
    if (!track || !track.buffer) {
      throw new Error(`Track ${trackId} not found or not loaded`);
    }

    this.state.isAnalyzing = true;
    this.state.analysisProgress = 0;

    try {
      // Convert AudioBuffer to ArrayBuffer for analysis
      const arrayBuffer = await this.audioBufferToArrayBuffer(track.buffer);
      
      // Perform AI analysis
      this.state.analysisProgress = 50;
      const analysis = await aiAnalyzer.analyzeAudio(track.buffer);
      
      // Generate plugin chain based on analysis
      this.state.analysisProgress = 75;
      const plugins = this.generatePluginChain(analysis);
      
      // Create track analysis result
      const trackAnalysis: TrackAnalysis = {
        trackId,
        analysis,
        plugins,
        isAnalyzed: true,
      };

      // Store in state
      this.state.tracks.set(trackId, trackAnalysis);
      this.state.analysisProgress = 100;

      console.log(`Track ${trackId} analysis completed:`, {
        stemType: analysis.stemType,
        confidence: analysis.classification.confidence,
        pluginsGenerated: plugins.length
      });

      return trackAnalysis;
    } catch (error) {
      console.error(`Failed to analyze track ${trackId}:`, error);
      throw error;
    } finally {
      this.state.isAnalyzing = false;
      this.state.analysisProgress = 0;
    }
  }

  async analyzeAllTracks(): Promise<TrackAnalysis[]> {
    const tracks = audioEngine.getAllTracks();
    const results: TrackAnalysis[] = [];

    this.state.isAnalyzing = true;
    this.state.analysisProgress = 0;

    try {
      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i];
        const analysis = await this.analyzeTrack(track.id);
        results.push(analysis);
        
        this.state.analysisProgress = ((i + 1) / tracks.length) * 100;
      }

      console.log(`Analysis completed for ${results.length} tracks`);
      return results;
    } catch (error) {
      console.error('Failed to analyze all tracks:', error);
      throw error;
    } finally {
      this.state.isAnalyzing = false;
      this.state.analysisProgress = 0;
    }
  }

  private generatePluginChain(analysis: AnalysisResult): Plugin[] {
    const plugins: Plugin[] = [];
    const { stemType, suggestions } = analysis;

    // Always add EQ if there are significant frequency adjustments
    if (this.shouldAddEQ(suggestions)) {
      plugins.push(this.createEQPlugin(suggestions));
    }

    // Add compressor based on stem type and suggestions
    if (this.shouldAddCompressor(stemType, suggestions)) {
      plugins.push(this.createCompressorPlugin(suggestions));
    }

    // Add reverb based on stem type and suggestions
    if (this.shouldAddReverb(stemType, suggestions)) {
      plugins.push(this.createReverbPlugin(suggestions));
    }

    // Add delay for certain stem types
    if (this.shouldAddDelay(stemType)) {
      plugins.push(this.createDelayPlugin(stemType));
    }

    return plugins;
  }

  private shouldAddEQ(suggestions: MixSuggestion): boolean {
    const { eq } = suggestions;
    return (
      Math.abs(eq.lowShelf.gain) > 0.5 ||
      Math.abs(eq.midPeak.gain) > 0.5 ||
      Math.abs(eq.highShelf.gain) > 0.5
    );
  }

  private shouldAddCompressor(stemType: string, suggestions: MixSuggestion): boolean {
    // Always add compressor for drums and bass
    if (stemType === 'drums' || stemType === 'bass') {
      return true;
    }
    
    // Add for vocals and melody if ratio > 1.5
    if ((stemType === 'vocals' || stemType === 'melody') && suggestions.compression.ratio > 1.5) {
      return true;
    }

    return false;
  }

  private shouldAddReverb(stemType: string, suggestions: MixSuggestion): boolean {
    // Add reverb for vocals and melody
    if (stemType === 'vocals' || stemType === 'melody') {
      return suggestions.reverb.wetness > 0.1;
    }

    // Light reverb for drums
    if (stemType === 'drums') {
      return suggestions.reverb.wetness > 0.05;
    }

    return false;
  }

  private shouldAddDelay(stemType: string): boolean {
    // Add delay for vocals and melody
    return stemType === 'vocals' || stemType === 'melody';
  }

  private createEQPlugin(suggestions: MixSuggestion): Plugin {
    return {
      id: `eq-${Date.now()}`,
      name: 'MixxEQ',
      type: 'eq',
      isActive: true,
      bypass: false,
      parameters: {
        lowShelfFreq: suggestions.eq.lowShelf.frequency,
        lowShelfGain: suggestions.eq.lowShelf.gain,
        midPeakFreq: suggestions.eq.midPeak.frequency,
        midPeakGain: suggestions.eq.midPeak.gain,
        midPeakQ: suggestions.eq.midPeak.q,
        highShelfFreq: suggestions.eq.highShelf.frequency,
        highShelfGain: suggestions.eq.highShelf.gain,
      }
    };
  }

  private createCompressorPlugin(suggestions: MixSuggestion): Plugin {
    return {
      id: `compressor-${Date.now()}`,
      name: 'MixxCompressor',
      type: 'compressor',
      isActive: true,
      bypass: false,
      parameters: {
        threshold: suggestions.compression.threshold,
        ratio: suggestions.compression.ratio,
        attack: suggestions.compression.attack,
        release: suggestions.compression.release,
        knee: 2,
        makeup: 0,
      }
    };
  }

  private createReverbPlugin(suggestions: MixSuggestion): Plugin {
    return {
      id: `reverb-${Date.now()}`,
      name: 'MixxVerb',
      type: 'reverb',
      isActive: true,
      bypass: false,
      parameters: {
        roomSize: suggestions.reverb.roomSize,
        damping: suggestions.reverb.damping,
        wetness: suggestions.reverb.wetness,
        preDelay: 0,
        highCut: 8000,
        lowCut: 20,
      }
    };
  }

  private createDelayPlugin(stemType: string): Plugin {
    // Different delay settings based on stem type
    const delaySettings = {
      vocals: { time: 250, feedback: 0.3, mix: 0.2 },
      melody: { time: 375, feedback: 0.25, mix: 0.15 },
      default: { time: 200, feedback: 0.2, mix: 0.1 }
    };

    const settings = delaySettings[stemType as keyof typeof delaySettings] || delaySettings.default;

    return {
      id: `delay-${Date.now()}`,
      name: 'MixxDelay',
      type: 'delay',
      isActive: true,
      bypass: false,
      parameters: {
        time: settings.time,
        feedback: settings.feedback,
        mix: settings.mix,
        highCut: 5000,
        lowCut: 100,
        sync: 0,
      }
    };
  }

  private async audioBufferToArrayBuffer(audioBuffer: AudioBuffer): Promise<ArrayBuffer> {
    // Convert AudioBuffer to ArrayBuffer for analysis
    const length = audioBuffer.length;
    const sampleRate = audioBuffer.sampleRate;
    const numberOfChannels = audioBuffer.numberOfChannels;
    
    // Create a new ArrayBuffer
    const arrayBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
    const view = new DataView(arrayBuffer);
    
    // Write WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * numberOfChannels * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numberOfChannels * 2, true);
    view.setUint16(32, numberOfChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * numberOfChannels * 2, true);
    
    // Write audio data
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < numberOfChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(channel)[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }
    
    return arrayBuffer;
  }

  getTrackAnalysis(trackId: string): TrackAnalysis | undefined {
    return this.state.tracks.get(trackId);
  }

  getAllTrackAnalyses(): TrackAnalysis[] {
    return Array.from(this.state.tracks.values());
  }

  getAnalysisState(): { isAnalyzing: boolean; progress: number } {
    return {
      isAnalyzing: this.state.isAnalyzing,
      progress: this.state.analysisProgress
    };
  }

  clearAnalysis(trackId: string): void {
    this.state.tracks.delete(trackId);
  }

  clearAllAnalyses(): void {
    this.state.tracks.clear();
  }

  // Method to apply AI suggestions to existing plugin rack
  applySuggestionsToRack(trackId: string, existingPlugins: Plugin[]): Plugin[] {
    const trackAnalysis = this.getTrackAnalysis(trackId);
    if (!trackAnalysis) {
      return existingPlugins;
    }

    const suggestedPlugins = this.generatePluginChain(trackAnalysis.analysis);
    
    // Merge with existing plugins, avoiding duplicates
    const mergedPlugins = [...existingPlugins];
    
    suggestedPlugins.forEach(suggestedPlugin => {
      const existingPlugin = mergedPlugins.find(p => p.type === suggestedPlugin.type);
      if (existingPlugin) {
        // Update existing plugin with AI suggestions
        existingPlugin.parameters = { ...existingPlugin.parameters, ...suggestedPlugin.parameters };
      } else {
        // Add new plugin
        mergedPlugins.push(suggestedPlugin);
      }
    });

    return mergedPlugins;
  }
}

// Singleton instance
export const analyzerIntegration = new AnalyzerIntegration();
