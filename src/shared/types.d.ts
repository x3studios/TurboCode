export {};

declare global {
  type RouteName = 'oracle' | 'kaggle';
  interface TreeNode { name: string; path: string; type: 'file' | 'directory'; children?: TreeNode[] }
  interface OpenFile { path: string; content: string; originalContent: string; dirty: boolean }
  interface ChatMessage { role: 'user' | 'assistant'; content: string }
  interface TurboConfig {
    oracleUrl: string;
    oracleModel: string;
    oracleApiKey: string;
    relayUrl: string;
    relaySecret: string;
    kaggleKernelId: string;
    kaggleModel: string;
    kaggleContext: number;
    kaggleAutoReconnect: boolean;
  }
  interface GpuStatus {
    online: boolean;
    endpoint?: string;
    model?: string;
    session_id?: string;
    started_at?: number;
    stop_requested?: boolean;
    recovering?: boolean;
    recovery_attempts?: number;
    error?: string;
  }
  interface PatchFilePreview { path: string; diff: string; exists: boolean }
  interface ApprovalRequest { id: string; kind: 'write_file' | 'run_command' | 'apply_patch'; title: string; detail: string; diff?: string; filePath?: string; files?: PatchFilePreview[] }
  interface SearchResult { path: string; line: number; text: string }
  interface GitChange { path: string; status: string; staged: boolean; unstaged: boolean; untracked: boolean }
  interface GitStatus { available: boolean; root: string | null; branch: string; branches?: string[]; changes: GitChange[]; ahead: number; behind: number; clean: boolean; message?: string }
  interface AgentQueueTask { id: string; prompt: string; route: RouteName; status: 'queued' | 'running' | 'completed' | 'failed'; error?: string }
  interface TerminalStarted { sessionId: string; shell: string; cwd: string }
  interface TurboApi {
    getConfig(): Promise<TurboConfig>;
    saveConfig(config: TurboConfig): Promise<{ok: boolean; warning?: string}>;
    openWorkspace(): Promise<string | null>;
    getWorkspace(): Promise<string>;
    getTree(): Promise<TreeNode[]>;
    searchWorkspace(query: string, options?: { caseSensitive?: boolean; regex?: boolean }): Promise<SearchResult[]>;
    gitStatus(): Promise<GitStatus>;
    gitDiff(filePath?: string, staged?: boolean): Promise<{available: boolean; diff: string}>;
    gitStage(filePath: string, stage: boolean): Promise<GitStatus>;
    gitCommit(message: string): Promise<GitStatus>;
    gitSync(action: 'push' | 'pull'): Promise<GitStatus>;
    gitInit(): Promise<GitStatus>;
    gitBranches(): Promise<{branches: string[]; current: string}>;
    gitCheckout(branch: string, create?: boolean): Promise<GitStatus>;
    readFile(filePath: string): Promise<string>;
    saveFile(filePath: string, content: string, expectedContent?: string, force?: boolean): Promise<{ok: boolean; conflict?: boolean}>;
    runCommand(command: string): Promise<{stdout: string; stderr: string; code: number | null}>;
    startTerminal(): Promise<TerminalStarted>;
    writeTerminal(sessionId: string, input: string): Promise<{ok: boolean}>;
    closeTerminal(sessionId: string): Promise<{ok: boolean}>;
    onTerminalData(callback: (event: {sessionId: string; data: string}) => void): () => void;
    onTerminalExit(callback: (event: {sessionId: string; code: number | null}) => void): () => void;
    sendAgent(payload: {messages: ChatMessage[]; route: RouteName}): Promise<{content: string}>;
    onAgentActivity(callback: (message: string) => void): () => void;
    onAgentStream(callback: (event: {type: 'reset' | 'chunk'; content?: string}) => void): () => void;
    onApproval(callback: (request: ApprovalRequest) => void): () => void;
    respondApproval(id: string, approved: boolean): Promise<void>;
    testOracle(): Promise<{ok: boolean; message: string}>;
    startKaggle(): Promise<{ok: boolean; message: string}>;
    getGpuStatus(): Promise<GpuStatus>;
    stopKaggle(): Promise<{ok: boolean; message: string}>;
    revealWorkspace(): Promise<void>;
    openGuide(): Promise<string>;
  }
  interface Window { turbo: TurboApi }
}
