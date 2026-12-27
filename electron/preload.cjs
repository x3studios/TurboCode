const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('turbo', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (config) => ipcRenderer.invoke('config:save', config),
  openWorkspace: () => ipcRenderer.invoke('workspace:open'),
  getWorkspace: () => ipcRenderer.invoke('workspace:get'),
  getTree: () => ipcRenderer.invoke('workspace:tree'),
  searchWorkspace: (query, options) => ipcRenderer.invoke('workspace:search', query, options),
  gitStatus: () => ipcRenderer.invoke('git:status'),
  gitDiff: (filePath, staged) => ipcRenderer.invoke('git:diff', filePath, staged),
  gitStage: (filePath, stage) => ipcRenderer.invoke('git:stage', filePath, stage),
  gitCommit: (message) => ipcRenderer.invoke('git:commit', message),
  gitSync: (action) => ipcRenderer.invoke('git:sync', action),
  gitInit: () => ipcRenderer.invoke('git:init'),
  gitBranches: () => ipcRenderer.invoke('git:branches'),
  gitCheckout: (branch, create) => ipcRenderer.invoke('git:checkout', branch, create),
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath),
  saveFile: (filePath, content, expectedContent, force) => ipcRenderer.invoke('file:save', filePath, content, expectedContent, force),
  runCommand: (command) => ipcRenderer.invoke('terminal:run', command),
  startTerminal: () => ipcRenderer.invoke('terminal:start'),
  writeTerminal: (sessionId, input) => ipcRenderer.invoke('terminal:write', sessionId, input),
  closeTerminal: (sessionId) => ipcRenderer.invoke('terminal:close', sessionId),
  onTerminalData: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('terminal:data', handler);
    return () => ipcRenderer.removeListener('terminal:data', handler);
  },
  onTerminalExit: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('terminal:exit', handler);
    return () => ipcRenderer.removeListener('terminal:exit', handler);
  },
  sendAgent: (payload) => ipcRenderer.invoke('agent:send', payload),
  onAgentStream: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('agent:stream', handler);
    return () => ipcRenderer.removeListener('agent:stream', handler);
  },
  onAgentActivity: (callback) => {
    const handler = (_event, message) => callback(message);
    ipcRenderer.on('agent:activity', handler);
    return () => ipcRenderer.removeListener('agent:activity', handler);
  },
  onApproval: (callback) => {
    const handler = (_event, request) => callback(request);
    ipcRenderer.on('agent:approval', handler);
    return () => ipcRenderer.removeListener('agent:approval', handler);
  },
  respondApproval: (id, approved) => ipcRenderer.invoke('agent:approval-response', id, approved),
  testOracle: () => ipcRenderer.invoke('oracle:test'),
  startKaggle: () => ipcRenderer.invoke('kaggle:start'),
  getGpuStatus: () => ipcRenderer.invoke('kaggle:status'),
  stopKaggle: () => ipcRenderer.invoke('kaggle:stop'),
  revealWorkspace: () => ipcRenderer.invoke('workspace:reveal'),
  openGuide: () => ipcRenderer.invoke('help:open-guide')
});
