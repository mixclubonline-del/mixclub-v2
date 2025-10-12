# Monorepo Import Workflow

This GitHub Actions workflow automates the import of code from multiple repositories into this monorepo structure while preserving full commit history.

## Overview

The workflow imports code from:
- `mixclubonline-del/mixclub-v2-live` → `apps/v2-live/`
- `mixclubonline-del/mixx-glass-studio` → `apps/studio/`

It uses `git-filter-repo` to rewrite the history of each source repository so all files appear under their respective `apps/` subdirectories, then merges this rewritten history into a new branch in this repository.

## Prerequisites

### Required Secret
You must configure a GitHub Personal Access Token (PAT) as a repository secret:

1. Create a PAT with `repo` scope:
   - Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate new token with `repo` scope (full control of private repositories)
   - Copy the token

2. Add it as a repository secret named `IMPORT_TOKEN`:
   - Go to this repository's Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `IMPORT_TOKEN`
   - Value: Paste your PAT
   - Click "Add secret"

### Source Repository Requirements
Ensure the latest code is pushed to both source repositories before running the import:
- `mixclubonline-del/mixclub-v2-live`
- `mixclubonline-del/mixx-glass-studio`

**Note**: The original edits may have started on lovable.ai, so verify all changes are pushed to GitHub first.

## How to Run

1. Navigate to the **Actions** tab in this repository
2. Select **"Monorepo Import"** from the workflows list
3. Click **"Run workflow"**
4. Configure the workflow inputs:
   - **branch_name**: Target branch name (default: `monorepo-import`)
   - **dry_run**: Set to `true` to test without pushing changes (default: `false`)
5. Click **"Run workflow"** to start

## Workflow Parameters

### `branch_name` (optional)
- Default: `monorepo-import`
- The name of the branch where imported code will be merged
- If the branch exists, it will be checked out and updated
- If it doesn't exist, it will be created

### `dry_run` (optional)
- Default: `false`
- When `true`: Performs the full import process but does NOT push changes
- Use this to verify the import will work correctly before actually importing

## What the Workflow Does

1. **Setup**
   - Checks out this repository with full history
   - Configures Git with Actions bot identity
   - Installs `git-filter-repo` tool

2. **Branch Management**
   - Creates or checks out the target import branch
   - Never modifies the `main` branch directly

3. **Import mixclub-v2-live**
   - Clones the source repository using `IMPORT_TOKEN`
   - Runs `git filter-repo --to-subdirectory-filter apps/v2-live`
   - Merges the rewritten history with `--allow-unrelated-histories`

4. **Import mixx-glass-studio**
   - Clones the source repository using `IMPORT_TOKEN`
   - Runs `git filter-repo --to-subdirectory-filter apps/studio`
   - Merges the rewritten history with `--allow-unrelated-histories`

5. **Verification**
   - Displays the directory structure of `apps/`
   - Shows the last 10 commits
   - Lists all branches

6. **Push** (unless dry_run=true)
   - Pushes the import branch to origin
   - Uses `--force-with-lease` for safety

## Safety Features

- **No destructive operations on main**: The workflow only creates/updates a separate branch
- **Dry run mode**: Test the import without making any permanent changes
- **Force-with-lease**: Prevents accidentally overwriting remote changes
- **Full history preservation**: All commits from both source repositories are retained
- **Repeatable**: Can be run multiple times to update imports

## After Running

1. Review the import branch that was created
2. Check that files are in the correct locations:
   - `apps/v2-live/` - Content from mixclub-v2-live
   - `apps/studio/` - Content from mixx-glass-studio
3. Verify commit history is preserved (check git log)
4. Create a Pull Request to merge the import branch into `main`
5. Review and merge the PR when ready

## Troubleshooting

### "IMPORT_TOKEN not found"
- Ensure you've added the Personal Access Token as a repository secret named `IMPORT_TOKEN`
- Verify the token has `repo` scope permissions

### "Repository not found" or "Authentication failed"
- Check that `IMPORT_TOKEN` has access to the private source repositories
- Verify the repository names are correct: `mixclubonline-del/mixclub-v2-live` and `mixclubonline-del/mixx-glass-studio`

### "Merge conflict"
- This may occur if running the import multiple times on the same branch
- Consider using a fresh branch name, or resolve conflicts manually

### Testing Changes
- Use `dry_run: true` first to verify everything works
- Check the workflow logs to see what would be imported
- Run again with `dry_run: false` to actually perform the import

## Technical Details

### git-filter-repo
This tool rewrites git history to move all files into a subdirectory. It's more powerful and safer than `git filter-branch` (which is deprecated).

Example: If the source repo has `README.md` at the root, after filtering it will be at `apps/v2-live/README.md` in the entire history.

### History Preservation (B Strategy)
The workflow follows the "B strategy" - merging complete histories:
- All commits from source repos are retained
- Commit SHAs are rewritten (due to path changes)
- Full git blame and history remain available
- Contributors and dates are preserved

### Why --allow-unrelated-histories?
This flag is required because the source repositories have completely separate git histories from this repository. Git normally prevents merging unrelated histories to avoid accidents, but in this case it's intentional.
