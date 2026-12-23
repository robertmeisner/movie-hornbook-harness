# Continuity ledger: <film/revision>

Authority: <accepted script/visual bible and decision IDs>
Last accepted parent: <ledger/asset revision>
Status: proposed | reviewed | accepted
Evidence mode: planned | observed-media <never silently promote plan rows to observed>
Ledger author (`authoredBy`): <agent/person; whoever reviews an inferred state must be someone else>
Chronology epochs and explicit story transitions: <IDs, order, flashback/elapsed preparation/travel basis>

The names in `code` are field names for a ledger that a program reads. The package has no such program. A project may bring a machine ledger and a continuity validator, and its binding skill then names both. Without them this page, filled in by hand, is the ledger. Someone other than its author goes through the rules below: where one says that something fails or that the audit reports it, they write it into their review with the state ID. A broken rule is an error and a missing value a planning gap, unless the rule itself says otherwise.

An epoch is a contiguous physical-state sequence, so next start equals last accepted end within it. A camera/edit cut alone creates no epoch. A reviewed flashback or elapsed-time transition names source/target epochs and a causal bridge between object states; equality resumes within the target epoch. An epoch label without that reviewed bridge permits no reset.

A source may say only that something was finished earlier, for example that the boat was mended in spring. That is an authored basis for the finished state and nothing else. It does not establish motion, a contact time, a route or footage, and the steps in between remain unknown. Never use it as a transition or a footage checkpoint.

Epochs interleave in production, so the ledger declares **epoch segments**: one contiguous production run of one epoch, its story order inside that epoch and its scope. An object in a segment's scope has a state in every clip of the segment from its creation to its consumption. Omission inside a segment fails; record an `unknown` state instead of leaving an object out.

## Epoch segments (`epochSegments`)

| Segment ID (`segmentId`) | Epoch (`chronologyEpoch`) | Clips, contiguous (`clipIds`) | Story order in epoch (`storyOrder`) | Scope (`scopeObjectIds`) | Source |
|---|---|---|---|---|---|
| <storm-night-1> | <storm-night> | <clip-1, clip-2> | <1; must rise with production order> | <every object with a state here> | <path/locator> |

A clip belongs to two segments only where an intra-clip transition changes epoch inside it. A continuous join stays inside one segment. An object may begin as an uncreated root only in its epoch's first segment (in story order). Later it needs `lifecycle: "created"` or a typed resume, replay or bridge; otherwise the audit reports a planning gap. An object in scope at a segment's exit stays in the scope of the next segment of the same epoch unless it was consumed; otherwise the audit reports a planning gap.

## Object definitions

| Stable object ID | Immutable appearance-lock revision | Identity features | Defined count/parts | Lifecycle | Accepted source |
|---|---|---|---|---|---|
| <individual prop ID> | <revision> | <shape/material/colour/marks; repeated-detail pattern/count (for example the stripes of a flag); cord or strap length/ends; unknown measurements labelled; a removable part (for example a lid) is its own object> | <instances, components, attachments> | <exists throughout, or created by / consumed by event ID> | <path/locator/asset hash> |

## Object state rows

One row per tracked object at entry, intermediate key beats and exit in every scene/clip; add rows around each contact, occlusion or suspected discontinuity. Within an epoch, link next start to the last accepted end. Visibility never resets physical state.

| State ID / predecessor state ID | Object ID / epoch | Scene / clip / local time | Holder | Location | Support | Pose | Damage | Count | Attachments | Visibility | Caused-by event ID | Lifecycle | Basis and source | Unknown reason |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| <ID / previous ID> | <stable ID / epoch ID> | <IDs / seconds> | <character/hand ID, none, `unknown` or `absent`> | <set/landmark ID, `unknown` or `absent`> | <surface/structural ID, none, `unknown` or `absent`> | <orientation/configuration, such as up or down, lit or dark; never `unknown`/`absent`> | <state; never `unknown`/`absent`> | <1> | <target ID + connection point + condition> | <visible / partially-visible / occluded / offscreen / absent / unknown> | <explicit event or unchanged; – in the first row of an object that was not created> | <created / consumed / –> | <authored: path + locator; carried; inferred: reason + review receipt> | <required for unknown/absent> |

- **Basis (`basis`)** on every state. `authored` cites an existing file and precise locator in `evidenceRefs`. `carried` equals its predecessor on every physical field (holder, location, support, pose, damage, attachments, position, count, appearance); any change must be authored or inferred. `inferred` gives `basisReason`; it stays a planning gap until `basisReviewPath` names an approved receipt, with reviewer provenance, by a reviewer other than the state's author (`authoredBy` on the state or the ledger); see the receipt below. One basis covers the whole row and speaks for the values that are new in it: `inferred` as soon as one of them is inferred, otherwise `authored`. A state without a basis is reported as `unspecified`, a planning gap. The audit reports `basisCounts` per clip.
- **Placeholders exist only in holder, location, support and visibility.** Pose, damage and, where the ledger has it, position always need a value; the literals `unknown` or `absent` there (in any letter case) fail. If the source gives no value and none can be inferred from it, leave the cell empty, note a planning gap and ask the author of the script. A placeholder field also rejects a differently cased or padded spelling such as `Unknown`.
- **`unknown`** means the source does not establish the value. Entering `unknown` needs no event. Leaving it needs an event with evidence. A `reveal` or `observe` event cannot contradict the last known value (for visibility: whether the object was last known absent or in the scene), so an unknown span never hides a move. A real move needs an ordinary movement or handling event.
- **`absent`** means the object is known not to be in the depicted scene. It is a physical claim: reaching or leaving `absent` needs the event a concrete change of that field needs. For visibility this means a movement or handling event, or a typed `offscreen-change` where that is allowed. Visibility `absent` requires location `absent` or `unknown`, and location `absent` requires visibility `absent` or `unknown`. Use `offscreen` when the object is in the scene but out of frame. Changes among visible, partially-visible, occluded and offscreen stay camera-relative and need no event.
- Every `unknown` or `absent` state needs `unknownReason` and always counts as a planning gap; no reason or review makes it ready.
- **Creation (`lifecycle: "created"`)** has no predecessor. Its cause is either a `create` event (null `fromStateId`, `toStateId` = this state, a named `actorId`) or, for a part split from another object, that source object's own `damage` event listing this state in `createsStateIds` (same clip and epoch, inside the damage window). Never create an object because a later picture shows it.
- **Consumption (`lifecycle: "consumed"`)** is caused by a `consume` event naming `actorId` or `intoObjectId`. Nothing follows a consumed state, and no arrival is expected after it.

## Causal events and travel

| Event ID / type | Object ID | From / to state IDs | Actor / carrier | Window / epoch | Route or transport | Cause / story-transition evidence |
|---|---|---|---|---|---|---|
| <pickup/putdown/transfer/attach/detach/damage/departure/travel/arrival/create/consume/reveal/observe/offscreen-change> | <same stable ID> | <state IDs; null from for create> | <ID or none> | <start-end / epoch; zero length only at an intra-clip cut instant> | <continuous path or explicitly reviewed elapsed travel> | <action/speech anchor and accepted basis> |

If no type fits, as when a lever is pulled or a lamp lights, name the event in your own words. A project with a validator uses the types that it knows.

Off-screen change (`offscreen-change`) is allowed only across a typed later-visit or preparation-ellipsis story transition, a bridge, or at an intra-clip later-visit/preparation-ellipsis cut. It still needs evidence; a location change still needs a route and a holder change an actor.

## Clip links (`clipLinks`)

| From ⇒ to clip | Kind | Source / target epoch | Reason, or replay `sourceTimeSec` | Carrier / route | Evidence (roles) |
|---|---|---|---|---|---|
| <clip-1 ⇒ clip-2> | <continuous / story-transition / resume / replay / bridge> | <IDs> | <flashback, flashforward, flashback-return, elapsed-travel, later-visit, preparation-ellipsis; or replay time> | <IDs when travel> | <path/locator; chronology-source/target with epochs; departure/carrier/route/arrival(/put-down) for travel> |

- `continuous` and `story-transition` join production-adjacent clips. `flashback-return` changes epoch back to one already shown earlier in production; the target continues its own epoch history.
- `resume` joins a segment's last clip to the first clip of the next segment of the same epoch (for example clip-3 ⇒ clip-7). Unchanged state carries over; any change is travel: a movement event whose `actorId` and `routeId` equal the link's `carrierId` and `routeId`, with departure, carrier, route and arrival evidence.
- `replay` re-shows a moment: the target clip starts from the source clip's state at `sourceTimeSec`, equal on every physical field (for example clip-2 ⇒ clip-8). Record a source state at exactly that time.
- `bridge` runs backwards in production from a segment's last clip to the first clip of a segment in another epoch (for example clip-6 end ⇒ clip-1 start). It needs chronology-source and chronology-target evidence and carries state unchanged unless an `offscreen-change` event explains the change.
- No typed link may bypass a continuous join, and any non-adjacent predecessor needs one.

## Intra-clip transitions (`intraClipTransitions`)

| Clip | Cut (`atSec`, local; must equal a shot boundary) | Reason | Source / target epoch | Cut-instant or off-screen events | Evidence |
|---|---|---|---|---|---|
| <clip ID> | <shot cut seconds> | <later-visit / preparation-ellipsis / elapsed-travel> | <IDs> | <event IDs, start = end = cut> | <chronology-source/target roles; travel roles for elapsed-travel> |

Both sides of the cut are recorded at the cut instant. Same-epoch sides form one predecessor edge; across an epoch change, a changed object needs a cut-instant event and an unchanged one starts its new epoch as an authored root.

## Inference review receipt (`basisReviewPath`)

```json
{ "type": "continuity-inference-review", "status": "approved", "reviewedBy": "<not the state author>", "reviewerSessionId": "<the reviewing session or agent run>", "reviewReportPath": "<project-relative path to the retained review report file>", "states": [{ "stateId": "<ID>", "stateSha256": "<state digest computed by the project's continuity validator; without one, the reviewed row itself, word for word>" }] }
```

Choose the path of the receipt and write it into the row before the review, because the receipt covers the row as it stands. Editing a reviewed state changes its digest, or makes it differ from the row in the receipt, and returns it to a planning gap. A missing `reviewerSessionId`, or a `reviewReportPath` that does not name an existing retained file, also leaves the state a gap. A continuity validator checks only these recorded facts: a reviewer name that differs from the author, a session ID and an existing report. It cannot prove the reviewer was actually independent; that remains the reviewer-independence rule's job.

Cross-location audit: <departure location, carrier/support, route/transport, arrival location and final placement; identity/appearance/count correspondence>
World/screen audit: <landmarks and physical sides; camera reversal changes view, never mirrors the world>
Duplicate/teleport/offscreen-reset findings: <none observed only with media evidence, otherwise unreviewed>

## Other continuity locks

| Shot/clip/time | Entity/lock ID | Entry state | Change and causal anchor | Exit state | Visibility | Source/asset evidence | Review/open issue |
|---|---|---|---|---|---|---|---|
| <IDs/time> | <character/prop/set/voice> | <state> | <action and exact speech relation> | <state> | <visible/partially-visible/occluded/offscreen/absent/unknown> | <path/locator/hash> | <finding or accepted evidence> |

## Causal and physical audit

Exact instruction window: <line ID, verbatim text, start-end>
Instructed action/effect window: <event ID, start-end>
Before/after relation actually checked: <e.g. action starts after line ends, with timestamps>
Permission/preparation/test order: <shot IDs and evidence>
Travel before arrival: <route/action/window>
Structural load: <supports/attachments and state>
Bracing / guide rails or lines / covers and decoration: <separate facts>
Prepared ellipsis: <none or omitted preparation, cut window, evidence and completed state>
Ellipsis acceptance: <reviewed preparation beat or prior accepted depiction establishing chronology, continuity reviewer/record, independent review; owner decision if accepted story/design changes>
Chronology transition correspondence: <explicit flashback/elapsed preparation/travel; source/target epochs, state before/after, object identity/carrier/count/route/arrival/final placement and accepted basis; not unseen magic>

## Actual motion review

Media revision/hash and reviewer: <actual artifact or not generated>
Before / mid / after frame references: <timestamps and observations for each key movement>
Occlusion / cut / contact / support-change frame references: <scrub both sides and intervening frames>
Neighbouring clip evidence: <previous end/next start with chronology epoch and state IDs>
Continuous movement findings: <what was actually watched; duplicates, pops, length/repeated-detail/attachment/placement drift>
Unreviewed footage or gaps: <specific release blockers>

A text validator can detect incomplete or inconsistent declarations. It cannot certify actual motion, object travel, contact or occlusion continuity. Matching endpoint stills do not qualify an unreviewed clip.

## Drift record

First wrong boundary: <asset/shot ID>
Observed difference: <what was seen, not an inference from crop>
Accepted lock violated: <source locator>
Bounded repair: <new candidate revision and downstream dependencies>
Rejected evidence retained: <path>
Independent review: <revision/verdict/evidence>
