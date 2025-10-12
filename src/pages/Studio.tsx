import React, { useState, useEffect, useCallback } from 'react';
import { audioEngine, AudioTrack } from '../studio/core/audioEngine';
import { analyzerIntegration, TrackAnalysis } from '../studio/integration/analyzerIntegration';
import PluginRack from '../plugins/rack';
import styles from './Studio.module.css';

interface StudioState {
  tracks: AudioTrack[];
  analyses: Map<string, TrackAnalysis>;
  selectedTrack: string | null;
  isAnalyzing: boolean;
  analysisProgress: number;
}

const Studio: React.FC = () => {
  const [state, setState] = useState<StudioState>({
    tracks: [],
    analyses: new Map(),
    selectedTrack: null,
    isAnalyzing: false,
    analysisProgress: 0,
  });

  const [isEngineInitialized, setIsEngineInitialized] = useState(false);

  // Initialize audio engine
  useEffect(() => {
    const initializeEngine = async () => {
      try {
        await audioEngine.initialize();
        setIsEngineInitialized(true);
        console.log('Audio engine initialized in Studio');
      } catch (error) {
        console.error('Failed to initialize audio engine:', error);
      }
    };

    initializeEngine();

    return () => {
      audioEngine.destroy();
    };
  }, []);

  // Load sample tracks for demonstration
  const loadSampleTracks = useCallback(async () => {
    if (!isEngineInitialized) return;

    try {
      // Create sample audio buffers for demonstration
      const sampleTracks = [
        { id: 'track-1', name: 'Vocals', duration: 30 },
        { id: 'track-2', name: 'Drums', duration: 30 },
        { id: 'track-3', name: 'Bass', duration: 30 },
        { id: 'track-4', name: 'Melody', duration: 30 },
      ];

      for (const track of sampleTracks) {
        // Create a simple sine wave as sample audio
        const sampleRate = 44100;
        const duration = track.duration;
        const length = sampleRate * duration;
        const buffer = new ArrayBuffer(44 + length * 2);
        const view = new DataView(buffer);
        
        // Write WAV header
        const writeString = (offset: number, string: string) => {
          for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
          }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length * 2, true);
        
        // Write simple sine wave data
        let offset = 44;
        const frequency = track.name === 'Vocals' ? 440 : 
                         track.name === 'Drums' ? 100 : 
                         track.name === 'Bass' ? 80 : 220;
        
        for (let i = 0; i < length; i++) {
          const sample = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.1;
          view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
          offset += 2;
        }

        await audioEngine.loadTrack(track.id, track.name, buffer);
      }

      // Update tracks state
      setState(prev => ({
        ...prev,
        tracks: audioEngine.getAllTracks(),
        selectedTrack: 'track-1'
      }));

    } catch (error) {
      console.error('Failed to load sample tracks:', error);
    }
  }, [isEngineInitialized]);

  // Load sample tracks when engine is ready
  useEffect(() => {
    if (isEngineInitialized) {
      loadSampleTracks();
    }
  }, [isEngineInitialized, loadSampleTracks]);

  const analyzeTrack = useCallback(async (trackId: string) => {
    try {
      setState(prev => ({ ...prev, isAnalyzing: true }));
      
      const analysis = await analyzerIntegration.analyzeTrack(trackId);
      
      setState(prev => ({
        ...prev,
        analyses: new Map(prev.analyses.set(trackId, analysis)),
        isAnalyzing: false
      }));

      console.log(`Analysis completed for track ${trackId}:`, analysis);
    } catch (error) {
      console.error(`Failed to analyze track ${trackId}:`, error);
      setState(prev => ({ ...prev, isAnalyzing: false }));
    }
  }, []);

  const analyzeAllTracks = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isAnalyzing: true }));
      
      const analyses = await analyzerIntegration.analyzeAllTracks();
      const analysesMap = new Map(analyses.map(a => [a.trackId, a]));
      
      setState(prev => ({
        ...prev,
        analyses: analysesMap,
        isAnalyzing: false
      }));

      console.log('All tracks analyzed:', analyses);
    } catch (error) {
      console.error('Failed to analyze all tracks:', error);
      setState(prev => ({ ...prev, isAnalyzing: false }));
    }
  }, []);

  const handlePluginChange = useCallback((trackId: string, plugins: any[]) => {
    console.log(`Plugins updated for track ${trackId}:`, plugins);
    // Here you would typically update the audio engine with the new plugin chain
  }, []);

  const playTrack = useCallback((trackId: string) => {
    audioEngine.playTrack(trackId);
  }, []);

  const pauseTrack = useCallback((trackId: string) => {
    audioEngine.pauseTrack(trackId);
  }, []);

  const stopTrack = useCallback((trackId: string) => {
    audioEngine.stopTrack(trackId);
  }, []);

  const setTrackVolume = useCallback((trackId: string, volume: number) => {
    audioEngine.setTrackVolume(trackId, volume);
  }, []);

  const setTrackPan = useCallback((trackId: string, pan: number) => {
    audioEngine.setTrackPan(trackId, pan);
  }, []);

  const renderTimeline = () => (
    <div className={styles.timeline}>
      <div className={styles.timelineHeader}>
        <h3>Timeline</h3>
        <div className={styles.timelineControls}>
          <button className={styles.playButton}>▶️</button>
          <button className={styles.pauseButton}>⏸️</button>
          <button className={styles.stopButton}>⏹️</button>
        </div>
      </div>
      <div className={styles.timelineContent}>
        {state.tracks.map(track => (
          <div key={track.id} className={styles.timelineTrack}>
            <div className={styles.trackName}>{track.name}</div>
            <div className={styles.trackWaveform}>
              <div className={styles.waveformPlaceholder}>
                {track.duration.toFixed(1)}s
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMixer = () => (
    <div className={styles.mixer}>
      <div className={styles.mixerHeader}>
        <h3>Mixer</h3>
        <button 
          className={styles.analyzeButton}
          onClick={analyzeAllTracks}
          disabled={state.isAnalyzing}
        >
          {state.isAnalyzing ? 'Analyzing...' : '🤖 Analyze All'}
        </button>
      </div>
      <div className={styles.mixerChannels}>
        {state.tracks.map(track => {
          const analysis = state.analyses.get(track.id);
          return (
            <div key={track.id} className={styles.mixerChannel}>
              <div className={styles.channelHeader}>
                <span className={styles.channelName}>{track.name}</span>
                {analysis && (
                  <span className={styles.stemType}>
                    {analysis.analysis.stemType}
                  </span>
                )}
              </div>
              
              <div className={styles.channelControls}>
                <div className={styles.playbackControls}>
                  <button onClick={() => playTrack(track.id)}>▶️</button>
                  <button onClick={() => pauseTrack(track.id)}>⏸️</button>
                  <button onClick={() => stopTrack(track.id)}>⏹️</button>
                </div>
                
                <div className={styles.volumeControl}>
                  <label>Volume</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    defaultValue="0.8"
                    onChange={(e) => setTrackVolume(track.id, parseFloat(e.target.value))}
                  />
                </div>
                
                <div className={styles.panControl}>
                  <label>Pan</label>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.01"
                    defaultValue="0"
                    onChange={(e) => setTrackPan(track.id, parseFloat(e.target.value))}
                  />
                </div>
                
                <button 
                  className={styles.analyzeTrackButton}
                  onClick={() => analyzeTrack(track.id)}
                  disabled={state.isAnalyzing}
                >
                  Analyze
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderPluginRacks = () => (
    <div className={styles.pluginRacks}>
      <h3>Plugin Racks</h3>
      <div className={styles.rackContainer}>
        {state.tracks.map(track => {
          const analysis = state.analyses.get(track.id);
          return (
            <div key={track.id} className={styles.rackWrapper}>
              <PluginRack
                trackId={track.id}
                suggestions={analysis?.analysis.suggestions}
                onPluginChange={handlePluginChange}
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderWaveformView = () => (
    <div className={styles.waveformView}>
      <h3>Waveform View</h3>
      <div className={styles.waveformContainer}>
        {state.selectedTrack && (
          <div className={styles.selectedWaveform}>
            <div className={styles.waveformInfo}>
              <h4>{state.tracks.find(t => t.id === state.selectedTrack)?.name}</h4>
              <div className={styles.waveformVisualization}>
                <div className={styles.waveformBars}>
                  {Array.from({ length: 50 }, (_, i) => (
                    <div 
                      key={i} 
                      className={styles.waveformBar}
                      style={{ height: `${Math.random() * 100}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (!isEngineInitialized) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingSpinner}></div>
        <p>Initializing MixxClub Studio...</p>
      </div>
    );
  }

  return (
    <div className={styles.studio}>
      <div className={styles.studioHeader}>
        <h1>MixxClub Studio V2</h1>
        <div className={styles.studioStatus}>
          <span className={styles.statusIndicator}>●</span>
          <span>Ready</span>
        </div>
      </div>

      <div className={styles.studioLayout}>
        <div className={styles.topSection}>
          {renderTimeline()}
          {renderWaveformView()}
        </div>
        
        <div className={styles.middleSection}>
          {renderMixer()}
        </div>
        
        <div className={styles.bottomSection}>
          {renderPluginRacks()}
        </div>
      </div>

      {state.isAnalyzing && (
        <div className={styles.analysisOverlay}>
          <div className={styles.analysisProgress}>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill}
                style={{ width: `${state.analysisProgress}%` }}
              />
            </div>
            <p>Analyzing audio with AI...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Studio;
