'use client';

import { useState } from 'react';
import type { StructuredBrief } from '@/lib/anthropic';

type Stage = 'idle' | 'structuring' | 'structured' | 'imaging' | 'done' | 'error';

export default function Page() {
  const [brief, setBrief] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [structured, setStructured] = useState<StructuredBrief | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [breakdownOpen, setBreakdownOpen] = useState(true);

  const busy = stage === 'structuring' || stage === 'imaging';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!brief.trim() || busy) return;

    setError(null);
    setImageUrl(null);
    setStructured(null);
    setStage('structuring');

    try {
      const structureRes = await fetch('/api/structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief })
      });
      const structureData = await structureRes.json();
      if (!structureRes.ok) throw new Error(structureData.error ?? 'Structuring failed.');

      setStructured(structureData.structured);
      setStage('structured');
      setStage('imaging');

      const imageRes = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(structureData.structured)
      });
      const imageData = await imageRes.json();
      if (!imageRes.ok) throw new Error(imageData.error ?? 'Image generation failed.');

      setImageUrl(imageData.imageUrl);
      setStage('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setStage('error');
    }
  }

  const briefDone = stage !== 'idle';
  const claudeActive = stage === 'structuring';
  const claudeDone = stage === 'structured' || stage === 'imaging' || stage === 'done';
  const imageActive = stage === 'imaging';
  const imageDone = stage === 'done';

  return (
    <main className="shell">
      <div className="wordmark">
        <span className="mark">APERTURE</span>
        <span className="tag">/ Brief --→ Structure --→ Image</span>
      </div>

      <section className="hero">
        <p className="eyebrow">Claude + GPT Image</p>
        <h1 className="headline">
          Describe it loosely.<br />
          <span className="accent">Watch it get precise.</span>
        </h1>
        <p className="subhead">
          Type a casual description. Claude rewrites it into a complete,
          validated prompt before anything gets rendered, so you can see
          exactly what changed and why.
        </p>

        <form className="console" onSubmit={handleSubmit}>
          <div className="consoleTopRow">
            <span className="consoleDot" />
            <span className="consoleLabel">brief</span>
          </div>
          <textarea
            className="consoleInput"
            placeholder="a lighthouse on the moon .."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            disabled={busy}
          />
          <div className="consoleBottomRow">
            <button className="runButton" type="submit" disabled={busy || !brief.trim()}>
              {busy ? 'Running…' : 'Run pipeline'}
            </button>
          </div>
        </form>
      </section>

      <div className="pipeline">
        <PipelineNode label="Brief" state={briefDone ? 'done' : 'idle'} hue="claude" />
        <Connector filled={briefDone} hue="claude" />
        <PipelineNode
          label="Claude"
          state={claudeActive ? 'active' : claudeDone ? 'done' : 'idle'}
          hue="claude"
        />
        <Connector filled={claudeDone} hue="image" />
        <PipelineNode
          label="Image"
          state={imageActive ? 'active' : imageDone ? 'done' : 'idle'}
          hue="image"
        />
      </div>

      {error && <div className="errorBox">{error}</div>}

      {structured && (
        <div className="breakdown">
          <button className="breakdownToggle" onClick={() => setBreakdownOpen((v) => !v)} type="button">
            <span className="label">
              <span>◆</span> What Claude changed
            </span>
            <span className={`chevron ${breakdownOpen ? 'open' : ''}`}>▾</span>
          </button>
          {breakdownOpen && (
            <div className="breakdownBody">
              <div className="breakdownRow">
                <span className="rowLabel">You wrote</span>
                <span className="rowValue original">{brief}</span>
              </div>
              <div className="breakdownRow">
                <span className="rowLabel">Claude wrote</span>
                <span className="rowValue rewritten">{structured.prompt}</span>
              </div>
              <div className="breakdownRow">
                <span className="rowLabel">Parameters</span>
                <span className="badgeRow">
                  <span className="badge">{structured.aspectRatio}</span>
                  <span className="badge">{structured.contentClass}</span>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {imageUrl && (
        <div className="resultImageWrap">
          <img src={imageUrl} alt={structured?.prompt ?? brief} />
        </div>
      )}

    </main>
  );
}

function PipelineNode({
  label,
  state,
  hue
}: {
  label: string;
  state: 'idle' | 'active' | 'done';
  hue: 'claude' | 'image';
}) {
  const style =
    hue === 'claude'
      ? ({ '--glow-color': 'rgba(155,135,245,0.18)', '--glow-solid': 'var(--accent-claude)' } as React.CSSProperties)
      : ({ '--glow-color': 'rgba(79,195,247,0.18)', '--glow-solid': 'var(--accent-image)' } as React.CSSProperties);

  return (
    <div className="pipelineNode">
      <span className={`pipelineDot ${state}`} style={style} />
      <span className={`pipelineLabel ${state !== 'idle' ? 'lit' : ''}`}>{label}</span>
    </div>
  );
}

function Connector({ filled, hue }: { filled: boolean; hue: 'claude' | 'image' }) {
  const style = {
    '--fill-color': hue === 'claude' ? 'var(--accent-claude)' : 'var(--accent-image)'
  } as React.CSSProperties;
  return <div className={`pipelineConnector ${filled ? 'filled' : ''}`} style={style} />;
}
