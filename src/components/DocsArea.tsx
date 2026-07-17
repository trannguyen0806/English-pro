import React, { useState } from 'react';
import { systemArchitectureDoc, securityAuthDoc, gamifiedLeaderboardDoc, DocSection } from '../utils/docs';
import { ShieldCheck, Server, Trophy, Copy, Check, Terminal } from 'lucide-react';

export const DocsArea: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sync' | 'auth' | 'leaderboard'>('leaderboard');
  const [copied, setCopied] = useState(false);

  const activeDoc: DocSection = 
    activeTab === 'sync' 
      ? systemArchitectureDoc 
      : activeTab === 'auth' 
        ? securityAuthDoc 
        : gamifiedLeaderboardDoc;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeDoc.contentMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full justify-between" id="docs-area-container">
      {/* Docs Header */}
      <div className="flex flex-col gap-4 pb-4 border-b border-white/5 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              {activeTab === 'sync' ? (
                <Server className="h-6 w-6 text-emerald-400" />
              ) : activeTab === 'auth' ? (
                <ShieldCheck className="h-6 w-6 text-teal-400" />
              ) : (
                <Trophy className="h-6 w-6 text-yellow-400 animate-bounce" />
              )}
              {activeDoc.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium italic">
              ✨ {activeDoc.subtitle}
            </p>
          </div>

          {/* Doc Switcher Tab Controls */}
          <div className="flex items-center gap-2 p-1 bg-slate-950/40 dark:bg-slate-950/60 rounded-xl border border-white/5 self-start">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-250 cursor-pointer ${
                activeTab === 'leaderboard'
                  ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-bold'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Leaderboard System
            </button>
            <button
              onClick={() => setActiveTab('sync')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-250 cursor-pointer ${
                activeTab === 'sync'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Backup & Sync
            </button>
            <button
              onClick={() => setActiveTab('auth')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-250 cursor-pointer ${
                activeTab === 'auth'
                  ? 'bg-teal-500/10 border border-teal-500/20 text-teal-400 font-bold'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Secure Auth
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Features Mock / Architecture Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {activeTab === 'sync' ? (
            <>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase tracking-wider">Authentication</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">JWT + Redis RTR</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase tracking-wider">Sync Mechanism</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Hybrid REST/WS</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase tracking-wider">Conflicts</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">LWW-CRDT Set</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase tracking-wider">Cloud DB</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">PostgreSQL Snapshot</span>
              </div>
            </>
          ) : activeTab === 'auth' ? (
            <>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-teal-400 font-semibold uppercase tracking-wider">Encryption</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Argon2id Adaptive</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-teal-400 font-semibold uppercase tracking-wider">Authorization</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Granular RBAC</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-teal-400 font-semibold uppercase tracking-wider">Multi-Factor</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">TOTP Authenticator</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-teal-400 font-semibold uppercase tracking-wider">Attack Defense</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">RTR + Replay Block</span>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-yellow-400 font-semibold uppercase tracking-wider">Sắp xếp</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Redis ZSET (O(log N))</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-yellow-400 font-semibold uppercase tracking-wider">Đồng điểm</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Compound Score</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-yellow-400 font-semibold uppercase tracking-wider">Chu kỳ Reset</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Cron 00:00 Ngày 1</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-yellow-400 font-semibold uppercase tracking-wider">Chống gian lận</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Server Verify Nonce</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Docs Body - Custom Styled Rich Document Reader */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 max-h-[380px] md:max-h-[440px] text-slate-300">
        <div className="glass-panel bg-slate-950/30 dark:bg-slate-950/50 p-5 rounded-2xl border border-white/5 font-sans leading-relaxed text-sm text-slate-600 dark:text-slate-300">
          
          {/* Custom parser / renderer to ensure visual excellence and clear styling */}
          <div className="space-y-6">
            {activeDoc.contentMarkdown.split('\n\n').map((block, idx) => {
              const trimmed = block.trim();
              if (!trimmed) return null;

              // Headers: ## or ###
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={idx} className="text-base md:text-lg font-bold text-emerald-400 border-b border-white/5 pb-1 mt-6 first:mt-0 uppercase tracking-wide flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-emerald-400/70" />
                    {trimmed.replace('## ', '')}
                  </h3>
                );
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={idx} className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 mt-4">
                    {trimmed.replace('### ', '')}
                  </h4>
                );
              }

              // Code block
              if (trimmed.startsWith('```')) {
                const lines = trimmed.split('\n');
                const language = lines[0].replace('```', '').trim() || 'code';
                const codeContent = lines.slice(1, -1).join('\n');
                return (
                  <div key={idx} className="my-4 rounded-xl overflow-hidden border border-white/5 shadow-inner">
                    <div className="bg-slate-900/90 px-4 py-2 flex justify-between items-center text-[10px] font-mono text-slate-400 border-b border-white/5 select-none">
                      <span className="uppercase">{language}</span>
                      <span>Config File</span>
                    </div>
                    <pre className="bg-slate-950/90 p-4 overflow-x-auto text-xs font-mono text-teal-300 leading-normal">
                      <code>{codeContent}</code>
                    </pre>
                  </div>
                );
              }

              // Lists
              if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
                return (
                  <ul key={idx} className="space-y-2.5 my-2 pl-4 list-disc marker:text-emerald-400">
                    {trimmed.split('\n').map((li, lIdx) => {
                      const cleanLi = li.replace(/^[\s*-]+/, '').trim();
                      
                      // Handle inline highlights e.g. **Bold:**
                      if (cleanLi.includes('**')) {
                        const parts = cleanLi.split('**');
                        return (
                          <li key={lIdx} className="text-slate-600 dark:text-slate-300">
                            <span className="font-bold text-slate-800 dark:text-slate-100">{parts[1]}</span>
                            {parts.slice(2).join('')}
                          </li>
                        );
                      }

                      return <li key={lIdx} className="text-slate-600 dark:text-slate-300">{cleanLi}</li>;
                    })}
                  </ul>
                );
              }

              // Ordered list
              if (/^\d+\./.test(trimmed)) {
                return (
                  <ol key={idx} className="space-y-2.5 my-2 pl-4 list-decimal marker:text-emerald-400">
                    {trimmed.split('\n').map((li, lIdx) => {
                      const cleanLi = li.replace(/^\s*\d+\.\s*/, '').trim();
                      if (cleanLi.includes('**')) {
                        const parts = cleanLi.split('**');
                        return (
                          <li key={lIdx} className="text-slate-600 dark:text-slate-300">
                            <span className="font-bold text-slate-800 dark:text-slate-100">{parts[1]}</span>
                            {parts.slice(2).join('')}
                          </li>
                        );
                      }
                      return <li key={lIdx} className="text-slate-600 dark:text-slate-300">{cleanLi}</li>;
                    })}
                  </ol>
                );
              }

              // Table Markdown parser (for simple tables)
              if (trimmed.startsWith('|')) {
                const rows = trimmed.split('\n').filter(r => r.trim());
                if (rows.length > 2) {
                  const headers = rows[0].split('|').map(h => h.trim()).filter(Boolean);
                  const dataRows = rows.slice(2).map(row => row.split('|').map(cell => cell.trim()).filter(Boolean));
                  
                  return (
                    <div key={idx} className="overflow-x-auto my-4 rounded-xl border border-white/5">
                      <table className="w-full text-xs text-left text-slate-300">
                        <thead className="bg-slate-950/60 text-slate-400 font-mono text-[10px] uppercase border-b border-white/5">
                          <tr>
                            {headers.map((h, hIdx) => (
                              <th key={hIdx} className="px-4 py-3 font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 bg-slate-950/20">
                          {dataRows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-white/5 transition-all">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">
                                  {cell.startsWith('`') && cell.endsWith('`') ? (
                                    <code className="px-1.5 py-0.5 bg-slate-900 rounded font-mono text-[11px] text-teal-400">{cell.replace(/`/g, '')}</code>
                                  ) : cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }
              }

              // Ordinary paragraph with inline formatting (`code` and **bold**)
              let displayElement = trimmed;
              const hasInlineCode = trimmed.includes('`');
              const hasInlineBold = trimmed.includes('**');

              if (hasInlineCode || hasInlineBold) {
                // Return a structured paragraph with parsed nodes
                return (
                  <p key={idx} className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {trimmed.split(' ').map((word, wIdx) => {
                      if (word.startsWith('`') && word.endsWith('`')) {
                        return (
                          <code key={wIdx} className="mx-0.5 px-1.5 py-0.5 bg-slate-900 rounded font-mono text-[11px] text-emerald-400">
                            {word.replace(/`/g, '')}
                          </code>
                        );
                      }
                      if (word.startsWith('**') && word.endsWith('**')) {
                        return (
                          <strong key={wIdx} className="font-bold text-slate-800 dark:text-slate-100">
                            {word.replace(/\*\*/g, '')}{' '}
                          </strong>
                        );
                      }
                      return word + ' ';
                    })}
                  </p>
                );
              }

              return (
                <p key={idx} className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {trimmed}
                </p>
              );
            })}
          </div>

        </div>
      </div>

      {/* Docs Footer Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5 shrink-0">
        <span className="text-[10px] font-mono text-slate-500 tracking-wider">
          📄 Located in: src/utils/docs.ts
        </span>

        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900/40 hover:bg-slate-800/40 border border-slate-700/30 hover:border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer btn-depress"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-400 animate-scaleIn" />
              Copied Design Guide!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Clean Markdown
            </>
          )}
        </button>
      </div>
    </div>
  );
};
