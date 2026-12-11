# Image Processing Workbench
Computer Graphics Practical Assessment — Question 08. Ten-member project starter, v0.1.0.

**Status:** scaffold only. The interface and operation modules are placeholders, not finished assignment functionality. Implement the ten work packages in `docs/issues/`. `docs/architecture.md` defines the API and decisions.

## Run locally
Prerequisites: Git, Node.js 22+, Python 3. No npm runtime dependencies.

```sh
npm ci
npm run check
npm test
npm start
```
Open http://127.0.0.1:8000. On Windows, if `python` is unavailable but `py` works, use `py -m http.server 8000 --bind 127.0.0.1`. Stop with Ctrl+C. Do not open index.html via file:// because ES modules require an HTTP origin.

## Kickoff
1. Clone the existing GitHub repository and check `git status`, `git remote -v` and default branch. Copy all starter files (including `.github`, `.gitignore`, `.editorconfig`) into the clone on `chore/project-bootstrap`; preserve existing content, review collisions, never overwrite `.git`.
2. Run the checks above, commit and push the branch; open a pull request to main. If the repository has no commits, create the initial commit on main and push main first, then enable protections.
3. Invite all ten collaborators; enable Issues, Actions and branch protection where plan permits. Require a peer review and passing CI / test check after its first successful run. Do not permit force pushes; use squash merge. If protection unavailable, enforce through team review agreement.
4. Use the issue importer below, assign each issue to a real GitHub username and add issues to a project board (Backlog, Ready, In progress, In review, Done). Do not start dependent work before API agreement.

## Issue publication (optional GitHub CLI)
Install GitHub CLI (`winget install --id GitHub.cli -e` on Windows; reopen terminal), authenticate with `gh auth login`, choose GitHub.com, HTTPS and browser login. Run from repository root:

```sh
npm run issues:preview
npm run issues:create -- OWNER/REPO
```
Replace OWNER/REPO with the exact target. The second command creates ten issues with acceptance criteria; it requires permission and enabled Issues. Existing open or closed issues with matching `[WB-xx]` prefixes are skipped. Run serially, not concurrently. If a creation fails, rerun after fixing the problem. Assign members manually; owner numbers are placeholders. Alternatively paste the Markdown bodies from `docs/issues/` into GitHub manually using titles in manifest.json.

## Member workflow
```sh
git switch main
git pull --ff-only
git switch -c feature/wb-04-grayscale-threshold
# implement and test your assigned issue
npm run check
npm test
git add src/operations/grayscale-threshold.js tests/grayscale-threshold.test.js
git commit -m "feat: implement grayscale and threshold"
git push -u origin feature/wb-04-grayscale-threshold
```
Open PR, reference `Closes #<actual issue number>`, request peer review, merge only with passing CI. Avoid editing other members' modules without agreement. Every member supplies tests and presentation evidence.

## References
- Provided Computer Graphics Practical Assessment, Question 08 and General Requirements.
- Canvas pixel manipulation: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas
- Node test runner: https://nodejs.org/api/test.html
- GitHub Actions Node.js: https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs
- GitHub CLI issue creation: https://cli.github.com/manual/gh_issue_create
- GitHub CLI API: https://cli.github.com/manual/gh_api
- Image asset attribution: `assets/ATTRIBUTION.md`.
