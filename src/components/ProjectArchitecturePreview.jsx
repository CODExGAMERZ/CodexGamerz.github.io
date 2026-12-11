const ARCHITECTURE_DIAGRAMS = {
  homogenous: {
    caption: 'Agentic CLI Pipeline · 4 Parsers · 11 Tools',
    nodes: [
      { label: 'Ink TUI', sub: '60 FPS' },
      { label: '4-Format Parser', sub: 'XML / JSON' },
      { label: 'AES-256 Vault', sub: '11 Tools + MCP' },
      { label: '10 Providers', sub: 'Local & Cloud' },
    ],
  },
  autocomplete: {
    caption: '33.6M Decoder-Only Transformer Architecture',
    nodes: [
      { label: '402M Tokens', sub: 'Py / C / Java' },
      { label: '8K BPE', sub: 'Custom Vocab' },
      { label: '8-Layer GPT', sub: 'KV-Cached' },
      { label: 'IDE Inline', sub: 'Low Latency' },
    ],
  },
  sentinelrag: {
    caption: 'Local Hybrid Retrieval + LangGraph Loop',
    nodes: [
      { label: '500ms Watcher', sub: 'Obsidian MD' },
      { label: 'Qdrant + SQLite', sub: 'Vector + Graph' },
      { label: 'RRF Fusion', sub: 'Ranked Context' },
      { label: 'LangGraph', sub: 'Local Ollama' },
    ],
  },
  logicscope: {
    caption: 'Offline AST-to-Diagram Engine (WASM)',
    nodes: [
      { label: 'Live Editor', sub: 'Py / JS' },
      { label: 'Tree-sitter', sub: 'WASM Parser' },
      { label: 'AST Analyzer', sub: 'Call & Class' },
      { label: '3 Live Views', sub: 'Flow / UML / Tree' },
    ],
  },
  aitutor: {
    caption: '5-Layer Alignment & 4GB Quantization',
    nodes: [
      { label: '19 Datasets', sub: 'MinHash Dedup' },
      { label: 'Unsloth SFT', sub: '480K Samples' },
      { label: '3-Phase DPO', sub: '15K Pairs' },
      { label: 'GGUF Q3–Q5', sub: '4 GB VRAM' },
    ],
  },
  keycode: {
    caption: 'Zero-Cloud Fill-in-the-Middle IDE Loop',
    nodes: [
      { label: 'Code-OSS', sub: 'Cursor Context' },
      { label: '300ms Gate', sub: 'Cancel Stale' },
      { label: 'FIM Builder', sub: 'Qwen / DeepSeek' },
      { label: 'Local Ollama', sub: 'Ghost Text' },
    ],
  },
  jarvisrag: {
    caption: 'SHA-256 Incremental FAISS Pipeline',
    nodes: [
      { label: 'SHA-256 Sync', sub: 'Skip Unchanged' },
      { label: 'FAISS Index', sub: 'Top-4 Chunks' },
      { label: '13 Endpoints', sub: 'FastAPI' },
      { label: '4-Page UI', sub: 'MathJax + Cite' },
    ],
  },
  voltc: {
    caption: 'Integrated Native C/C++ Compile-Debug Loop',
    nodes: [
      { label: 'Monaco + LSP', sub: 'clangd' },
      { label: 'GCC Runner', sub: 'Plain-English' },
      { label: 'PTY Terminal', sub: 'FastAPI' },
      { label: 'Stack View', sub: 'Live Memory' },
    ],
  },
};

export default function ProjectArchitecturePreview({ diagramKey }) {
  const diagram = ARCHITECTURE_DIAGRAMS[diagramKey];
  if (!diagram) return null;

  return (
    <div className="mb-4 rounded-xl border border-white/10 bg-[#050508]/90 p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
          {diagram.caption}
        </span>
        <span className="inline-flex items-center gap-1 text-[9px] font-mono text-brand-red uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
          Pipeline
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 items-center relative">
        {diagram.nodes.map((node, idx) => (
          <div key={node.label} className="relative flex items-center">
            <div className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-center hover:border-brand-red/50 transition-colors">
              <div className="text-[10px] font-mono font-semibold text-white truncate">
                {node.label}
              </div>
              <div className="text-[9px] font-mono text-neutral-500 truncate mt-0.5">
                {node.sub}
              </div>
            </div>
            {idx < diagram.nodes.length - 1 && (
              <svg
                className="w-2.5 h-3 flex-shrink-0 -mx-0.5 text-brand-red/70"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1 6H10M10 6L6.5 2.5M10 6L6.5 9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
