#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BRANCH_VALID=(production develop)

log_error() {
    echo -e "${RED}ERROR: $1${NC}"
    exit 1
}

log_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

log_info() {
    echo -e "${YELLOW}→ $1${NC}"
}

git config user.name "scarecr0wz"
git config user.email "fadel.yulis123@gmail.com"

CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
log_info "Current branch: $CURRENT_BRANCH"

VALID=false
for branch in "${BRANCH_VALID[@]}"; do
    if [ "$CURRENT_BRANCH" = "$branch" ]; then
        VALID=true
        break
    fi
done

if [ "$VALID" = false ]; then
    log_error "Must be on one of these branches: ${BRANCH_VALID[*]}"
fi

log_info "Staging files for analysis..."
git add .

# Initialize categories
FIXED=()
ADDED=()
IMPROVED=()
DOCS=()
CHORE=()

log_info "Analyzing changes..."

get_context() {
    local file=$1
    local filename=$(basename "$file" | sed 's/\..*//')
    # Ubah CamelCase atau snake_case jadi spasi dan huruf kecil
    local clean_name=$(echo "$filename" | sed -r 's/([a-z0-9])([A-Z])/\1 \2/g' | tr '[:upper:]' '[:lower:]' | tr '_' ' ')

    # Bersihkan kata-kata teknis yang repetitif
    clean_name=$(echo "$clean_name" | sed 's/ controller//g' | sed 's/ service//g' | sed 's/ model//g' | sed 's/ route//g' | sed 's/ page//g' | sed 's/ component//g')

    if [[ "$file" == backend/src/routes/* ]]; then echo "$clean_name endpoint";
    elif [[ "$file" == backend/src/middleware/* ]]; then echo "$clean_name middleware";
    elif [[ "$file" == backend/prisma/* ]]; then echo "database schema";
    elif [[ "$file" == frontend/src/pages/* ]]; then echo "$clean_name page";
    elif [[ "$file" == frontend/src/admin/* ]]; then echo "$clean_name admin";
    elif [[ "$file" == frontend/src/components/* ]]; then echo "$clean_name component";
    elif [[ "$file" == frontend/src/services/* ]]; then echo "$clean_name API client";
    elif [[ "$file" == docs/* ]] || [[ "$file" == *.md ]]; then echo "documentation";
    else echo "$clean_name";
    fi
}

while read -r status file; do
    # Skip common ignored files
    if [[ "$file" == "CHANGELOG.md" ]] || [[ "$file" == "package-lock.json" ]]; then continue; fi

    context=$(get_context "$file")

    case "$status" in
        A)
            if [[ "$file" == docs/* ]] || [[ "$file" == *.md ]]; then
                DOCS+=("Added $context")
            else
                ADDED+=("New $context")
            fi
            ;;
        M)
            if [[ "$file" == docs/* ]] || [[ "$file" == *.md ]]; then
                DOCS+=("Updated $context")
            elif [[ "$file" == *fix* ]]; then
                FIXED+=("Fixed $context")
            elif [[ "$file" == package.json ]] || [[ "$file" == sync.sh ]] || [[ "$file" == docker-compose.yml ]]; then
                CHORE+=("Updated configuration")
            else
                IMPROVED+=("Improved $context")
            fi
            ;;
        D)
            IMPROVED+=("Removed $context")
            ;;
    esac
done < <(git diff --cached --name-status)

# Prepare Commit Message
CHANGELOG_ENTRY=""
COMMIT_PREFIX="update"
COMMIT_MSG=""
SUMMARY_PARTS=()

if [ ${#FIXED[@]} -gt 0 ]; then
    CHANGELOG_ENTRY+="### Fixed\n"
    for item in "${FIXED[@]}"; do CHANGELOG_ENTRY+="- $item\n"; done
    COMMIT_PREFIX="fix"
    COMMIT_MSG="${FIXED[0]}"
    SUMMARY_PARTS+=("${#FIXED[@]} fixes")
fi

if [ ${#ADDED[@]} -gt 0 ]; then
    CHANGELOG_ENTRY+="### Added\n"
    for item in "${ADDED[@]}"; do CHANGELOG_ENTRY+="- $item\n"; done
    [ "$COMMIT_PREFIX" == "update" ] && COMMIT_PREFIX="feat"
    [ -z "$COMMIT_MSG" ] && COMMIT_MSG="${ADDED[0]}"
    SUMMARY_PARTS+=("${#ADDED[@]} additions")
fi

if [ ${#IMPROVED[@]} -gt 0 ]; then
    CHANGELOG_ENTRY+="### Improved\n"
    for item in "${IMPROVED[@]}"; do CHANGELOG_ENTRY+="- $item\n"; done
    [ -z "$COMMIT_MSG" ] && COMMIT_MSG="${IMPROVED[0]}"
    SUMMARY_PARTS+=("${#IMPROVED[@]} improvements")
fi

if [ ${#DOCS[@]} -gt 0 ]; then
    CHANGELOG_ENTRY+="### Docs\n"
    for item in "${DOCS[@]}"; do CHANGELOG_ENTRY+="- $item\n"; done
    [ "$COMMIT_PREFIX" == "update" ] && [ ${#FIXED[@]} -eq 0 ] && [ ${#ADDED[@]} -eq 0 ] && COMMIT_PREFIX="docs"
    [ -z "$COMMIT_MSG" ] && COMMIT_MSG="${DOCS[0]}"
    SUMMARY_PARTS+=("${#DOCS[@]} docs")
fi

if [ ${#CHORE[@]} -gt 0 ]; then
    [ -z "$CHANGELOG_ENTRY" ] && CHANGELOG_ENTRY+="### Others\n"
    for item in "${CHORE[@]}"; do
        if [[ "$CHANGELOG_ENTRY" != *"$item"* ]]; then
            CHANGELOG_ENTRY+="- $item\n"
        fi
    done
    [ "$COMMIT_PREFIX" == "update" ] && [ ${#FIXED[@]} -eq 0 ] && [ ${#ADDED[@]} -eq 0 ] && [ ${#DOCS[@]} -eq 0 ] && COMMIT_PREFIX="chore"
    [ -z "$COMMIT_MSG" ] && COMMIT_MSG="${CHORE[0]}"
    SUMMARY_PARTS+=("${#CHORE[@]} chores")
fi

TOTAL_CHANGES=$((${#FIXED[@]} + ${#ADDED[@]} + ${#IMPROVED[@]} + ${#DOCS[@]} + ${#CHORE[@]}))

if [ $TOTAL_CHANGES -eq 0 ]; then
    log_info "No changes to sync."
    exit 0
fi

# Fallback if manual message provided
if [ -n "$1" ]; then
    FINAL_COMMIT_MSG="$COMMIT_PREFIX: $1"
    CHANGELOG_ENTRY="- $1\n"
else
    if [ $TOTAL_CHANGES -le 1 ]; then
        FINAL_COMMIT_MSG="$COMMIT_PREFIX: $COMMIT_MSG"
    else
        SUMMARY_TEXT=$(IFS=', '; echo "${SUMMARY_PARTS[*]}")
        OTHERS_COUNT=$((TOTAL_CHANGES - 1))
        FINAL_COMMIT_MSG="$COMMIT_PREFIX: $COMMIT_MSG (+$OTHERS_COUNT lainnya: $SUMMARY_TEXT)"
    fi
fi

log_info "Running git commit..."
git commit -m "$FINAL_COMMIT_MSG" -m "$(echo -e "$CHANGELOG_ENTRY")" || log_error "Nothing to commit"
log_success "Commit created: $FINAL_COMMIT_MSG"

log_info "Pushing to origin $CURRENT_BRANCH..."
git push origin "$CURRENT_BRANCH" || log_error "Failed to push"
log_success "Pushed to origin"

log_info "Merging to master..."
git checkout master
git pull origin master
git merge "$CURRENT_BRANCH" --no-edit || log_error "Merge conflict"
git push origin master
log_success "Merged and pushed to master"

log_info "Returning to $CURRENT_BRANCH..."
git checkout "$CURRENT_BRANCH"
log_success "Returned to branch"

# Post-sync (Restart containers)
log_info "Restarting CMS containers..."
docker restart cms-api cms-frontend || log_info "Could not restart containers (maybe not running)"
log_success "Sync complete!"
