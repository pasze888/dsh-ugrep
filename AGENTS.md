# DSH ugrep maintenance

## Before editing

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before changing service wrappers, shell detection, shims, or tests. Check the target DSH and third-party launcher versions rather than assuming stable APIs.
- Keep this a standalone JavaScript ESM plugin. Prefer Node built-ins; avoid adding a build step or runtime dependencies.

## Preserve execution semantics

- Prepend a directory to the target process PATH. Never rewrite command text, change the host PATH, replace system binaries, edit shell profiles, or alter sandbox and approval policies.
- Leave unrelated requests and requests without ugrep unchanged. Preserve existing environment entries, avoid duplicate PATH entries, and do not mutate caller-owned objects.
- On disposal, stop injecting without overwriting wrappers installed later by other plugins.
- Keep `exec -a grep` and quoted `"$@"` in both shims. `-G --hidden` alone breaks GNU `-Z` semantics. Preserve LF and executable mode.

## Verify and document

- Use the [test instructions](CONTRIBUTING.md#测试) for the affected platform. Run both suites for shared changes. Add a regression test for each compatibility fix.
- Distinguish simulated Windows checks from native execution and DSH integration. Report skipped checks; do not promote Windows support based on simulation.
- Update [README.md](README.md) for user-facing behavior, [CONTRIBUTING.md](CONTRIBUTING.md) for integration or test changes, and [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
- Use Conventional Commits. Do not push, publish, or modify a DSH profile without user authorization.
