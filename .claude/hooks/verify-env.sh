#!/usr/bin/env bash
# verify-env.sh — Diagnostic script for the /dev-doctor skill.
# Outputs a JSON report with pass/fail/warn status for each environment check.
# No external dependencies (no jq). Constructs JSON with printf.

# We do NOT use set -e because individual check failures are expected and handled.
set -uo pipefail

###############################################################################
# Helpers
###############################################################################

# Accumulator for JSON check objects
CHECKS=""

# Append a check result to the CHECKS accumulator.
# Usage: add_check "id" "name" "status" "version" "message"
# version can be empty string for N/A
add_check() {
  local id="$1" name="$2" status="$3" version="$4" message="$5"

  # Add comma separator if not the first entry
  if [ -n "$CHECKS" ]; then
    CHECKS="${CHECKS},"
  fi

  # Escape any double quotes in message (defensive)
  message="${message//\"/\\\"}"

  if [ -z "$version" ]; then
    CHECKS="${CHECKS}{\"id\":\"${id}\",\"name\":\"${name}\",\"status\":\"${status}\",\"version\":null,\"message\":\"${message}\"}"
  else
    CHECKS="${CHECKS}{\"id\":\"${id}\",\"name\":\"${name}\",\"status\":\"${status}\",\"version\":\"${version}\",\"message\":\"${message}\"}"
  fi
}

###############################################################################
# Check 1: nvm
###############################################################################

nvm_status="fail"
nvm_version=""
nvm_message="nvm is not installed"

# nvm is a shell function, not a binary. Try to source it.
NVM_SH=""
if [ -n "${NVM_DIR:-}" ] && [ -s "${NVM_DIR}/nvm.sh" ]; then
  NVM_SH="${NVM_DIR}/nvm.sh"
elif [ -s "${HOME}/.nvm/nvm.sh" ]; then
  NVM_SH="${HOME}/.nvm/nvm.sh"
fi

if [ -n "$NVM_SH" ]; then
  # shellcheck disable=SC1090
  source "$NVM_SH" 2>/dev/null || true
  if command -v nvm &>/dev/null; then
    nvm_version=$(nvm --version 2>/dev/null || echo "")
    if [ -n "$nvm_version" ]; then
      nvm_status="pass"
      nvm_message="nvm is installed"
    fi
  fi
fi

add_check "nvm" "Node Version Manager (nvm)" "$nvm_status" "$nvm_version" "$nvm_message"

###############################################################################
# Check 2: Node.js
###############################################################################

if command -v node &>/dev/null; then
  node_version=$(node --version 2>/dev/null || echo "")
  add_check "node" "Node.js" "pass" "$node_version" "Node.js is installed"
else
  add_check "node" "Node.js" "fail" "" "Node.js is not installed"
fi

###############################################################################
# Check 3: npm
###############################################################################

if command -v npm &>/dev/null; then
  npm_version=$(npm --version 2>/dev/null || echo "")
  add_check "npm" "npm" "pass" "$npm_version" "npm is installed"
else
  add_check "npm" "npm" "fail" "" "npm is not installed"
fi

###############################################################################
# Check 4: Git
###############################################################################

if command -v git &>/dev/null; then
  # git --version outputs "git version 2.50.1" — extract the version number
  git_version_raw=$(git --version 2>/dev/null || echo "")
  git_version="${git_version_raw#git version }"
  add_check "git" "Git" "pass" "$git_version" "Git is installed"
else
  add_check "git" "Git" "fail" "" "Git is not installed"
fi

###############################################################################
# Check 5: Homebrew
###############################################################################

if command -v brew &>/dev/null; then
  # brew --version outputs "Homebrew 4.5.0\nHomebrew/..." — take first line, strip prefix
  brew_version_raw=$(brew --version 2>/dev/null | head -1 || echo "")
  brew_version="${brew_version_raw#Homebrew }"
  add_check "homebrew" "Homebrew" "pass" "$brew_version" "Homebrew is installed"
else
  add_check "homebrew" "Homebrew" "fail" "" "Homebrew is not installed"
fi

###############################################################################
# Check 6: GitHub CLI (gh)
###############################################################################

gh_installed=false
if command -v gh &>/dev/null; then
  gh_installed=true
  # gh --version outputs "gh version 2.70.0 (2025-...)" — extract version
  gh_version_raw=$(gh --version 2>/dev/null | head -1 || echo "")
  gh_version=$(echo "$gh_version_raw" | sed -E 's/gh version ([^ ]+).*/\1/')
  add_check "gh" "GitHub CLI (gh)" "pass" "$gh_version" "GitHub CLI is installed"
else
  add_check "gh" "GitHub CLI (gh)" "fail" "" "GitHub CLI is not installed"
fi

###############################################################################
# Check 7: gh auth status
###############################################################################

gh_authed=false
if [ "$gh_installed" = true ]; then
  gh_auth_output=$(gh auth status 2>&1 || true)
  if echo "$gh_auth_output" | grep -qi "logged in"; then
    gh_authed=true
    # Extract username if possible: "Logged in to github.com account username"
    gh_user=$(echo "$gh_auth_output" | grep -oi "account [^ ]*" | head -1 | sed 's/account //')
    if [ -n "$gh_user" ]; then
      add_check "gh_auth" "GitHub Authentication" "pass" "" "Authenticated as ${gh_user}"
    else
      add_check "gh_auth" "GitHub Authentication" "pass" "" "Authenticated with GitHub"
    fi
  else
    add_check "gh_auth" "GitHub Authentication" "fail" "" "GitHub CLI is not authenticated"
  fi
else
  add_check "gh_auth" "GitHub Authentication" "fail" "" "Skipped — GitHub CLI is not installed"
fi

###############################################################################
# Check 8: wunderkind-co org access
###############################################################################

if [ "$gh_authed" = true ]; then
  gh_org_output=$(gh org list 2>&1 || true)
  if echo "$gh_org_output" | grep -q "wunderkind-co"; then
    add_check "gh_org" "Wunderkind GitHub Org Access" "pass" "" "Access to wunderkind-co confirmed"
  else
    add_check "gh_org" "Wunderkind GitHub Org Access" "fail" "" "wunderkind-co not found in your GitHub organizations"
  fi
else
  add_check "gh_org" "Wunderkind GitHub Org Access" "fail" "" "Skipped — GitHub CLI is not authenticated"
fi

###############################################################################
# Check 9: Go (GAR prerequisite)
###############################################################################

go_installed=false
if command -v go &>/dev/null; then
  go_installed=true
  # "go version go1.24.0 darwin/arm64" → "go1.24.0"
  go_version_raw=$(go version 2>/dev/null || echo "")
  go_version=$(echo "$go_version_raw" | awk '{print $3}')
  add_check "go" "Go" "pass" "$go_version" "Go is installed"
else
  add_check "go" "Go" "fail" "" "Go is not installed"
fi

###############################################################################
# Check 10: GAR utility
###############################################################################

if [ "$go_installed" = true ]; then
  GAR_BIN="${GOPATH:-$HOME/go}/bin/gar"
  if command -v gar &>/dev/null || [ -x "$GAR_BIN" ]; then
    add_check "gar" "GAR utility" "pass" "" "gar is installed"
  else
    add_check "gar" "GAR utility" "fail" "" "gar is not installed"
  fi
else
  add_check "gar" "GAR utility" "fail" "" "Skipped — Go is not installed"
fi

###############################################################################
# Check 11: GAR npm alias in shell profile
###############################################################################

gar_alias_found=false
for profile in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.bash_profile"; do
  if [ -f "$profile" ] && grep -q "gar npm" "$profile" 2>/dev/null; then
    gar_alias_found=true
    break
  fi
done

if [ "$gar_alias_found" = true ]; then
  add_check "gar_npm_alias" "GAR npm alias" "pass" "" "npm alias routing through gar is configured"
else
  add_check "gar_npm_alias" "GAR npm alias" "fail" "" "npm alias routing through gar is not configured"
fi

###############################################################################
# Check 12: gcloud CLI
###############################################################################

gcloud_installed=false
if command -v gcloud &>/dev/null; then
  gcloud_installed=true
  # "Google Cloud SDK 500.0.0" → "500.0.0"
  gcloud_version_raw=$(gcloud version 2>/dev/null | head -1 || echo "")
  gcloud_version="${gcloud_version_raw#Google Cloud SDK }"
  add_check "gcloud" "gcloud CLI" "pass" "$gcloud_version" "gcloud is installed"
else
  add_check "gcloud" "gcloud CLI" "fail" "" "gcloud is not installed"
fi

###############################################################################
# Check 13: gcloud project set to wunderkind-dev
###############################################################################

if [ "$gcloud_installed" = true ]; then
  gcloud_project=$(gcloud config get-value project 2>/dev/null || echo "")
  # gcloud sometimes prints "(unset)" on stderr; normalize
  if [ "$gcloud_project" = "wunderkind-dev" ]; then
    add_check "gcloud_project" "gcloud project" "pass" "" "Project set to wunderkind-dev"
  elif [ -n "$gcloud_project" ] && [ "$gcloud_project" != "(unset)" ]; then
    add_check "gcloud_project" "gcloud project" "fail" "" "Project is set to ${gcloud_project}, expected wunderkind-dev"
  else
    add_check "gcloud_project" "gcloud project" "fail" "" "No gcloud project configured — run gcloud init"
  fi
else
  add_check "gcloud_project" "gcloud project" "fail" "" "Skipped — gcloud is not installed"
fi

###############################################################################
# Check 14: Application Default Credentials
###############################################################################

if [ "$gcloud_installed" = true ]; then
  if [ -f "$HOME/.config/gcloud/application_default_credentials.json" ]; then
    add_check "gcloud_adc" "Application Default Credentials" "pass" "" "Application Default Credentials are configured"
  else
    add_check "gcloud_adc" "Application Default Credentials" "fail" "" "Application Default Credentials not found — run gcloud auth application-default login"
  fi
else
  add_check "gcloud_adc" "Application Default Credentials" "fail" "" "Skipped — gcloud is not installed"
fi

###############################################################################
# Output JSON
###############################################################################

printf '{"checks":[%s]}\n' "$CHECKS"
