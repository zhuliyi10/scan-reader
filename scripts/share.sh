#!/usr/bin/env bash
# Publish an exported reader page to GitHub Pages by copying it into share/,
# committing only that file and pushing. Prints the public URL.
#   scripts/share.sh [owner/repo] [--branch <name>] <exported .html>
# With an explicit owner/repo the push goes to that repository instead of
# origin. Needs an authenticated git push for it: SSH (ssh://git@github.com/
# owner/repo.git, or `gh auth setup-git` + origin) or gh auth login.
# The pushed branch holds an orphan history with only share/ and the Pages
# workflow: subsequent runs force-replace that branch, never the plugin source.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"

repo=""
push_branch=""
url=""
file=""
while [ $# -gt 0 ]; do
  case "$1" in
    --branch) push_branch="${2:?--branch 需要一个分支名}"; shift 2 ;;
    -*) echo "未知参数：$1" >&2; exit 2 ;;
    *)
      if [ -z "$file" ] && printf '%s' "$1" | grep -qE '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$'; then repo="$1"
      elif [ -z "$url" ] && printf '%s' "$1" | grep -qE '^(https?://|file://|ssh://|git@).+\.git$'; then url="$1"
      else file="$1"; fi
      shift ;;
  esac
done

[ -n "$file" ] || { echo "用法: scripts/share.sh [owner/repo] [--branch <名>] <导出的 html 文件路径>" >&2; exit 2; }
[ -f "$file" ] || { echo "找不到文件：$file" >&2; exit 1; }
case "$(head -c 2000000 "$file")" in
  *'id="sr-data"'*) ;;
  *) echo "这不是点读学习助手导出的分享页：$file" >&2; exit 1 ;;
esac

if [ -n "$repo" ]; then
  [ -n "$url" ] || url="https://github.com/$repo.git"
else
  url="$(git -C "$root" remote get-url origin 2>/dev/null || true)"
  [ -n "$url" ] || { echo "仓库没有 origin 远程地址，也没指定 owner/repo，无法生成链接。" >&2; exit 1; }
  repo="$(printf '%s' "$url" | sed -E 's#^[a-z+]+://([^/@]+@)?[^/]+/##; s#^git@[^:]+:##; s#\.git$##')"
fi
repo="${repo%.git}"
name="$(basename "$file")"
if [ "$name" = ".nojekyll" ]; then echo "文件名不能用 .nojekyll" >&2; exit 1; fi

# A throwaway worktree publishes without touching the current branch. The
# pushed commit contains only share/ plus the workflow and starts an orphan history.
work="$(mktemp -d "${TMPDIR:-/tmp}/sr-share.XXXXXX")/publish"
git -C "$root" worktree add --detach "$work" >/dev/null 2>&1
cleanup() { git -C "$root" worktree remove --force "$work" >/dev/null 2>&1 || rm -rf "$work"; }
trap cleanup EXIT

cd "$work"
# Drop the checkout files first; checkout -f still keeps untracked empty dirs.
git rm -rq --cached . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 -not -name .git -exec rm -rf {} +
git checkout -f --orphan "share-publish-$$" >/dev/null 2>&1
mkdir -p share .github/workflows
: > share/.nojekyll
cp "$file" "share/$name"
# Actions only run for workflows present on the pushed ref, so carry ours along.
cp "$root/.github/workflows/pages.yml" .github/workflows/pages.yml
git add -f share/.nojekyll "share/$name" .github/workflows/pages.yml
git commit -q -m "Add shared reader page: $name" -- share/.nojekyll "share/$name" .github/workflows/pages.yml

branch="${push_branch:-$(git -C "$root" symbolic-ref --short -q HEAD || echo main)}"
# The published branch is an orphan history on purpose: force it so each
# export rewrites only the share tree and never pulls plugin source along.
GIT_TERMINAL_PROMPT=0 git push --force "$url" "HEAD:refs/heads/$branch"

encoded="$(node -p 'encodeURIComponent(process.argv[1])' "$name")"
echo
echo "已推送到 GitHub，等待 Actions「Publish share pages」完成后即可访问："
echo "https://${repo%%/*}.github.io/${repo#*/}/${encoded}"
