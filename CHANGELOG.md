# Changelog

## 1.0.0 (2026-03-05)

### Features

- Analyze dependency hygiene and supply chain security
- Parse `package.json`, `package-lock.json` (v2/v3), and `yarn.lock` (v1)
- Detect non-existent packages and versions on the npm registry
- Detect git, file, and custom registry dependencies
- Security score calculation (0-100)
- CLI with `--ci`, `--strict`, `--min-score`, `--json`, and `--verbose` flags
- Programmatic API for integration
- Console and JSON output formats
