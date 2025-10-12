import React, { useState, useCallback } from 'react';
import { MixSuggestion } from '../ai/analyzer';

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
            roomSize: 0.5,
            damping: 0.5,
            wetLevel: 0.3,
            dryLevel: 0.7,
          },
        };
      case 'delay':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            delayTime: 0.25,
            feedback: 0.3,
            wetLevel: 0.2,
            dryLevel: 0.8,
          },
        };
      case 'compressor':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            threshold: -20,
            ratio: 4,
            attack: 0.003,
            release: 0.1,
          },
        };
      case 'eq':
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {
            lowGain: 0,
            midGain: 0,
            highGain: 0,
            lowFreq: 80,
            highFreq: 8000,
          },
        };
      default:
        return {
          id: `${type}-${Date.now()}`,
          name,
          type,
          ...baseParams,
          parameters: {},
        };
    }
  }, []);

  const addPlugin = useCallback((slotId: string, type: Plugin['type']) => {
    const pluginNames = {
      reverb: 'Reverb',
      delay: 'Delay',
      compressor: 'Compressor',
      eq: 'EQ',
    };

    const newPlugin = createPlugin(type, pluginNames[type]);
    
    setSlots(prev => prev.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: newPlugin }
        : slot
    ));

    // Notify parent of plugin changes
    const updatedSlots = slots.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: newPlugin }
        : slot
    );
    const plugins = updatedSlots
      .filter(slot => slot.plugin)
      .map(slot => slot.plugin!);
    
    onPluginChange(trackId, plugins);
  }, [slots, createPlugin, trackId, onPluginChange]);

  const removePlugin = useCallback((slotId: string) => {
    setSlots(prev => prev.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: null }
        : slot
    ));

    // Notify parent of plugin changes
    const updatedSlots = slots.map(slot => 
      slot.id === slotId 
        ? { ...slot, plugin: null }
        : slot
    );
    const plugins = updatedSlots
      .filter(slot => slot.plugin)
      .map(slot => slot.plugin!);
    
    onPluginChange(trackId, plugins);
  }, [slots, trackId, onPluginChange]);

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

    // Apply AI suggestions to empty slots based on the MixSuggestion interface
    const availableSlots = slots.filter(slot => !slot.plugin);
    
    // Add plugins based on suggestions
    if (availableSlots[0] && suggestions.eq) {
      addPlugin(availableSlots[0].id, 'eq');
    }
    if (availableSlots[1] && suggestions.compression) {
      addPlugin(availableSlots[1].id, 'compressor');
    }
    if (availableSlots[2] && suggestions.reverb) {
      addPlugin(availableSlots[2].id, 'reverb');
    }
    if (availableSlots[3]) {
      addPlugin(availableSlots[3].id, 'delay');
    }
  }, [suggestions, slots, addPlugin]);

  const selectedPlugin = selectedSlot ? slots.find(s => s.id === selectedSlot)?.plugin : null;

  return (
    <div className="glass-panel-dark p-4 rounded-lg border border-studio-border">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold text-studio-text">Track: {trackId}</h4>
        {suggestions && (
          <button 
            onClick={applyAISuggestions}
            className="btn-accent text-sm px-3 py-1"
          >
            Apply AI Suggestions
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {slots.map(slot => (
          <div key={slot.id} className="glass-panel p-3 rounded-lg border border-studio-border">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-studio-textSecondary">Slot {slot.position}</span>
              <div className="flex gap-1">
                {slot.plugin && (
                  <>
                    <button
                      onClick={() => togglePluginBypass(slot.id)}
                      className={`w-6 h-6 rounded text-xs font-bold transition-all duration-200 ${
                        slot.plugin.bypass 
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40' 
                          : 'bg-green-500/20 text-green-400 border border-green-500/40'
                      }`}
                    >
                      {slot.plugin.bypass ? 'B' : 'A'}
                    </button>
                    <button
                      onClick={() => openPluginModal(slot.id)}
                      className="w-6 h-6 bg-primary-500/20 text-primary-400 border border-primary-500/40 rounded text-xs hover:bg-primary-500/30 transition-all duration-200"
                    >
                      ⚙️
                    </button>
                    <button
                      onClick={() => removePlugin(slot.id)}
                      className="w-6 h-6 bg-red-500/20 text-red-400 border border-red-500/40 rounded text-xs hover:bg-red-500/30 transition-all duration-200"
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {slot.plugin ? (
              <div className="space-y-2">
                <div className="text-sm font-medium text-studio-text">
                  {slot.plugin.name}
                </div>
                <div className="text-xs text-studio-textSecondary">
                  {slot.plugin.type}
                </div>
                <div className={`text-xs px-2 py-1 rounded ${
                  slot.plugin.isActive 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {slot.plugin.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-studio-textSecondary text-sm text-center py-4">
                  Empty Slot
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {['reverb', 'delay', 'compressor', 'eq'].map(type => (
                    <button
                      key={type}
                      onClick={() => addPlugin(slot.id, type as Plugin['type'])}
                      className="text-xs bg-glass-light hover:bg-glass-medium border border-studio-border rounded px-2 py-1 transition-all duration-200 hover:scale-105"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Plugin Settings Modal */}
      {activeModal === 'plugin-settings' && selectedPlugin && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-panel-dark p-6 rounded-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-tertiary">{selectedPlugin.name} Settings</h3>
              <button
                onClick={closeModal}
                className="w-8 h-8 bg-red-500/20 text-red-400 border border-red-500/40 rounded flex items-center justify-center hover:bg-red-500/30 transition-all duration-200"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              {Object.entries(selectedPlugin.parameters).map(([param, value]) => (
                <div key={param} className="space-y-2">
                  <label className="text-sm text-studio-textSecondary capitalize">
                    {param.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={value}
                    className="slider-glass"
                    onChange={(e) => updatePluginParameter(selectedSlot!, param, parseFloat(e.target.value))}
                  />
                  <div className="text-xs text-studio-textSecondary text-right">
                    {value.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => togglePluginBypass(selectedSlot!)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                  selectedPlugin.bypass 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30' 
                    : 'bg-green-500/20 text-green-400 border border-green-500/40 hover:bg-green-500/30'
                }`}
              >
                {selectedPlugin.bypass ? 'Enable' : 'Bypass'}
              </button>
              <button
                onClick={closeModal}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PluginRack;
