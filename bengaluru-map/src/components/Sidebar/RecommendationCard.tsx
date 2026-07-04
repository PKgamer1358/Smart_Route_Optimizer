import React, { useState } from 'react';
import type { Recommendation } from '../../lib/recommender';
import { Sparkles, Trophy, Coins, Zap, ChevronDown, ChevronUp, Info } from 'lucide-react';
import './RecommendationCard.css';

interface Props {
  recommendation: Recommendation | null;
  isLoading: boolean;
  currentMode: string;
}

const MODE_BG: Record<string, string> = {
  car:   'rgba(37,99,235,0.08)',
  bike:  'rgba(234,88,12,0.08)',
  metro: 'rgba(124,58,237,0.08)',
  walk:  'rgba(22,163,74,0.08)',
};
const MODE_BORDER: Record<string, string> = {
  car:   '#2563eb',
  bike:  '#ea580c',
  metro: '#7c3aed',
  walk:  '#16a34a',
};

const RANK_BADGE = ['🥇', '🥈', '🥉', '4️⃣'];

export const RecommendationCard: React.FC<Props> = ({ recommendation: rec, isLoading, currentMode }) => {
  const [expanded, setExpanded] = useState(false);

  if (isLoading) {
    return (
      <div className="rec-card rec-loading">
        <div className="rec-loading-row">
          <Sparkles size={14} className="rec-spin-icon" />
          <span>Analysing all transport modes…</span>
        </div>
        <div className="rec-skeleton" />
        <div className="rec-skeleton short" />
      </div>
    );
  }

  if (!rec) return null;

  const best = rec.ranked[0];
  const cheap = rec.ranked.find(r => r.mode === rec.cheapestMode)!;
  const fast  = rec.ranked.find(r => r.mode === rec.fastestMode)!;

  const fmtMin = (m: number) => m >= 60 ? `${Math.floor(m/60)}h ${m % 60}m` : `${m} min`;
  const fmtRs  = (r: number) => r === 0 ? 'Free' : `₹${r}`;

  const ScoreBar = ({ value, max }: { value: number; max: number }) => (
    <div className="rec-bar-bg">
      <div className="rec-bar-fill" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );

  return (
    <div className="rec-card">
      {/* ── Header ── */}
      <div className="rec-header">
        <Sparkles size={14} color="#f59e0b" />
        <span className="rec-header-title">Smart Recommendation</span>
        <span className="rec-algo-badge">Weighted Scoring + Greedy</span>
      </div>

      {/* ── Best Pick Banner ── */}
      <div
        className="rec-best-banner"
        style={{ background: MODE_BG[best.mode], borderColor: MODE_BORDER[best.mode] }}
      >
        <div className="rec-best-row">
          <span className="rec-best-icon">{best.icon}</span>
          <div className="rec-best-info">
            <div className="rec-best-label">
              <Trophy size={12} color="#f59e0b" /> Best Overall — {best.label}
            </div>
            <div className="rec-best-stats">
              <span><Zap size={10}/> {fmtMin(best.timeMin)}</span>
              <span><Coins size={10}/> {fmtRs(best.costRs)}</span>
              <span>😊 {best.comfortPct}% comfort</span>
            </div>
          </div>
          <div className="rec-score-pill" style={{ borderColor: MODE_BORDER[best.mode], color: MODE_BORDER[best.mode] }}>
            Score {(best.score * 100).toFixed(0)}
          </div>
        </div>

        {/* Pros */}
        {best.pros.length > 0 && (
          <ul className="rec-pros">
            {best.pros.map((p, i) => <li key={i}>✓ {p}</li>)}
          </ul>
        )}

        {/* Cheapest / Fastest callouts if different from best */}
        <div className="rec-callouts">
          {rec.cheapestMode !== rec.bestMode && (
            <div className="rec-callout rec-callout-green">
              <Coins size={11} /> Cheapest: {cheap.icon} {cheap.label} — {fmtRs(cheap.costRs)}
            </div>
          )}
          {rec.fastestMode !== rec.bestMode && (
            <div className="rec-callout rec-callout-blue">
              <Zap size={11} /> Fastest: {fast.icon} {fast.label} — {fmtMin(fast.timeMin)}
            </div>
          )}
        </div>
      </div>

      {/* ── Ranking Toggle ── */}
      <button className="rec-expand-btn" onClick={() => setExpanded(p => !p)}>
        <Info size={12} />
        {expanded ? 'Hide' : 'Show'} full mode comparison
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {/* ── Full Comparison Table ── */}
      {expanded && (
        <div className="rec-table">
          <div className="rec-table-head">
            <span>Mode</span><span>Time</span><span>Cost</span><span>Comfort</span><span>Score</span>
          </div>
          {rec.ranked.map((r, i) => {
            const isCurrent = r.mode === currentMode;
            return (
              <div key={r.mode} className={`rec-table-row ${isCurrent ? 'current' : ''}`}>
                <span className="rec-mode-cell">
                  {RANK_BADGE[i]} {r.icon} {r.label}
                  {isCurrent && <span className="rec-current-tag">current</span>}
                </span>
                <span>{fmtMin(r.timeMin)}</span>
                <span>{fmtRs(r.costRs)}</span>
                <span>{r.comfortPct}%</span>
                <span>
                  <ScoreBar value={1 - r.score} max={1} />
                </span>
              </div>
            );
          })}

          {/* Algorithm detail */}
          <div className="rec-algo-detail">
            <div className="rec-algo-title">⚙️ Algorithm Used</div>
            <div className="rec-algo-desc">{rec.algorithmUsed}</div>
            <div className="rec-weights">
              Weights: Time {rec.scoringWeights.time * 100}% ·
              Cost {rec.scoringWeights.cost * 100}% ·
              Comfort {rec.scoringWeights.comfort * 100}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
