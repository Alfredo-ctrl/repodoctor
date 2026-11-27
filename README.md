# RepoDoctor

I point it at a project folder and it tells me what's missing before I publish it: README, license, run instructions, screenshots, git, tests, and any obvious secrets left in the code.

It runs 9 checks and shows which ones pass and which ones don't. That's all the score is: passed checks out of 9, times 100, every check weighing the same. 90 and up is excellent, 75 healthy, 55 needs polish, below that risky. When everything passes it just says "All 9 checks passed." — no pep talk.

## What each check actually looks for

- **Git repository**: the folder itself is a git repo.
- **README**: there is one.
- **Run instructions**: the README has a Run/Usage heading with a code block under it. A README that just mentions the word "run" somewhere ("no need to run anything") does not pass.
- **Screenshots**: at least one image under `assets/`, `screenshots/` or `images/`.
- **License**: a LICENSE file exists.
- **Git ignore**: a `.gitignore` exists.
- **Project metadata**: `package.json`, `pyproject.toml`, `requirements.txt` or `setup.py`.
- **Check script**: `package.json` has a non-empty `check` or `test` script. Having a `start` script alone does not pass.
- **No obvious secrets**: no real `.env` file tracked, and no long, varied secret-looking value assigned to `api_key`, `secret`, `password` or `token`. `.env.example` is ignored on purpose, and placeholders like `change-me` or `example` don't count. It is a heuristic, not a guarantee — a real secret with a short value can slip through, and a long random-looking string that isn't a secret can still be flagged.

## Install From a Clone

```bash
git clone https://github.com/Alfredo-ctrl/repodoctor.git
cd repodoctor
npm link
```

## Usage

Audit the current folder:

```bash
repodoctor
```

Audit another project:

```bash
repodoctor /path/to/project
```

Export JSON:

```bash
repodoctor --json
```

Write a Markdown report:

```bash
repodoctor --markdown --output repo-health-report.md
```

## Example Output

This is the real output of auditing the included example (`node bin/repodoctor.js examples/sample-project`). The sample is a tiny notes CLI on purpose — a README with run instructions and a `.gitignore`, but no LICENSE, no screenshots, no check script, and not a git repo of its own — so those four checks warn:

```text
RepoDoctor

Project: .../examples/sample-project
Score: 56/100
Status: needs polish

Checks
WARN Git repository
OK   README
OK   Run instructions
WARN Screenshots
WARN License
OK   Git ignore
OK   Project metadata
WARN Check script
OK   No obvious secrets

Suggested fixes
1. Initialize git so history and remotes are visible.
2. Add at least one screenshot under assets/ or screenshots/.
3. Add a LICENSE file so people know how they can use the project.
4. Add a repeatable check or test command.
```

(The `Project:` line shows your absolute path; the rest is literal.)

## Tests

```bash
npm test
```

## Author

Alfredo Ramos Olivan
