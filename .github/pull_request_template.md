## 📋 Description

<!-- Provide a clear, concise description of what this PR does. -->

**What changed:**


**Why:**


---

## 🔗 Related Issues

<!-- Link related issues/tickets. Use "Closes #123" to auto-close. -->

- Closes #
- Related to #

---

## 🧪 Testing

### Test Coverage

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] API schema validation tests pass
- [ ] UI automation tests pass
- [ ] Manual testing completed

### Test Commands Run

```bash
# API tests
cd api-automation && mvn clean test

# UI tests
cd ui-automation && npx playwright test

# Schema sync validation
cd api-automation && mvn test -Dgroups=schema-sync
```

### Test Results

<!-- Paste test summary or link to CI run -->

| Suite | Pass | Fail | Skip |
|-------|------|------|------|
| API   |      |      |      |
| UI    |      |      |      |

---

## 📁 Changed Files

### New Files
- 

### Modified Files
- 

### Deleted Files
- 

---

## ✅ Quality Checklist

### Code Quality
- [ ] Code follows project conventions and style guide
- [ ] No hardcoded credentials or secrets in source code
- [ ] No `console.log` / `System.out.println` left in production code
- [ ] Proper error handling with descriptive messages
- [ ] TypeScript types are explicit (no `any` without justification)
- [ ] Java code follows existing package/naming conventions

### Documentation
- [ ] JSDoc / Javadoc added for public methods
- [ ] README updated (if applicable)
- [ ] Inline comments for complex logic

### Security
- [ ] No API keys, passwords, or tokens in code
- [ ] Sensitive config loaded from environment variables
- [ ] `.env` files are in `.gitignore`

### CI/CD
- [ ] All CI checks pass
- [ ] No new warnings introduced
- [ ] Build artifacts are clean

---

## 🖼️ Screenshots / Evidence

<!-- For UI changes, attach before/after screenshots. -->
<!-- For API changes, attach relevant request/response samples. -->

---

## 📝 Reviewer Notes

<!-- Any context that would help reviewers understand your decisions. -->

---

## 🚀 Deployment Notes

<!-- Any special steps needed for deployment? Database migrations? Config changes? -->

- [ ] No special deployment steps required
- [ ] Environment variables need to be added: `___`
- [ ] Database migration required
- [ ] Config file changes required

---

> **Review Guidelines:** Please verify test coverage, security implications, and adherence to the [Enhancement Plan](./AegisQA%20-%20Comprehensive%20Enhancement%20Plan.md).
