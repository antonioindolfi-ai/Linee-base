// JSON export / import of a session. Scores in the export are informative:
// on import they are always recomputed from the responses.
import { config } from '../config';
import type { ReportModel } from './report';
import { isLikert } from './scoring';
import { isComplete, newSession, sessionItems, type Session } from './session';
import type { Instrument, InstrumentItem, Likert } from './types';

export const EXPORT_FORMAT = 'big5-ipip-neo-120-export';
export const EXPORT_FORMAT_VERSION = 1;

export interface ExportedResponse {
  n: number;
  response: Likert;
  timeMs: number | null;
  answerCount: number;
}

export interface ExportFile {
  format: typeof EXPORT_FORMAT;
  formatVersion: number;
  exportedAt: string;
  app: { name: string; version: string };
  instrument: {
    id: string;
    name: string;
    version: string;
    sourceUrl: string;
    sourceSha256?: string;
  };
  options: { omitFacetO6: boolean };
  startedAt: string | null;
  completedAt: string | null;
  responses: ExportedResponse[];
  scores?: {
    metric: 'pomp' | 'percentile' | 'mixed';
    norms: { id: string; source: string } | null;
    domains: Record<string, ExportedScale & { nonStandard: boolean }>;
    facets: Record<string, ExportedScale>;
  };
  quality?: ReportModel['quality'];
}

interface ExportedScale {
  sum: number;
  nItems: number;
  min: number;
  max: number;
  mean: number;
  pomp: number;
  band: string;
  percentile?: number;
  z?: number;
}

export function buildExport(
  instrument: Instrument<InstrumentItem>,
  session: Session,
  model: ReportModel | null,
  now: Date = new Date(),
): ExportFile {
  const responses: ExportedResponse[] = sessionItems(instrument.items, session)
    .filter((i) => isLikert(session.responses[i.n]))
    .map((i) => ({
      n: i.n,
      response: session.responses[i.n]!,
      timeMs: session.timesMs[i.n] ?? null,
      answerCount: session.answerCount[i.n] ?? 1,
    }));

  const out: ExportFile = {
    format: EXPORT_FORMAT,
    formatVersion: EXPORT_FORMAT_VERSION,
    exportedAt: now.toISOString(),
    app: { name: 'Test Big Five', version: config.appVersion },
    instrument: {
      id: instrument.id,
      name: instrument.name,
      version: instrument.version,
      sourceUrl: instrument.source.url,
      ...(instrument.source.sha256 ? { sourceSha256: instrument.source.sha256 } : {}),
    },
    options: { omitFacetO6: session.omitFacetO6 },
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    responses,
  };

  if (model) {
    const all = model.domains.flatMap((d) => [d, ...d.facets]);
    const metrics = new Set(all.map((v) => v.metric));
    const scale = (v: (typeof all)[number]): ExportedScale => ({
      sum: v.score.sum,
      nItems: v.score.nItems,
      min: v.score.min,
      max: v.score.max,
      mean: v.score.mean,
      pomp: v.score.pomp,
      band: v.band,
      ...(v.percentile !== undefined ? { percentile: v.percentile } : {}),
      ...(v.z !== undefined ? { z: v.z } : {}),
    });
    out.scores = {
      metric: metrics.size > 1 ? 'mixed' : [...metrics][0]!,
      norms: model.norms ? { id: model.norms.set.id, source: model.norms.set.source } : null,
      domains: Object.fromEntries(
        model.domains.map((d) => [d.key, { ...scale(d), nonStandard: d.nonStandard }]),
      ),
      facets: Object.fromEntries(
        model.domains.flatMap((d) => d.facets.map((f) => [f.key, scale(f)])),
      ),
    };
    out.quality = model.quality;
  }
  return out;
}

export class ImportError extends Error {}

/** Parse and validate an export file; returns a fresh Session (scores are recomputed later). */
export function parseImport(text: string, instrument: Instrument<InstrumentItem>): Session {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError('il file non è un JSON valido.');
  }
  if (typeof data !== 'object' || data === null) throw new ImportError('formato non riconosciuto.');
  const d = data as Partial<ExportFile>;
  if (d.format !== EXPORT_FORMAT) throw new ImportError('formato non riconosciuto.');
  if (d.formatVersion !== EXPORT_FORMAT_VERSION)
    throw new ImportError(`versione del formato non supportata (${String(d.formatVersion)}).`);
  if (d.instrument?.id !== instrument.id)
    throw new ImportError('il file si riferisce a un altro questionario.');
  if (typeof d.options?.omitFacetO6 !== 'boolean' || !Array.isArray(d.responses))
    throw new ImportError('dati incompleti.');

  const valid = new Set(
    sessionItems(instrument.items, { omitFacetO6: d.options.omitFacetO6 }).map((i) => i.n),
  );
  const s = newSession(instrument.id, instrument.version, d.options.omitFacetO6);
  const responses: Record<number, Likert> = {};
  const timesMs: Record<number, number> = {};
  const answerCount: Record<number, number> = {};
  for (const r of d.responses as unknown[]) {
    const x = r as Partial<ExportedResponse>;
    if (typeof x.n !== 'number' || !valid.has(x.n) || !isLikert(x.response))
      throw new ImportError('una o più risposte non sono valide.');
    if (responses[x.n] !== undefined)
      throw new ImportError(`risposta duplicata per la frase ${x.n}.`);
    responses[x.n] = x.response;
    if (typeof x.timeMs === 'number' && Number.isFinite(x.timeMs) && x.timeMs >= 0)
      timesMs[x.n] = x.timeMs;
    answerCount[x.n] =
      typeof x.answerCount === 'number' && x.answerCount >= 1 ? Math.floor(x.answerCount) : 1;
  }
  const str = (v: unknown) => (typeof v === 'string' ? v : null);
  const base: Session = {
    ...s,
    responses,
    timesMs,
    answerCount,
    startedAt: str(d.startedAt),
    completedAt: str(d.completedAt),
  };
  if (isComplete(instrument.items, base)) {
    return { ...base, screen: 'report', completedAt: base.completedAt ?? new Date().toISOString() };
  }
  const list = sessionItems(instrument.items, base);
  const first = list.findIndex((i) => !isLikert(responses[i.n]));
  return { ...base, screen: 'questions', index: Math.max(0, first), completedAt: null };
}

export function exportFileName(now: Date = new Date()): string {
  return `big5-ipip-neo-120-${now.toISOString().slice(0, 10)}.json`;
}
