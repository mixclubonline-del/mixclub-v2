import React, { useState, useCallback } from 'react';
import { MixSuggestion } from '../ai/analyzer';
import styles from './rack.module.css';

export interface Plugin {
  id: string;
  name: string;
  type: 'reverb' | 'delay' | 'compressor' | 'eq';
  isActive: boolean;
  parameters: Record<string, number>;
  bypass: boolean;
}

export interface PluginSlot {
  id: string;
  plugin: Plugin | null;
  position: number;
}

interface PluginRackProps {
  trackId: string;
  suggestions?: MixSuggestion;
  onPluginChange: (trackId: string, plugins: Plugin[]) => void;
}

const PluginRack: React.FC<PluginRackProps> = ({ 
  trackId, 
  suggestions, 
  onPluginChange 
}) => {
  const [slots, setSlots] = useState<PluginSlot[]>([
    { id: 'slot-1', plugin: null, position: 1 },
    { id: 'slot-2', plugin: null, position: 2 },
    { id: 'slot-3', plugin: null, position: 3 },
    { id: 'slot-4', plugin: null, position: 4 },
  ]);
  
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const createPlugin = useCallback((type: Plugin['type'], name: string): Plugin => {
    const baseParams = {
      bypass: false,
      isActive: true,
    };

    switch (type) {
      case 'reverb':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            roomSize: suggestions?.reverb.roomSize || 0.3,
            damping: suggestions?.reverb.damping || 0.7,
            wetness: suggestions?.reverb.wetness || 0.2,
            preDelay: 0,
            highCut: 8000,
            lowCut: 20,
          }
        };
      
      case 'delay':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            time: 250,
            feedback: 0.3,
            mix: 0.2,
            highCut: 5000,
            lowCut: 100,
            sync: 0,
          }
        };
      
      case 'compressor':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            threshold: suggestions?.compression.threshold || -12,
            ratio: suggestions?.compression.ratio || 2,
            attack: suggestions?.compression.attack || 5,
            release: suggestions?.compression.release || 100,
            knee: 2,
            makeup: 0,
          }
        };
      
      case 'eq':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            lowShelfFreq: suggestions?.eq.lowShelf.frequency || 100,
            lowShelfGain: suggestions?.eq.lowShelf.gain || 0,
            midPeakFreq: suggestions?.eq.midPeak.frequency || 1000,
            midPeakGain: suggestions?.eq.midPeak.gain || 0,
            midPeakQ: suggestions?.eq.midPeak.q || 1,
            highShelfFreq: suggestions?.eq.highShelf.frequency || 5000,
            highShelfGain: suggestions?.eq.highShelf.gain || 0,
          }
        };
      
      default:
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {}
        };
    }
  }, [suggestions]);

  const addPlugin = useCallback((slotId: string, pluginType: Plugin['type']) => {
    const pluginNames = {
      reverb: 'MixxVerb',
      delay: 'MixxDelay',
      compressor: 'MixxCompressor',
      eq: 'MixxEQ'
    };

    const newPlugin = createPlugin(pluginType, pluginNames[pluginType]);
    
    setSlots(prev => prev.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: newPlugin }
        : slot
    ));

    // Notify parent component
    const updatedPlugins = slots
      .map(slot => slot.id === slotId ? { ...slot, plugin: newPlugin } : slot)
      .filter(slot => slot.plugin)
      .map(slot => slot.plugin!);
    
    onPluginChange(trackId, updatedPlugins);
  }, [slots, createPlugin, trackId, onPluginChange]);

  const removePlugin = useCallback((slotId: string) => {
    setSlots(prev => prev.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: null }
        : slot
    ));

    // Notify parent component
    const updatedPlugins = slots
      .map(slot => slot.id === slotId ? { ...slot, plugin: null } : slot)
      .filter(slot => slot.plugin)
      .map(slot => slot.plugin!);
    
    onPluginChange(trackId, updatedPlugins);
  }, [slots, trackId, onPluginChange]);

  const updatePluginParameter = useCallback((slotId: string, parameter: string, value: number) => {
    setSlots(prev => prev.map(slot => 
      slot.id === slotId && slot.plugin
        ? { 
            ...slot, 
            plugin: { 
              ...slot.plugin, 
              parameters: { 
                ...slot.plugin.parameters, 
                [parameter]: value 
              } 
            } 
          }
        : slot
    ));
  }, []);

  const togglePluginBypass = useCallback((slotId: string) => {
    setSlots(prev => prev.map(slot => 
      slot.id === slotId && slot.plugin
        ? { 
            ...slot, 
            plugin: { 
              ...slot.plugin, 
              bypass: !slot.plugin.bypass 
            } 
          }
        : slot
    ));
  }, []);

  const openPluginModal = useCallback((slotId: string) => {
    setSelectedSlot(slotId);
    setActiveModal('plugin-settings');
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setSelectedSlot(null);
  }, []);

  const applyAISuggestions = useCallback(() => {
    if (!suggestions) return;

    // Auto-load suggested plugins
    const newSlots = [...slots];
    
    // Add EQ if suggested
    if (suggestions.eq.lowShelf.gain !== 0 || suggestions.eq.midPeak.gain !== 0 || suggestions.eq.highShelf.gain !== 0) {
      const eqSlot = newSlots.find(slot => !slot.plugin);
      if (eqSlot) {
        addPlugin(eqSlot.id, 'eq');
      }
    }

    // Add Compressor if suggested
    if (suggestions.compression.ratio > 1) {
      const compSlot = newSlots.find(slot => !slot.plugin);
      if (compSlot) {
        addPlugin(compSlot.id, 'compressor');
      }
    }

    // Add Reverb if suggested
    if (suggestions.reverb.wetness > 0.1) {
      const reverbSlot = newSlots.find(slot => !slot.plugin);
      if (reverbSlot) {
        addPlugin(reverbSlot.id, 'reverb');
      }
    }
  }, [suggestions, slots, addPlugin]);

  const renderPluginSlot = (slot: PluginSlot) => (
    <div key={slot.id} className={styles['plugin-slot']}>
      <div className={styles['slot-header']}>
        <span className={styles['slot-number']}>{slot.position}</span>
        {slot.plugin && (
          <div className={styles['plugin-controls']}>
            <button 
              className={`${styles['bypass-btn']} ${slot.plugin.bypass ? styles['bypassed'] : styles['active']}`}
              onClick={() => togglePluginBypass(slot.id)}
              title={slot.plugin.bypass ? 'Enable' : 'Bypass'}
            >
              {slot.plugin.bypass ? 'BYP' : 'ON'}
            </button>
            <button 
              className={styles['settings-btn']}
              onClick={() => openPluginModal(slot.id)}
              title="Settings"
            >
              ⚙️
            </button>
            <button 
              className={styles['remove-btn']}
              onClick={() => removePlugin(slot.id)}
              title="Remove"
            >
              ✕
            </button>
          </div>
        )}
      </div>
      
      <div className={styles['slot-content']}>
        {slot.plugin ? (
          <div className={styles['plugin-info']}>
            <div className={styles['plugin-name']}>{slot.plugin.name}</div>
            <div className={styles['plugin-type']}>{slot.plugin.type}</div>
            <div className={`${styles['plugin-status']} ${slot.plugin.bypass ? styles['bypassed'] : styles['active']}`}>
              {slot.plugin.bypass ? 'BYPASSED' : 'ACTIVE'}
            </div>
          </div>
        ) : (
          <div className={styles['empty-slot']}>
            <div className={styles['add-plugin-menu']}>
              <button 
                className={styles['add-plugin-btn']}
                onClick={() => addPlugin(slot.id, 'eq')}
                title="Add EQ"
              >
                EQ
              </button>
              <button 
                className={styles['add-plugin-btn']}
                onClick={() => addPlugin(slot.id, 'compressor')}
                title="Add Compressor"
              >
                COMP
              </button>
              <button 
                className={styles['add-plugin-btn']}
                onClick={() => addPlugin(slot.id, 'reverb')}
                title="Add Reverb"
              >
                REVERB
              </button>
              <button 
                className={styles['add-plugin-btn']}
                onClick={() => addPlugin(slot.id, 'delay')}
                title="Add Delay"
              >
                DELAY
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderPluginModal = () => {
    if (!activeModal || !selectedSlot) return null;
    
    const slot = slots.find(s => s.id === selectedSlot);
    const plugin = slot?.plugin;
    
    if (!plugin) return null;

    return (
      <div className={styles['modal-overlay']} onClick={closeModal}>
        <div className={styles['modal-content']} onClick={e => e.stopPropagation()}>
          <div className={styles['modal-header']}>
            <h3>{plugin.name} Settings</h3>
            <button className={styles['close-btn']} onClick={closeModal}>✕</button>
          </div>
          
          <div className={styles['modal-body']}>
            <div className={styles['plugin-parameters']}>
              {Object.entries(plugin.parameters).map(([param, value]) => (
                <div key={param} className={styles['parameter-control']}>
                  <label>{param}</label>
                  <input
                    type="range"
                    min={getParameterMin(param)}
                    max={getParameterMax(param)}
                    step={getParameterStep(param)}
                    value={value}
                    onChange={(e) => updatePluginParameter(selectedSlot, param, parseFloat(e.target.value))}
                  />
                  <span className={styles['parameter-value']}>{value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getParameterMin = (param: string): number => {
    const mins: Record<string, number> = {
      roomSize: 0, damping: 0, wetness: 0, preDelay: 0,
      time: 1, feedback: 0, mix: 0, highCut: 20, lowCut: 20,
      threshold: -60, ratio: 1, attack: 0.1, release: 1, knee: 0, makeup: 0,
      lowShelfFreq: 20, lowShelfGain: -20, midPeakFreq: 20, midPeakGain: -20, 
      midPeakQ: 0.1, highShelfFreq: 20, highShelfGain: -20
    };
    return mins[param] || 0;
  };

  const getParameterMax = (param: string): number => {
    const maxs: Record<string, number> = {
      roomSize: 1, damping: 1, wetness: 1, preDelay: 200,
      time: 2000, feedback: 0.95, mix: 1, highCut: 20000, lowCut: 20000,
      threshold: 0, ratio: 20, attack: 100, release: 1000, knee: 10, makeup: 20,
      lowShelfFreq: 20000, lowShelfGain: 20, midPeakFreq: 20000, midPeakGain: 20,
      midPeakQ: 10, highShelfFreq: 20000, highShelfGain: 20
    };
    return maxs[param] || 100;
  };

  const getParameterStep = (param: string): number => {
    const steps: Record<string, number> = {
      roomSize: 0.01, damping: 0.01, wetness: 0.01, preDelay: 1,
      time: 1, feedback: 0.01, mix: 0.01, highCut: 1, lowCut: 1,
      threshold: 0.1, ratio: 0.1, attack: 0.1, release: 1, knee: 0.1, makeup: 0.1,
      lowShelfFreq: 1, lowShelfGain: 0.1, midPeakFreq: 1, midPeakGain: 0.1,
      midPeakQ: 0.01, highShelfFreq: 1, highShelfGain: 0.1
    };
    return steps[param] || 0.01;
  };

  return (
    <div className={styles['plugin-rack']}>
      <div className={styles['rack-header']}>
        <h3>Plugin Rack - Track {trackId}</h3>
        {suggestions && (
          <button 
            className={styles['ai-suggestions-btn']}
            onClick={applyAISuggestions}
            title="Apply AI Suggestions"
          >
            🤖 Apply AI
          </button>
        )}
      </div>
      
      <div className={styles['rack-slots']}>
        {slots.map(renderPluginSlot)}
      </div>
      
      {renderPluginModal()}
    </div>
  );
};

export default PluginRack;
