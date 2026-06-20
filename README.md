# postman-api-automation

> REST API test automation using **Postman Collections + Newman CLI**, with GitHub Actions CI/CD

[![API Tests](https://github.com/awadhesh-jha/postman-api-automation/actions/workflows/api-tests.yml/badge.svg)](https://github.com/awadhesh-jha/postman-api-automation/actions/workflows/api-tests.yml)
![Newman](https://img.shields.io/badge/Newman-6.x-orange?logo=postman)
![Node](https://img.shields.io/badge/Node.js-20-green?logo=node.js)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## Features

- **Postman Collection v2.1** with organised folders (Auth, Read, Write, Resources)
- **Pre-request & test scripts** — schema validation, response time SLAs, variable chaining
- **Multi-environment** — Staging and Production environment files
- **Newman CLI runner** with `--env`, `--folder`, `--bail` flags for flexible execution
- **HTMLExtra reports** — dark-theme HTML reports with request/response details
- **JUnit XML output** — consumed by GitHub Actions test summary and PR comments
- **GitHub Actions CI** — validate → smoke → regression → publish summary → Slack notify

---

## Project Structure

```
postman-api-automation/
├── collections/
│   └── users-api.collection.json    # Main Postman collection (all requests + test scripts)
├── environments/
│   ├── staging.environment.json     # Staging vars (committed — no secrets)
│   └── production.environment.json  # Production vars (gitignored — use GitHub Secrets)
├── scripts/
│   └── run-tests.js                 # Newman runner with HTML + JUnit reporting
├── reports/                         # Generated at runtime (gitignored)
├── .github/workflows/
│   └── api-tests.yml                # CI pipeline
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+

### Install

```bash
git clone https://github.com/awadhesh-jha/postman-api-automation.git
cd postman-api-automation
npm ci
```

### Run tests

```bash
# All tests against staging (default)
npm test

# Specific environment
npm run test:staging
npm run test:production

# Specific folder only
npm run test:auth

# Smoke (read-only endpoints, bail on first failure)
npm run test:smoke

# Stop at first failure
npm run test:bail
```

### Reports

HTML reports are written to `reports/` after each run. Open the `.html` file in a browser for the full dark-theme report with request/response details.

---

## Collection Overview

| Folder | Requests | Coverage |
|--------|----------|----------|
| 🔐 Authentication | Login (valid), Login (no password), Register | Auth token flow, 400 errors |
| 👤 Users — Read | GET list, GET by id, GET 404, GET page 2 | Pagination, schema, 404 |
| ✏️ Users — Write | POST create, PUT update, PATCH partial, DELETE | Full CRUD, 201/204 |
| 📦 Resources | GET list, GET by id | Schema assertions |

---

## CI/CD Pipeline

```
push / PR → validate-collection (JSON lint)
               └─► smoke (GET endpoints only, bail)
                     └─► regression (full collection)
                               └─► publish-summary (PR comment)
                                        └─► slack notify (failure, main only)
```

Secrets required in GitHub repo settings:

| Secret | Purpose |
|---|---|
| `ADMIN_EMAIL` | Admin test user email |
| `ADMIN_PASSWORD` | Admin test user password |
| `USER_EMAIL` | Standard test user email |
| `USER_PASSWORD` | Standard test user password |
| `SLACK_WEBHOOK_URL` | Failure notifications |

---

## Author

**Awadhesh Jha** — Senior QA Automation Engineer  
[LinkedIn](https://linkedin.com/in/awadhesh-jha) · [Portfolio](https://awadhesh-jha.github.io)
