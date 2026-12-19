// Localize presentation only. Filters, saved reviews and outcome colors use canonical keys.
import { displayTitle, teamOf, type Intention } from './core/trail.ts';

export function chineseScope(items: Intention[]) {
  let balance = 0;
  for (const item of items) {
    if (item.draft || item.mergedInto) continue;
    const title = displayTitle(item).slice(teamOf(item)?.label.length ?? 0);
    balance +=
      /\p{Script=Han}/u.test(title) && !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(title)
        ? 1
        : -1;
  }
  return balance > 0;
}

const labels: Record<string, string> = {
  All: '全部',
  Features: '功能',
  Exploration: '探索',
  Engineering: '工程',
  Other: '其他',
  Survived: '保留',
  'Changed direction': '方向调整',
  Superseded: '已被取代',
  Abandoned: '已放弃',
  Unresolved: '待定',
  Open: '开放',
  Proposed: '已提议',
  Draft: '草稿',
  Accepted: '已接受',
  Paused: '已暂停',
  Reopened: '已重启',
  'AI inferred': 'AI 推断',
  'By you': '本人决定',
  'Where it stands': '当前进展',
  'How it evolved': '演变过程',
  Project: '项目',
  Projects: '项目分布',
  Category: '主题',
  Connections: '跨项目或领域的主题',
  Total: '合计',
  day: '日',
  week: '周',
  month: '月',
  quarter: '季度',
  year: '年',
  'year range': '年段',
  project: '个项目',
  intention: '项意图',
  session: '次会话',
  prompt: '条提问',
  requirement: '份需求',
  undated: '条日期不详',
};

export function localLabel(key: string, zh: boolean) {
  return zh && Object.hasOwn(labels, key) ? labels[key] : key;
}
