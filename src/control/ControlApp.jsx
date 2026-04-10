import { useState, useEffect } from 'react';

function ControlApp() {
  const [script, setScript] = useState('');
  const [settings, setSettings] = useState({
    speed: 4,
    fontSize: 16,
    textColor: '#FFFFFF',
    bgColor: '#000000',
    mirrorMode: false,
    notchMode: true
  });
  const [activeTab, setActiveTab] = useState('script');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isNotchHidden, setIsNotchHidden] = useState(false);

  useEffect(() => {
    // Load initial values from main process store
    window.electronAPI?.getStoreValue('script').then(s => {
      if (s) setScript(s.content);
    }).catch(console.error);
    
    window.electronAPI?.getStoreValue('settings').then(s => {
      if (s) setSettings(s);
    }).catch(console.error);

    // Listen for sync events from shortcut or notch
    window.electronAPI?.onToggleHide((val) => setIsNotchHidden(val));
    window.electronAPI?.onPlay(() => setIsPlaying(true));
    window.electronAPI?.onPause(() => setIsPlaying(false));
  }, []);

  // Update script wrapper
  const handleScriptChange = (e) => {
    const val = e.target.value;
    setScript(val);
    window.electronAPI?.setStoreValue('script', { content: val, lastUpdated: new Date().toISOString() });
    window.electronAPI?.updateScript(val);
  };

  // Update settings wrapper
  const handleSettingChange = (key, val) => {
    const newSettings = { ...settings, [key]: val };
    setSettings(newSettings);
    window.electronAPI?.setStoreValue('settings', newSettings);
    window.electronAPI?.updateSettings(newSettings);
  };

  // Controls
  const togglePlay = () => {
    if (isPlaying) {
      window.electronAPI?.pause();
      setIsPlaying(false);
    } else {
      window.electronAPI?.play();
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    window.electronAPI?.reset();
  };

  const toggleHide = () => {
    if (isNotchHidden) {
      window.electronAPI?.show();
      setIsNotchHidden(false);
    } else {
      window.electronAPI?.hide();
      setIsNotchHidden(true);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col font-sans text-gray-800" style={{ WebkitAppRegion: 'drag', background: 'transparent' }}>
      {/* Title Bar Area (Draggable) */}
      <div className="h-10 w-full flex items-center justify-center border-b border-gray-200/50">
        <span className="text-sm font-medium text-gray-500">NotchPrompter Control</span>
      </div>

      {/* Main App content (Non-draggable) */}
      <div className="flex-1 flex flex-col pt-2" style={{ WebkitAppRegion: 'no-drag' }}>
        
        {/* Toolbar */}
        <div className="px-6 py-4 flex flex-row items-center justify-between border-b border-gray-200/50">
          <div className="flex space-x-2">
            <button onClick={togglePlay} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${isPlaying ? 'bg-gray-200 text-gray-800' : 'bg-blue-500 text-white'}`}>
              {isPlaying ? 'Pause (⌘⇧P)' : 'Play (⌘⇧P)'}
            </button>
            <button onClick={handleReset} className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 rounded-full text-sm font-medium text-gray-800 transition-colors">
              Reset (⌘⇧R)
            </button>
            <button onClick={toggleHide} className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 rounded-full text-sm font-medium text-gray-800 transition-colors">
              {isNotchHidden ? 'Show Notch' : 'Hide (⌘⇧H)'}
            </button>
          </div>

          <div className="flex bg-gray-200 p-1 rounded-full">
            <button onClick={() => setActiveTab('script')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeTab === 'script' ? 'bg-white shadow-sm' : 'text-gray-600'}`}>Script</button>
            <button onClick={() => setActiveTab('settings')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-white shadow-sm' : 'text-gray-600'}`}>Settings</button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'script' ? (
            <textarea
              className="w-full h-full min-h-[400px] p-4 bg-white/50 border border-gray-200/50 rounded-xl focus:outline-none resize-none font-sans text-base"
              placeholder="Enter your script here..."
              value={script}
              onChange={handleScriptChange}
            />
          ) : (
            <div className="space-y-6">
              {/* Settings UI */}
              <div>
                <label className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                  <span>Scroll Speed</span> <span>{settings.speed}</span>
                </label>
                <input type="range" min="1" max="10" value={settings.speed} onChange={(e) => handleSettingChange('speed', parseInt(e.target.value))} className="w-full" />
              </div>
              
              <div>
                <label className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                  <span>Font Size</span> <span>{settings.fontSize}px</span>
                </label>
                <input type="range" min="14" max="32" value={settings.fontSize} onChange={(e) => handleSettingChange('fontSize', parseInt(e.target.value))} className="w-full" />
              </div>

              <div className="flex space-x-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                  <input type="color" value={settings.textColor} onChange={(e) => handleSettingChange('textColor', e.target.value)} className="w-8 h-8 rounded" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notch BG</label>
                  <input type="color" value={settings.bgColor} onChange={(e) => handleSettingChange('bgColor', e.target.value)} className="w-8 h-8 rounded" />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200/50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Mirror Mode</p>
                  <p className="text-xs text-gray-500">Flip horizontally for reflection</p>
                </div>
                <input type="checkbox" checked={settings.mirrorMode} onChange={(e) => handleSettingChange('mirrorMode', e.target.checked)} className="w-4 h-4" />
              </div>

              <div className="pt-4 border-t border-gray-200/50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Notch Mode</p>
                  <p className="text-xs text-gray-500">Toggle between tight notch alignment and floating pill</p>
                </div>
                <input type="checkbox" checked={settings.notchMode} onChange={(e) => handleSettingChange('notchMode', e.target.checked)} className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ControlApp;
