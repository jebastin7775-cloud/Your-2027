# Contributing to Your 2027

Thank you for helping make **Your 2027** a calmer, more helpful open-source habit and growth tracker.

## Guidelines

1. **Keep it universal**: Never hardcode personal names, emails, habits, or private data into the codebase.
2. **Respect privacy & security**: Never commit `.env` files, API keys, or credentials. Maintain per-user isolation in all database queries and rules.
3. **Preserve the aesthetic**: Keep the UI calm, uncluttered, mobile-first, and accessible, with `prefers-reduced-motion` support for all animations.
4. **Test your changes**: Run `npm test` and `npm run build` before submitting a pull request.

## Pull Request Process

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Make your changes with clear TypeScript types and modular components.
3. Add or update unit tests for new logic.
4. Open a pull request describing what changed and why.
