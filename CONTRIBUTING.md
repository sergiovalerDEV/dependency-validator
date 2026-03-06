# Contributing

## Development Setup

```bash
git clone https://github.com/sergiovalerdev/dependency-validator.git
cd dependency-validator
npm install
```

## Scripts

```bash
npm run build       # Build with tsup
npm test            # Run tests
npm run test:watch  # Run tests in watch mode
npm run lint        # Lint with ESLint
npm run lint:fix    # Auto-fix lint issues
npm run format      # Format with Prettier
npm run typecheck   # TypeScript type checking
npm run cli         # Run the CLI locally
```

## Testing

Tests use Vitest. Fixtures are in `tests/fixtures/`.

```bash
npm test
```

## Pull Request Guidelines

1. Fork the repository
2. Create a feature branch from `main`
3. Write tests for new functionality
4. Ensure all tests pass (`npm test`)
5. Ensure code passes lint (`npm run lint`)
6. Ensure types are correct (`npm run typecheck`)
7. Submit a pull request
