import React, { useState } from 'react';
import { Check, Copy, Download, FolderGit2, Github, Loader2, X } from 'lucide-react';

interface GitHubExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GitHubExportModal: React.FC<GitHubExportModalProps> = ({ isOpen, onClose }) => {
  const [githubUser, setGithubUser] = useState('your-username');
  const [repoName, setRepoName] = useState('cafehop-district');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadedSizeMb, setDownloadedSizeMb] = useState<string>('');
  const [downloadError, setDownloadError] = useState('');
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const cleanUser = githubUser.trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'your-username';
  const cleanRepo = repoName.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'cafehop-district';

  const gitCommands = [
    `unzip ${cleanRepo}-github.zip -d ${cleanRepo}`,
    `cd ${cleanRepo}`,
    'git init',
    'git add .',
    'git commit -m "Initial commit: CafeHop cafes, restaurants & District deals"',
    'git branch -M main',
    `git remote add origin https://github.com/${cleanUser}/${cleanRepo}.git`,
    'git push -u origin main',
  ].join('\n');

  const handleDownloadZip = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      const response = await fetch('/api/export-github');
      if (!response.ok) {
        throw new Error('Failed to create archive');
      }
      const blob = await response.blob();
      setDownloadedSizeMb((blob.size / 1_000_000).toFixed(2));
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${cleanRepo}-github.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3500);
    } catch {
      setDownloadError('Could not package repository right now. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(gitCommands);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] p-6 max-h-[90vh] overflow-y-auto border border-[#5B3828]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#5B3828]/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#5B3828] text-white flex items-center justify-center shrink-0">
              <Github className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#3B2318]">
                Download for GitHub
              </h2>
              <p className="text-xs text-[#3B2318]/70 mt-0.5">
                Clean repository ZIP with README.md, .gitignore, .env.example &amp; full source
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close GitHub export modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Repository Customizer */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="gh-user" className="block text-xs font-semibold text-[#5B3828] mb-1">
              GitHub Username
            </label>
            <input
              id="gh-user"
              type="text"
              value={githubUser}
              onChange={(e) => setGithubUser(e.target.value)}
              placeholder="your-username"
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
            />
          </div>
          <div>
            <label htmlFor="gh-repo" className="block text-xs font-semibold text-[#5B3828] mb-1">
              Repository Name
            </label>
            <input
              id="gh-repo"
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="cafehop-district"
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
            />
          </div>
        </div>

        {/* Included Package Summary */}
        <div className="mt-4 rounded-2xl bg-white border border-[#5B3828]/10 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#5B3828]">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[#C99565]" />
              <span>Included Files (Secrets &amp; node_modules Excluded)</span>
            </div>
            <span className="tabular-nums text-[11px] font-semibold text-[#5B3828]/80">
              {downloadedSizeMb ? `${downloadedSizeMb} MB` : 'Ready for GitHub'}
            </span>
          </div>
          <p className="text-xs text-[#3B2318]/75 leading-relaxed">
            Packages <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">src/</code>,{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">public/</code>,{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">server.ts</code>,{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">package.json</code>,{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">README.md</code>,{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">.gitignore</code>, and{' '}
            <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">.env.example</code>.
          </p>
        </div>

        {/* Download CTA */}
        <div className="mt-4">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="w-full min-h-[48px] rounded-2xl bg-[#5B3828] text-white font-semibold text-sm hover:bg-[#3B2318] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 disabled:opacity-65"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing Repository ZIP...</span>
              </>
            ) : downloaded ? (
              <>
                <Check className="w-4 h-4 text-[#E9B9A7]" />
                <span>Downloaded {cleanRepo}-github.zip ({downloadedSizeMb} MB)</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-[#E9B9A7]" />
                <span>Download GitHub-Ready ZIP{downloadedSizeMb ? ` (${downloadedSizeMb} MB)` : ''}</span>
              </>
            )}
          </button>
          {downloadError && (
            <p className="mt-2 text-xs font-medium text-red-700">{downloadError}</p>
          )}
        </div>

        {/* Copyable Git Push Commands */}
        <div className="mt-5 rounded-2xl bg-[#24140D] text-[#FAF6F0] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#E9B9A7]">
              Push to GitHub Terminal Commands
            </span>
            <button
              type="button"
              onClick={handleCopyCommands}
              className="min-h-[32px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5"
            >
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-[#E9B9A7]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCmd ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="text-[11px] font-mono leading-relaxed text-[#F4EBDD]/90 overflow-x-auto whitespace-pre">
            {gitCommands}
          </pre>
        </div>
      </div>
    </div>
  );
};
