'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #53 Git Command Generator
export default function GitCommandGenerator() {
  const [gitTask, setGitTask] = useState('undo-last-commit');
  const [gitBranch, setGitBranch] = useState('feature/new-ui');
  const [gitHash, setGitHash] = useState('a1b2c3d');
  const { copied, copyText } = useCopyFlag();

  const commands: Record<string, { label: string; cmd: string; note: string }> = {
    'undo-last-commit': {
      label: 'Undo last commit (keep changes staged)',
      cmd: 'git reset --soft HEAD~1',
      note: 'Safe for local commits not yet pushed.',
    },
    'cherry-pick': {
      label: 'Cherry-pick specific commit onto current branch',
      cmd: `git cherry-pick ${gitHash}`,
      note: 'Applies the diff from the specified commit hash.',
    },
    'interactive-rebase': {
      label: 'Squash / reorder last 3 commits',
      cmd: 'git rebase -i HEAD~3',
      note: 'Opens editor to pick, squash, or reword commits.',
    },
    'create-switch': {
      label: 'Create and switch to new branch',
      cmd: `git checkout -b ${gitBranch}`,
      note: 'Creates a new branch from current HEAD.',
    },
    'delete-branch': {
      label: 'Delete local and remote branch',
      cmd: `git branch -d ${gitBranch} && git push origin --delete ${gitBranch}`,
      note: 'Use -D to force delete unmerged local branches.',
    },
    'stash-apply': {
      label: 'Stash working changes with message',
      cmd: `git stash push -m "wip: ${gitBranch}"`,
      note: 'Restore later with git stash pop.',
    },
  };

  const current = commands[gitTask];

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <select
          value={gitTask}
          onChange={(e) => setGitTask(e.target.value)}
          className="sm:col-span-3 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
        >
          {Object.entries(commands).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <div className="sm:col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">Branch Name</label>
          <input
            value={gitBranch}
            onChange={(e) => setGitBranch(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Commit Hash</label>
          <input
            value={gitHash}
            onChange={(e) => setGitHash(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground"
          />
        </div>
      </div>

      <div className="bg-surface-subtle border border-border rounded-2xl p-5 flex items-center justify-between gap-4">
        <code className="text-sm font-mono text-emerald-400 break-all">{current.cmd}</code>
        <CopyBtn copied={copied} onClick={() => copyText(current.cmd)} />
      </div>
      <p className="text-xs text-muted-foreground">{current.note}</p>
    </div>
  );
}
