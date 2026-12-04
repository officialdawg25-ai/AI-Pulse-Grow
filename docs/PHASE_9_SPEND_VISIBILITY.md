# Phase 9 — AI spend visibility

**Status: owner/admin cost ledger enabled.**

- AI usage events and outstanding reservations are now visible only to workspace owners/admins.
- Regular members cannot read provider costs or pending reservation details.
- Settings displays month-to-date recorded usage, pending reservations and the configured monthly ceiling.
- The monthly ceiling is hard-stop enabled. A zero ceiling blocks model generation.
- No usage is currently recorded because no provider key, model/pricing configuration or non-zero spend ceiling has been supplied.
\nThe configured threshold is surfaced as an in-app warning when recorded usage plus held reservations reaches the selected percentage. No email, SMS or push alert is configured.\n