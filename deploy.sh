#!/usr/bin/env bash
set -euo pipefail

REPO_NAME="horizon-legends-web"
BRANCH="main"

echo "==> Checking GitHub CLI (gh)..."
if ! command -v gh >/dev/null 2>&1; then
  echo "Error: GitHub CLI (gh) is not installed."
  echo "Install it first: https://cli.github.com/"
  echo "  Arch:   sudo pacman -S github-cli"
  echo "  Ubuntu: sudo apt install gh"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Error: GitHub CLI is not authenticated."
  echo "Run: gh auth login"
  echo "Then re-run: ./deploy.sh"
  exit 1
fi

USER_LOGIN="$(gh api user --jq .login)"
FULL_REPO="${USER_LOGIN}/${REPO_NAME}"
PAGES_URL="https://${USER_LOGIN}.github.io/${REPO_NAME}/"

echo "==> Authenticated as: ${USER_LOGIN}"

# Ensure git repo & initial commit exist
if [ ! -d ".git" ]; then
  git init -b "${BRANCH}"
fi
git add -A
if ! git diff --cached --quiet; then
  git commit -m "Deploy HORIZON LEGENDS official showcase website"
fi

# Create public repository if it does not exist yet
if ! gh repo view "${FULL_REPO}" >/dev/null 2>&1; then
  echo "==> Creating public repository ${FULL_REPO}..."
  gh repo create "${REPO_NAME}" --public --source=. --remote=origin --push
else
  echo "==> Repository ${FULL_REPO} already exists; pushing ${BRANCH}..."
  if ! git remote get-url origin >/dev/null 2>&1; then
    git remote add origin "https://github.com/${FULL_REPO}.git"
  fi
  git push -u origin "${BRANCH}"
fi

# Enable GitHub Pages from main branch / (root)
echo "==> Configuring GitHub Pages on ${BRANCH} (/)..."
if gh api "repos/${FULL_REPO}/pages" >/dev/null 2>&1; then
  echo "GitHub Pages is already enabled."
else
  gh api -X POST "repos/${FULL_REPO}/pages" \
    -f "source[branch]=${BRANCH}" \
    -f "source[path]=/" >/dev/null
  echo "GitHub Pages enabled."
fi

echo ""
echo "=========================================================="
echo " Live URL (ready in ~1-2 min):"
echo "   ${PAGES_URL}"
echo ""
echo " Publish your first APK / Linux binary with:"
echo "   gh release create v0.1-alpha horizon-legends-v0.1-alpha.apk \\"
echo "     --repo ${FULL_REPO} --title \"HORIZON LEGENDS v0.1 Alpha\""
echo " Then paste the release URLs into RELEASE_CONFIG in app.js."
echo "=========================================================="
