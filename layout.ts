import confirmedLayout from './confirmed-layout.json';
import { marketingCases } from '../data/marketingCases';
import { withTextAppearance } from '../aero-editor/layout';

const item: any = marketingCases[0];
const ids = ['background', 'insight', 'concept', 'execution'];
const original: any = {
  ...confirmedLayout,
  heading: { x: 325, y: 0, w: 310, h: 55, rotation: 0 },
};
original.title = { ...original.title, text: original.title.text ?? 'Merry Smellmas\n圣诞香水整合营销' };
original.tagline = { ...original.tagline, text: original.tagline.text ?? item.line };
item.sections?.forEach((section: any, i: number) => {
  const id = ids[i];
  original[id] = {
    ...original[id],
    text: original[id].text ?? section.text,
    ...(!original[id + 'Label'] ? { label: original[id].label ?? section.label } : {}),
  };
});
original.results = {
  ...original.results,
  ...(!original.resultsLabel ? { label: original.results.label ?? '成果' } : {}),
  text: original.results.text ?? (item.results ?? []).map((r: any) => `${r.label}｜${r.value}`).join('\n'),
};

export function splitMarketingSections(input: any) {
  if (!input) return input;
  const result = structuredClone(input) as any;
  for (const id of [...ids, 'results']) {
    const source = result[id];
    if (!source || result[id + 'Label']) continue;
    const fontSize = id === 'results' ? 10 : source.fontSize * 0.85;
    const lineHeight = source.lineHeight;
    const labelHeight = fontSize * lineHeight;
    const gap = id === 'results' ? 10 : 5;
    const bodyOffset = labelHeight + gap;
    const bodyHeight = Math.max(20, source.h - bodyOffset);
    const shifted = (dy: number) => ({
      x: source.x - dy * Math.sin((source.rotation * Math.PI) / 180),
      y: source.y + dy * Math.cos((source.rotation * Math.PI) / 180),
    });
    result[id + 'Label'] = {
      ...source,
      ...shifted(-source.h / 2 + labelHeight / 2),
      h: labelHeight,
      fontSize,
      letterSpacing: id === 'results' ? 2 : 1,
      text: source.label ?? original[id + 'Label']?.text ?? original[id].label ?? id,
    };
    result[id] = { ...source, ...shifted(-source.h / 2 + bodyOffset + bodyHeight / 2), h: bodyHeight };
    delete result[id + 'Label'].label;
    delete result[id].label;
  }
  return result;
}

export const marketingViewport = { x: -44, y: -92, w: 380, h: 430 };
const shadowPreset = { shadowColor: '#353535', shadowOpacity: 0.72, shadowX: 0, shadowY: 1, shadowBlur: 2.5, shadowRevision: 1 };

function readableText(input: any) {
  const layout = splitMarketingSections(input);
  if (!layout) return layout;
  for (const value of Object.values(layout) as any[]) {
    if (value.fontSize !== undefined && value.shadowRevision !== 1) Object.assign(value, shadowPreset);
  }
  return layout;
}

export const marketingEditorConfig: any = {
  storageKey: 'profolio-smellmas-layout-v1',
  downloadName: 'smellmas-project-layout.json',
  status: '已自动保存。成果每行格式：名称｜数值。与猫猫吐司的参数分别保存。',
  names: {
    heading: '黄油标题',
    title: '项目标题',
    tagline: '副标题',
    visual: '主视觉',
    backgroundLabel: '背景 · 小标题',
    background: '背景 · 正文',
    insightLabel: '洞察 · 小标题',
    insight: '洞察 · 正文',
    conceptLabel: '概念 · 小标题',
    concept: '概念 · 正文',
    executionLabel: '执行 · 小标题',
    execution: '执行 · 正文',
    resultsLabel: '成果 · 小标题',
    results: '成果 · 正文',
  },
  defaults: withTextAppearance(readableText(original)),
  migrate: readableText,
};
