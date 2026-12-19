// Build a read-only snapshot from the board's full scope. Explicitly select display fields:
// the overview can also carry private messages when opened from Source prompts.
import { chineseScope, localLabel } from './intention-labels.ts';
import { areas } from './analysis.ts';
import { ownersOf, displayTitle, type Intention } from './core/trail.ts';
import { icon } from './icons.ts';
import {
  amount,
  chart,
  esc,
  projectNames,
  summaryCell,
  symbols,
  timelineHeaders,
  timelineHeading,
} from './intention-board.ts';
import {
  area,
  category as topicOf,
  coverage,
  activityStamp,
  outcomeCounts,
  promptOrder,
  rowDetails,
} from './library-board.ts';
import type { Overview } from './server/overview.ts';

const areaOf = (i: Intention) => areas.find((a) => a === area(i)) ?? 'Other';
function grouped(items: Intention[], label: (i: Intention) => string) {
  const map = new Map<string, Intention[]>();
  for (const item of items) {
    const key = label(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }
  return map;
}
const ownerCount = (items: Intention[]) => new Set(items.flatMap(ownersOf)).size;
const aspectIndex = (name: string) => areas.findIndex((a) => a === name);

export function reportHtml(
  name: string,
  members: string[],
  projectName: (id: string) => string,
  items: Intention[],
  data: Overview,
) {
  const list = items.filter((i) => !i.draft && !i.mergedInto);
  const drafts = items.filter((i) => i.draft && !i.mergedInto).length;
  const zh = chineseScope(list);
  const label = (key: string) => esc(localLabel(key, zh));
  const order = promptOrder(list, data, zh);
  const { axis } = order;
  const landscape = axis.unit === 'month' && axis.labels.length === 12;
  const aspects = ['Features', 'Exploration', 'Engineering', 'Other'].filter((a) =>
    list.some((i) => areaOf(i) === a),
  );
  const sections = aspects.map((a) => list.filter((i) => areaOf(i) === a));
  const topics = grouped(list, topicOf);
  const connected = [...topics].filter(
    ([, rows]) => ownerCount(rows) > 1 || new Set(rows.map(areaOf)).size > 1,
  );
  const metric = (n: number) => n || '–';
  const matrix = (title: string, rows: [string, Intention[]][]) => `<table class="r-matrix">
    <thead><tr><th>${label(title)}</th>${aspects.map((a) => `<th data-track="${aspectIndex(a)}">${label(a)}</th>`).join('')}<th>${label('Total')}</th></tr></thead>
    <tbody>${rows.map(([label, entries]) => `<tr><td>${esc(label)}</td>${aspects.map((a) => `<td data-track="${aspectIndex(a)}">${metric(entries.filter((i) => areaOf(i) === a).length)}</td>`).join('')}<td>${entries.length}</td></tr>`).join('')}</tbody></table>`;
  const { entries: outcomes, unlabeled } = outcomeCounts(list);
  const overview = `<div class="r-overview">
    <div class="r-kicker">ProjectTrail &nbsp; / &nbsp; ${amount(members.length, 'project', zh)} &nbsp; / &nbsp; ${amount(list.length, 'intention', zh)}</div>
    <h1>${esc(name)}</h1>
    <p>${esc(coverage(data.messages, list, zh) || (zh ? '暂无提问记录' : 'No saved prompts'))}${drafts ? (zh ? ' · 已排除 ' + drafts + ' 份草稿' : ' · ' + amount(drafts, 'alternate draft') + ' excluded') : ''}</p>
    ${
      list.length
        ? `<div class="r-counts">${aspects.map((a, j) => `<div data-track="${aspectIndex(a)}">${icon(symbols[aspectIndex(a)] ?? 'path')}${label(a)} <strong>${sections[j].length}</strong></div>`).join('')}</div>
    <h2>${label('Where it stands')}</h2>
    <div class="r-breakdown">${outcomes.map(([label, count]) => `<div><strong>${count}</strong> ${esc(localLabel(label, zh))}</div>`).join('')}</div>
    <p>${zh ? (unlabeled ? unlabeled + ' 项未标注方向。' : '') + '以上统计反映意图的去向。保留表示目标仍在延续，交付范围见各项进展，个人验收另行记录。' : (unlabeled ? amount(unlabeled, 'intention') + ' without an outcome. ' : '') + 'Totals count outcome labels across the full scope. Your decisions appear separately.'}</p>`
        : zh
          ? '<h2>暂无意图</h2>'
          : '<h2>No saved intentions</h2>'
    }
    <div class="r-matrices">
    ${
      members.length > 1 || (members.length === 1 && projectName(members[0]) !== name)
        ? `<div><h2>${label('Projects')}</h2>${matrix(
            'Project',
            members.map((id) => [projectName(id), list.filter((i) => ownersOf(i).includes(id))]),
          )}
    <p>${zh ? '跨项目意图在相关项目中分别列出，总数只计一次。' : 'Each project includes its shared intentions. The overall total counts each intention once.'}</p></div>`
        : ''
    }
    ${
      connected.length
        ? `<div><h2>${label('Connections')}</h2><p>${zh ? '每个数字均按意图去重。' : 'Categories spanning projects or aspects. Each number counts distinct intentions.'}</p>
    ${matrix('Category', connected)}</div>`
        : ''
    }
    </div>
    ${list.length && axis.labels.length ? (zh ? `<p class="r-legend">时间轴按${label(axis.unit)}统计${order.hasRequirements ? '个人意图的提问数和团队意图的需求文档数' : '提问数'}。实心圆标记最后一次有记录的时间段。</p>` : '<p class="r-legend">Timeline circles count ' + (order.hasRequirements ? 'prompts for personal goals and requirements for team goals' : 'prompts') + ' per ' + axis.unit + '. ' + (axis.unit === 'week' ? 'Each week starts on the Monday shown. ' : '') + 'A filled circle marks the last active ' + axis.unit + '.</p>') : ''}
    </div>`;
  function entry(i: Intention) {
    const activity = order.row(i);
    const { times, counts, unit } = activity;
    const details = rowDetails(i, members, projectName, zh);
    const stamp = activityStamp(activity, axis.unit === 'day', zh);
    return `<tr><td><div class="intention-info">
      <div class="r-topic">${esc(topicOf(i))}</div>
      <h3>${esc(displayTitle(i))}</h3>
      <div class="r-meta">${counts}</div>
      ${projectNames(details.projects)}
      </div></td><td class="r-activity">
      ${axis.labels.length && times.length ? chart(axis.counts(times), axis.labels, unit, zh) : ''}
      ${stamp ? '<div class="r-stamp">' + esc(stamp) + '</div>' : ''}
      </td><td>${summaryCell(details, zh)}</td><td>${details.endingHtml}</td></tr>`;
  }
  function categoryRows(items: Intention[]) {
    return items.sort(order.byFirst).map(entry).join('');
  }
  return (
    `<div class="r-paper${landscape ? ' r-landscape' : ''}">` +
    overview +
    aspects
      .map(
        (
          a,
          j,
        ) => `<table class="r-section" data-months="${axis.labels.length > 8}" data-dense="${axis.labels.length > 5}" style="--columns:${axis.labels.length}" data-track="${aspectIndex(a)}">
    <colgroup><col><col><col><col></colgroup><thead><tr><th colspan="4"><div class="r-kicker">${esc(name)} &nbsp; / &nbsp; ${amount(sections[j].length, 'intention', zh)}</div>
    <h2>${icon(symbols[aspectIndex(a)] ?? 'path')}${label(a)}</h2></th></tr>
    <tr><th>${timelineHeading(axis.unit, order.hasRequirements, zh)}</th><th>${axis.labels.length ? `<div class="r-axis">${timelineHeaders(axis.labels)}</div>` : zh ? '日期' : 'Dates'}</th><th>${label('Where it stands')}</th><th>${zh && order.hasRequirements ? '演变过程或团队目标' : label('How it evolved')}</th></tr></thead>
    <tbody>${[...grouped(sections[j], topicOf).values()].map(categoryRows).join('')}</tbody></table>`,
      )
      .join('') +
    '</div>'
  );
}
