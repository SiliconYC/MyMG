import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';

export const shanghaiDate = (instant = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'}).format(new Date(instant));

// One pass over the source history. Exclude merges, package maintenance,
// portal copy and generated covers so they do not re-date every film.
export function projectHistory(log) {
  const dates = {};
  let day = '';
  for (const line of log.split(/\r?\n/)) {
    if (line.startsWith('@')) {
      day = shanghaiDate(line.slice(1));
      continue;
    }
    const id = /^animations\/([a-z][a-z0-9-]*)\/web\/(src|public)\//.exec(line)?.[1];
    if (!id || !day) continue;
    const entry = dates[id] ??= {createdAt:day,updatedAt:day};
    if (day < entry.createdAt) entry.createdAt = day;
    if (day > entry.updatedAt) entry.updatedAt = day;
  }
  return dates;
}

export function readHistory() {
  const cwd = resolve(import.meta.dirname,'..');
  const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
  try {
    if (git('rev-parse','--is-shallow-repository').trim() === 'true') return {};
    return projectHistory(git('log','--no-merges','--format=@%aI','--name-only','--','animations/*/web/src/*','animations/*/web/public/*'));
  } catch (error) {
    if (process.env.GITHUB_ACTIONS) throw error;
    console.warn('未读取到 Git 历史，沿用作品目录中记录的日期。');
    return {};
  }
}
