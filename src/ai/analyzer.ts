import * as tf from '@tensorflow/tfjs';

export interface StemClassification {
  vocals: number;
  drums: number;
  bass: number;
  melody: number;
  confidence: number;
}

export interface MixSuggestion {
  eq: {
    lowShelf: { frequency: number; gain: number };
    midPeak: { frequency: number; gain: number; q: number };
    highShelf: { frequency: number; gain: number };
  };
  compression: {
    threshold: number;
    ratio: number;
    attack: number;
    release: number;
  };
  reverb: {
    roomSize: number;
    damping: number;
    wetness: number;
  };
  volume: number;
  pan: number;
}

export interface AnalysisResult {
  stemType: 'vocals' | 'drums' | 'bass' | 'melody' | 'unknown';
  classification: StemClassification;
  suggestions: MixSuggestion;
  features: {
    spectralCentroid: number;
    spectralRolloff: number;
    zeroCrossingRate: number;
    mfcc: number[];
  };
}

export class AIAnalyzer {
  private model: tf.LayersModel | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeModel();
  }

  private async initializeModel(): Promise<void> {
    try {
      // Create a simple neural network for stem classification
      // In a real implementation, you would load a pre-trained model
      const model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [13], // MFCC features
            units: 64,
            activation: 'relu',
            name: 'dense1'
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.dense({
            units: 32,
            activation: 'relu',
            name: 'dense2'
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.dense({
            units: 4, // 4 stem types: vocals, drums, bass, melody
            activation: 'softmax',
            name: 'output'
          })
        ]
      });

      model.compile({
        optimizer: 'adam',
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      });

      this.model = model;
      this.isInitialized = true;
      console.log('AI Analyzer model initialized');
    } catch (error) {
      console.error('Failed to initialize AI Analyzer:', error);
    }
  }

  async analyzeAudio(audioBuffer: AudioBuffer): Promise<AnalysisResult> {
    if (!this.isInitialized || !this.model) {
      throw new Error('AI Analyzer not initialized');
    }

    try {
      // Extract audio features
      const features = this.extractFeatures(audioBuffer);
      
      // Classify stem type
      const classification = await this.classifyStem(features);
      
      // Generate mix suggestions based on classification
      const suggestions = this.generateMixSuggestions(classification);
      
      // Determine primary stem type
      const stemType = this.getPrimaryStemType(classification);

      return {
        stemType,
        classification,
        suggestions,
        features
      };
    } catch (error) {
      console.error('Audio analysis failed:', error);
      throw error;
    }
  }

  private extractFeatures(audioBuffer: AudioBuffer): {
    spectralCentroid: number;
    spectralRolloff: number;
    zeroCrossingRate: number;
    mfcc: number[];
  } {
    const channelData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;
    
    // Calculate spectral centroid
    const spectralCentroid = this.calculateSpectralCentroid(channelData, sampleRate);
    
    // Calculate spectral rolloff
    const spectralRolloff = this.calculateSpectralRolloff(channelData, sampleRate);
    
    // Calculate zero crossing rate
    const zeroCrossingRate = this.calculateZeroCrossingRate(channelData);
    
    // Calculate MFCC (simplified version)
    const mfcc = this.calculateMFCC(channelData, sampleRate);

    return {
      spectralCentroid,
      spectralRolloff,
      zeroCrossingRate,
      mfcc
    };
  }

  private calculateSpectralCentroid(channelData: Float32Array, sampleRate: number): number {
    // Simplified spectral centroid calculation
    const fftSize = 2048;
    const hopSize = 512;
    let centroidSum = 0;
    let magnitudeSum = 0;
    
    for (let i = 0; i < channelData.length - fftSize; i += hopSize) {
      const frame = channelData.slice(i, i + fftSize);
      const windowed = this.applyHannWindow(frame);
      
      // Simple frequency domain analysis
      for (let j = 0; j < fftSize / 2; j++) {
        const frequency = (j * sampleRate) / fftSize;
        const magnitude = Math.abs(windowed[j]);
        
        centroidSum += frequency * magnitude;
        magnitudeSum += magnitude;
      }
    }
    
    return magnitudeSum > 0 ? centroidSum / magnitudeSum : 0;
  }

  private calculateSpectralRolloff(channelData: Float32Array, sampleRate: number): number {
    // Simplified spectral rolloff calculation
    const fftSize = 2048;
    const hopSize = 512;
    let totalEnergy = 0;
    let rolloffSum = 0;
    
    for (let i = 0; i < channelData.length - fftSize; i += hopSize) {
      const frame = channelData.slice(i, i + fftSize);
      const windowed = this.applyHannWindow(frame);
      
      let frameEnergy = 0;
      for (let j = 0; j < fftSize / 2; j++) {
        frameEnergy += windowed[j] * windowed[j];
      }
      
      totalEnergy += frameEnergy;
      
      // Find 85% energy rolloff point
      let cumulativeEnergy = 0;
      for (let j = 0; j < fftSize / 2; j++) {
        cumulativeEnergy += windowed[j] * windowed[j];
        if (cumulativeEnergy >= 0.85 * frameEnergy) {
          rolloffSum += (j * sampleRate) / fftSize;
          break;
        }
      }
    }
    
    return totalEnergy > 0 ? rolloffSum / (channelData.length / hopSize) : 0;
  }

  private calculateZeroCrossingRate(channelData: Float32Array): number {
    let crossings = 0;
    for (let i = 1; i < channelData.length; i++) {
      if ((channelData[i] >= 0) !== (channelData[i - 1] >= 0)) {
        crossings++;
      }
    }
    return crossings / channelData.length;
  }

  private calculateMFCC(channelData: Float32Array, sampleRate: number): number[] {
    // Simplified MFCC calculation (13 coefficients)
    const mfcc = new Array(13).fill(0);
    const frameSize = 1024;
    const hopSize = 512;
    
    for (let i = 0; i < channelData.length - frameSize; i += hopSize) {
      const frame = channelData.slice(i, i + frameSize);
      const windowed = this.applyHannWindow(frame);
      
      // Simple frequency domain features
      for (let j = 0; j < 13; j++) {
        const startFreq = (j * sampleRate) / (2 * frameSize);
        const endFreq = ((j + 1) * sampleRate) / (2 * frameSize);
        
        let energy = 0;
        for (let k = Math.floor(startFreq); k < Math.floor(endFreq); k++) {
          if (k < windowed.length) {
            energy += windowed[k] * windowed[k];
          }
        }
        
        mfcc[j] += Math.log(energy + 1e-10);
      }
    }
    
    // Normalize
    const numFrames = Math.floor(channelData.length / hopSize);
    return mfcc.map(val => val / numFrames);
  }

  private applyHannWindow(frame: Float32Array): Float32Array {
    const windowed = new Float32Array(frame.length);
    for (let i = 0; i < frame.length; i++) {
      const windowValue = 0.5 * (1 - Math.cos(2 * Math.PI * i / (frame.length - 1)));
      windowed[i] = frame[i] * windowValue;
    }
    return windowed;
  }

  private async classifyStem(features: any): Promise<StemClassification> {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    // Convert features to tensor
    const inputTensor = tf.tensor2d([features.mfcc]);
    
    // Get predictions
    const predictions = this.model.predict(inputTensor) as tf.Tensor;
    const predictionArray = await predictions.data() as Float32Array;
    
    // Clean up tensors
    inputTensor.dispose();
    predictions.dispose();
    
    return {
      vocals: predictionArray[0],
      drums: predictionArray[1],
      bass: predictionArray[2],
      melody: predictionArray[3],
      confidence: this.getMaxValue(predictionArray)
    };
  }

  private getMaxValue(array: Float32Array): number {
    let max = array[0];
    for (let i = 1; i < array.length; i++) {
      if (array[i] > max) {
        max = array[i];
      }
    }
    return max;
  }

  private getPrimaryStemType(classification: StemClassification): 'vocals' | 'drums' | 'bass' | 'melody' | 'unknown' {
    const { vocals, drums, bass, melody } = classification;
    const max = Math.max(vocals, drums, bass, melody);
    
    if (max < 0.3) return 'unknown';
    if (vocals === max) return 'vocals';
    if (drums === max) return 'drums';
    if (bass === max) return 'bass';
    if (melody === max) return 'melody';
    
    return 'unknown';
  }

  private generateMixSuggestions(classification: StemClassification): MixSuggestion {
    const { vocals, drums, bass, melody } = classification;
    
    // Generate suggestions based on stem type characteristics
    if (vocals > 0.5) {
      return {
        eq: {
          lowShelf: { frequency: 80, gain: -2 },
          midPeak: { frequency: 2500, gain: 3, q: 1.5 },
          highShelf: { frequency: 8000, gain: 1 }
        },
        compression: {
          threshold: -12,
          ratio: 3,
          attack: 5,
          release: 100
        },
        reverb: {
          roomSize: 0.3,
          damping: 0.7,
          wetness: 0.2
        },
        volume: 0.8,
        pan: 0
      };
    } else if (drums > 0.5) {
      return {
        eq: {
          lowShelf: { frequency: 60, gain: 2 },
          midPeak: { frequency: 1000, gain: -1, q: 2 },
          highShelf: { frequency: 5000, gain: 2 }
        },
        compression: {
          threshold: -8,
          ratio: 4,
          attack: 1,
          release: 50
        },
        reverb: {
          roomSize: 0.2,
          damping: 0.8,
          wetness: 0.1
        },
        volume: 0.9,
        pan: 0
      };
    } else if (bass > 0.5) {
      return {
        eq: {
          lowShelf: { frequency: 100, gain: 3 },
          midPeak: { frequency: 500, gain: -2, q: 1 },
          highShelf: { frequency: 2000, gain: -3 }
        },
        compression: {
          threshold: -6,
          ratio: 2.5,
          attack: 10,
          release: 200
        },
        reverb: {
          roomSize: 0.1,
          damping: 0.9,
          wetness: 0.05
        },
        volume: 0.85,
        pan: 0
      };
    } else if (melody > 0.5) {
      return {
        eq: {
          lowShelf: { frequency: 200, gain: -1 },
          midPeak: { frequency: 1500, gain: 2, q: 1.2 },
          highShelf: { frequency: 6000, gain: 1.5 }
        },
        compression: {
          threshold: -10,
          ratio: 2,
          attack: 8,
          release: 150
        },
        reverb: {
          roomSize: 0.4,
          damping: 0.6,
          wetness: 0.3
        },
        volume: 0.75,
        pan: 0
      };
    }
    
    // Default suggestions for unknown/mixed content
    return {
      eq: {
        lowShelf: { frequency: 100, gain: 0 },
        midPeak: { frequency: 1000, gain: 0, q: 1 },
        highShelf: { frequency: 5000, gain: 0 }
      },
      compression: {
        threshold: -12,
        ratio: 2,
        attack: 5,
        release: 100
      },
      reverb: {
        roomSize: 0.3,
        damping: 0.7,
        wetness: 0.15
      },
      volume: 0.8,
      pan: 0
    };
  }

  async loadPreTrainedModel(modelUrl: string): Promise<void> {
    try {
      this.model = await tf.loadLayersModel(modelUrl);
      this.isInitialized = true;
      console.log('Pre-trained model loaded successfully');
    } catch (error) {
      console.error('Failed to load pre-trained model:', error);
      throw error;
    }
  }

  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.isInitialized = false;
  }
}

// Singleton instance
export const aiAnalyzer = new AIAnalyzer();
