# Security and Design Review Summary

**Reviewed:** 2026-12-31
**Scope:** Existing shopping-cart app security risks and `architecture.md` alignment with `requirements.md` and Jira story KAN-1. No application code was changed.

## Security finding

### Medium: Item-name DOM injection

- **Location:** `index.html`, lines 114-115 and 179-190
- **Confidence:** 9/10
- **Finding:** An item name obtained from the form is interpolated into an HTML string and assigned to `itemsList.innerHTML` without escaping. If attacker-controlled text reaches this value, it can create executable markup in the page origin.
- **Impact:** DOM-based script execution in the browser. The current app keeps cart data in memory and accepts names through a local form, which limits the present attack path; the risk increases if names are later loaded from an untrusted source or shared.
- **Recommendation:** Render user-provided names as text with DOM APIs (for example, `textContent`) rather than treating them as HTML. This was not changed as part of this review.

## Architecture and requirements review

### Requirement gap: documentation claims can drift

`architecture.md` proposes a generated guide based on a marked documentation block in `index.html`, plus automated execution of representative examples against the actual app. Its freshness check can detect a missing guide or a guide that differs from that source block. Its behavior tests can detect mismatches for the scenarios they execute.

However, the source block also contains prose and limitations, while the tests cover only representative examples. A prose claim or an untested limitation could become inaccurate while the generated guide remains fresh and all listed examples still pass. This leaves a gap against KAN-1's requirement that the guide describe current cart behavior.

**Recommendation:** Tie every documented behavior claim and limitation to an automated example/assertion against the real `index.html` app, or clearly limit the guide's claims to tested behavior. Ensure the test harness loads the committed page and exercises its real handlers rather than a test-only cart model.

### Suggestions

- Fail generation clearly when the marked documentation block is missing, malformed, or duplicated.
- Add a check for the README link if CI is expected to protect that acceptance criterion. The architecture says to add the link but does not currently test it.
- Pin or document Node and browser-test runtime versions; this introduces tooling to a standalone HTML app.

## Scope note

The DOM injection finding is an existing app security issue and is separate from the documentation-sync work. The architecture and requirements explicitly exclude changing cart behavior; address the security finding in a separate, approved code change.
