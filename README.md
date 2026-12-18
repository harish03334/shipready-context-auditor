# 🚀 ShipReady Context Auditor

**Automated Jira release-readiness auditing powered by Atlassian Forge, Rovo, n8n, Google Gemini, and strict SOP-2026 compliance rules.**

Built for **Codegeist 2026: Build with context. Ship with confidence.**

---

## 📌 Overview
Fast-moving engineering teams often ship features under tight sprint deadlines—where critical deployment checks like database rollback scripts, load-testing benchmarks, webhook security, or QA sign-offs get overlooked inside Jira tickets.

**ShipReady Context Auditor** turns release governance into an instant, hands-free workflow directly inside Atlassian Jira. Whenever a Jira issue or Product Discovery idea is audited, the system automatically extracts ticket context, evaluates it against **6 mandatory engineering release rules (SOP-1 through SOP-6)**, updates Jira labels and comments automatically, and logs a real-time compliance ledger with **zero manual data entry**.

---

## ✨ Key Features
- **Automatic Context Extraction:** Captures live Jira issue and Product Discovery idea context (`ticket_key`, `summary`, and technical release `description`) via Atlassian Forge & Rovo.
- **6-Point SOP-2026 Release Audit:**
  1. **SOP-1 (Rollback & DB):** Verifies explicit rollback scripts/steps and database snapshot readiness.
  2. **SOP-2 (Payment & Webhooks):** Checks signature validation, idempotency keys, and secret management.
  3. **SOP-3 (API Load & Rate Limits):** Validates staging load-test benchmarks and rate-limiting protection.
  4. **SOP-4 (QA & Edge Cases):** Confirms verified QA sign-off and edge-case testing.
  5. **SOP-5 (Monitoring & Alerts):** Ensures live observability, alerting, and post-deploy checks.
  6. **SOP-6 (Compliance & RBAC):** Enforces access controls and PII redaction standards.
- **Automated Jira Governance:** Automatically applies **`shipready-approved`** (`GO`) or **`shipready-blocked`** (`NO-GO`) labels directly onto the Jira item and posts a detailed audit summary.
- **Zero-Touch Audit Ledger:** Automatically logs both incoming Jira tickets (`jira` tab) and structured compliance scorecards (`Audit_results` tab) into Google Sheets for engineering managers.

---

## 🏗️ Architecture & Workflow
```text
[Atlassian Jira / Product Discovery]
        │
        ▼ (Triggers Forge App / Rovo Agent)
[n8n Webhook: Start automation]
        │
        ▼
[codegeist-Knowledge AI Agent + Google Gemini] ──► Evaluates SOP-1 to SOP-6
        │
        ├──► [Google Sheets: Incoming jira ticket] (Logs raw ticket context)
        ├──► [Google Sheets: Audit_results] (Logs GO/NO-GO verdict & violations)
        │
        ▼
[n8n Respond Webhook] ──► Applies `shipready-approved` / `shipready-blocked` label & comment in Jira
```

---

## 🛠️ Tech Stack
- **Atlassian Platform:** Atlassian Forge, Atlassian Rovo Agent, Jira Cloud / Jira Product Discovery
- **AI & Orchestration:** n8n Cloud, Google Gemini Chat Model
- **Audit Storage:** Google Sheets API
- **Languages & Protocols:** JavaScript / Node.js, REST APIs, JSON, Webhooks

---

## 📂 Repository Structure
```text
shipready-context-auditor/
├── manifest.yml              # Atlassian Forge app & Rovo agent configuration
├── src/                      # Forge resolver & Jira context extraction logic
├── workflow/
│   └── shipready-context.json # Exported n8n orchestration workflow
└── README.md
```

---

## 🧪 How to Test
1. **Install the App:** Install **ShipReady Context Auditor** onto your Jira Cloud site using the Atlassian Developer Console Installation Link (`App ID: 5945ebb0-13d7-449e-b5c0-b600bc0ccfe8`).
2. **Open a Jira Item:** Navigate to any Jira issue or Product Discovery idea in your project.
3. **Trigger the Audit:** Launch **ShipReady Context Auditor** or click **Ask Rovo** and prompt:
   > *"Audit this item for release readiness."*
4. **Verify Both Outcomes:**
   - **Blocked (`NO-GO`) Path:** Test a ticket missing rollback steps or QA sign-off -> the agent flags blocking violations and applies **`shipready-blocked`**.
   - **Approved (`GO`) Path:** Test a ticket containing complete SOP-1 through SOP-6 release details -> the agent approves deployment and applies **`shipready-approved`**.

---

## 🎥 Demo Video
Watch the full end-to-end walkthrough on YouTube: [ShipReady Context Auditor Demo](
https://youtu.be/Ne-7gAg2fhU)

---

## 👤 Author
**Hariesh Periya Prabhu E**  
- GitHub: [@harish03334](https://github.com)
