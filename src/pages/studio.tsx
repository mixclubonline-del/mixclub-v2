import React from 'react';
import Layout from '../components/Layout';

const Studio: React.FC = () => {
  return (
    <Layout fullScreen title="MixxClub Studio">
      <div className="min-h-screen bg-studio-gradient">
        {/* Studio Header */}
        <div className="glass-panel border-b border-studio-border">
          <div className="container-studio py-6">
            <div className="flex justify-between items-center">
              <h1 className="heading-secondary gradient-text">
                MixxClub Studio V2
              </h1>
              <div className="flex items-center gap-3">
                <div className="pulse-dot"></div>
                <span className="text-studio-textSecondary">Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Studio Layout */}
        <div className="container-studio py-8 space-y-8">
          {/* Timeline Section */}
          <div className="glass-panel p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-studio-border">
              <h3 className="heading-tertiary">Timeline</h3>
              <div className="flex gap-3">
                <button className="w-10 h-10 glass-panel border border-studio-border rounded-lg flex items-center justify-center hover:bg-glass-medium transition-all duration-300 hover:-translate-y-1">
                  ▶️
                </button>
                <button className="w-10 h-10 glass-panel border border-studio-border rounded-lg flex items-center justify-center hover:bg-glass-medium transition-all duration-300 hover:-translate-y-1">
                  ⏸️
                </button>
                <button className="w-10 h-10 glass-panel border border-studio-border rounded-lg flex items-center justify-center hover:bg-glass-medium transition-all duration-300 hover:-translate-y-1">
                  ⏹️
                </button>
              </div>
            </div>
            <div className="space-y-4">
              <div className="glass-panel-dark p-4 rounded-lg border border-studio-border">
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-studio-text min-w-[80px]">Vocals</div>
                  <div className="flex-1 h-16 glass-panel rounded-lg flex items-center justify-center">
                    <span className="text-studio-textSecondary text-sm">30.0s</span>
                  </div>
                </div>
              </div>
              <div className="glass-panel-dark p-4 rounded-lg border border-studio-border">
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-studio-text min-w-[80px]">Drums</div>
                  <div className="flex-1 h-16 glass-panel rounded-lg flex items-center justify-center">
                    <span className="text-studio-textSecondary text-sm">30.0s</span>
                  </div>
                </div>
              </div>
              <div className="glass-panel-dark p-4 rounded-lg border border-studio-border">
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-studio-text min-w-[80px]">Bass</div>
                  <div className="flex-1 h-16 glass-panel rounded-lg flex items-center justify-center">
                    <span className="text-studio-textSecondary text-sm">30.0s</span>
                  </div>
                </div>
              </div>
              <div className="glass-panel-dark p-4 rounded-lg border border-studio-border">
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-studio-text min-w-[80px]">Melody</div>
                  <div className="flex-1 h-16 glass-panel rounded-lg flex items-center justify-center">
                    <span className="text-studio-textSecondary text-sm">30.0s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mixer Section */}
          <div className="glass-panel p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-studio-border">
              <h3 className="heading-tertiary">Mixer</h3>
              <button className="btn-accent">
                🤖 Analyze All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {['Vocals', 'Drums', 'Bass', 'Melody'].map((trackName, index) => (
                <div key={index} className="glass-panel-dark p-4 rounded-lg border border-studio-border hover:bg-glass-light transition-all duration-300">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-semibold text-studio-text">{trackName}</span>
                    <span className="bg-primary-500/20 text-primary-400 px-2 py-1 rounded text-xs font-medium uppercase">
                      {trackName.toLowerCase()}
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex gap-2 justify-center">
                      <button className="w-8 h-8 glass-panel border border-studio-border rounded flex items-center justify-center hover:bg-glass-medium transition-all duration-200 hover:scale-110">
                        ▶️
                      </button>
                      <button className="w-8 h-8 glass-panel border border-studio-border rounded flex items-center justify-center hover:bg-glass-medium transition-all duration-200 hover:scale-110">
                        ⏸️
                      </button>
                      <button className="w-8 h-8 glass-panel border border-studio-border rounded flex items-center justify-center hover:bg-glass-medium transition-all duration-200 hover:scale-110">
                        ⏹️
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs text-studio-textSecondary font-medium">Volume</label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        defaultValue="0.8"
                        className="slider-glass"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs text-studio-textSecondary font-medium">Pan</label>
                      <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.01"
                        defaultValue="0"
                        className="slider-glass"
                      />
                    </div>
                    
                    <button className="w-full bg-primary-500/20 border border-primary-500/40 text-primary-400 py-2 px-3 rounded text-sm font-medium hover:bg-primary-500/30 transition-all duration-200 hover:-translate-y-0.5">
                      Analyze
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Plugin Racks Section */}
          <div className="glass-panel p-6">
            <h3 className="heading-tertiary mb-6">Plugin Racks</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {['Vocals', 'Drums', 'Bass', 'Melody'].map((trackName, index) => (
                <div key={index} className="glass-panel-dark p-4 rounded-lg border border-studio-border">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-studio-text">Track: {trackName}</h4>
                    <button className="btn-accent text-sm px-3 py-1">
                      Apply AI Suggestions
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2, 3, 4].map((slotNum) => (
                      <div key={slotNum} className="glass-panel p-3 rounded-lg border border-studio-border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs text-studio-textSecondary">Slot {slotNum}</span>
                          <div className="flex gap-1">
                            <button className="w-6 h-6 bg-green-500/20 text-green-400 border border-green-500/40 rounded text-xs">
                              A
                            </button>
                            <button className="w-6 h-6 bg-primary-500/20 text-primary-400 border border-primary-500/40 rounded text-xs hover:bg-primary-500/30 transition-all duration-200">
                              ⚙️
                            </button>
                            <button className="w-6 h-6 bg-red-500/20 text-red-400 border border-red-500/40 rounded text-xs hover:bg-red-500/30 transition-all duration-200">
                              ×
                            </button>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-studio-text">
                            Reverb
                          </div>
                          <div className="text-xs text-studio-textSecondary">
                            reverb
                          </div>
                          <div className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400">
                            Active
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Waveform View Section */}
          <div className="glass-panel p-6">
            <h3 className="heading-tertiary mb-6">Waveform View</h3>
            <div className="h-48 flex items-center justify-center">
              <div className="w-full text-center">
                <h4 className="text-studio-text mb-4">Vocals</h4>
                <div className="glass-panel-dark rounded-lg p-5">
                  <div className="flex items-end justify-center gap-1 h-20">
                    {Array.from({ length: 50 }, (_, i) => (
                      <div 
                        key={i} 
                        className="w-1 bg-accent-gradient rounded-sm transition-all duration-300 hover:bg-gradient-to-t hover:from-primary-500 hover:to-accent-500"
                        style={{ height: `${Math.random() * 100}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Studio;
