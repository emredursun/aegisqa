# Contributing to AegisQA

## Development Workflow

1. **Fork and Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/aegisqa.git
   cd aegisqa
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Follow coding standards in `CLAUDE.md`
   - Write tests for new features
   - Update documentation

4. **Run Tests**
   ```bash
   # UI tests
   npm run test:ui

   # API tests
   cd api-automation && ./mvnw test
   ```

5. **Commit Changes**
   ```bash
   git commit -m "feat: add your feature description"
   ```
   Follow [Conventional Commits](https://www.conventionalcommits.org/)

6. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

## Commit Message Format

```
<type>: <description>

[optional body]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `chore`: Maintenance tasks

## Code Style

- **TypeScript:** Use strict mode, add types to all functions
- **Java:** Follow standard Java conventions, use Lombok annotations
- **Tests:** Follow AAA pattern (Arrange-Act-Assert)
- **Comments:** Explain "why" not "what"

## Pull Request Checklist

- [ ] Tests pass locally
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] No merge conflicts

## Questions?

Contact: info.emredursun@gmail.com
