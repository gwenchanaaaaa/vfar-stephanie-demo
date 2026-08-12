# Reusable workflow specification

## Core objects

- **organizations**: identity (`name`, normalized name, website), classification/location/description, relationship stage and owner, alignment/risk, source, last activity, next action/due date, audit timestamps and archive marker.
- **contacts**: organization FK, name/email/phone/title, relationship type, primary/decision-maker flags, preferred contact method, contact status, summary, audit/archive fields.
- **consultation_requests**: optional organization/contact links; requester and organization snapshot; challenge, outcome, workaround, urgency/timing/budget/source/context; consent/sensitivity flags; status; reviewer and review-start time; reviewer recommendation/note/time; official decision/reason/time; conversion link; submission/audit fields.
- **meetings**: organization/opportunity/request links; scope, title/type/status; proposed and confirmed times/timezone; facilitator/note-taker; URLs; agenda/context/outcomes/follow-up; audit/archive fields. `scheduled` requires confirmed start and end.
- **tasks**: optional organization/opportunity/meeting links; title/description; owner and reviewer; status/priority/due date; blocker, definition of done, completion and audit/archive fields.
- **activity_events**: append-only actor, entity type/id, action, safe metadata, timestamp. Repositories read these; database workflows write them.

## Consultation request lifecycle

`new` is created by public submission. Assigning a reviewer sets `under_review` and `review_started_at` (and clears an earlier recommendation on reassignment). Review/admin action can move to `needs_clarification`; new information returns it to active review. An admin can decide `qualified_for_intro_call`, `postponed`, `referred`, or `declined`. A qualified request can produce a booking invite and, through a separate conversion workflow, become `converted_to_opportunity`. Closed/history records can become `archived`. The UI treats new/under-review/clarification as “to review,” qualified and converted as their own queues, and postponed/referred/declined/archived as closed.

Every state is not necessarily a linear next step: clarification loops, postponed can be reconsidered, and archive is retention rather than a business decision.

## Recommendation is not the decision

The assigned team reviewer may update only `reviewer_recommendation`, its required note, and timestamp. Options are qualify for intro call, needs clarification, or do not proceed. A database guard rejects changes to official status, assignment, or intake fields. The recommendation produces its own activity event.

Only an admin-controlled action writes official `status`, `decision`, `decision_reason`, and `reviewed_at`. That decision produces a separate status/decision event. Reuse this as three visibly separate UI steps—assignment, advisory recommendation, official decision—with distinct permissions and required rationale. Do not infer an endorsement/approval automatically from a recommendation.

## Booking lifecycle

An admin qualifies a request and prepares a private, expiring `booking_invite` with a hashed token and `prepared/sent/opened/used/expired/revoked` lifecycle. The invite exposes calculated availability; the recipient selects a slot. A server workflow atomically validates the invite, slot, conflicts and availability blocks, then creates a `booking_request` and a meeting in `pending_internal_approval`. The admin confirms it, changing the booking to confirmed and the meeting to `scheduled` with confirmed times. Receipt/confirmation/reminder delivery is an outbox-style side effect, not the source of workflow truth. Later migrations add reschedule/cancel flows; they should not obscure the core happy path: invite → selection → pending meeting → confirmation.

## UI pattern

A tabbed/filterable queue loads compact rows (identity, summary, status, assignee, age), then opens a detail view. Detail keeps the submitted record intact, places review controls in a distinct area, exposes only stage-relevant actions, and shows activity beside the record. After an action, reload the entity and activity together. Status badges and queue tabs make state visible; required notes make consequential actions explainable.

## Deliberately do not copy

- Do not copy the Hub database, credentials, production IDs/data, auth/session code, integrations, emails, or calendar machinery into a deadline demo.
- Do not copy its broad CRM/opportunity model where a candidate or solo booking record suffices.
- Do not expose unrestricted client-side writes in a real deployment; the demo uses browser storage only, while production should enforce role/field guards and append-only audit writes server-side.
- Do not put sensitive questionnaire/therapy content into activity metadata; log identifiers, state changes, and safe summaries only.
- Do not make email success advance workflow state. Persist the decision first and treat delivery as retryable.

