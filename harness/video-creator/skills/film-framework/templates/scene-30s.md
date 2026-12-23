# Scene / generation clip: <clip ID>

Film/script revision: <ID/path>
Status: planned | candidate | reviewed | accepted
World and assets: <guide section, scene ID, people, props, structures, location, environment and references by ID as needed. Pin exact inputs for selected edits.>
Chapter/shot IDs: <IDs>
Chronology epoch / story order: <contiguous physical-state epoch ID and predecessor; camera/edit cut alone creates no epoch>
Provider profile/version/evidence date: <path>
Planned edit window: <start-end seconds>
Planned clip duration: <seconds; selected provider's dated maximum>
Actual media duration: <unmeasured / measured source and command>

This is a variable-duration clip template, not a rule that every scene lasts 30 seconds. A dramatic scene may span several generation clips.

## Input and output locks

Start asset ID/hash: <ID or missing>
End asset ID/hash: <ID or missing>
Character/costume/voice locks: <IDs/version>
Prop/set/geography/light/chronology locks: <IDs/version>
Last accepted state: <ledger locator>
Previous/next clip IDs and accepted end/start correspondence: <same epoch must match; actual neighbour evidence or unreviewed>
Required exit state: <observable state>

| Local time | Edit time | Shot/camera | Action/state | Exact dialogue and speech window | Sound anchor |
|---|---|---|---|---|---|
| <0-6> | <start+offset> | <shot ID/framing/move> | <cause then effect> | <line ID, exact words, start/end> | <before/after line/action ID and timestamp> |

## Object continuity throughout this clip

| Object ID / immutable appearance lock | Entry state ID | Intermediate key-beat states | Exit state ID | Causing events / prior state links | Location-to-location correspondence |
|---|---|---|---|---|---|
| <stable prop ID / revision; individual instances of similar props> | <holder/location/support/pose/damage/count/attachments> | <same fields at action/contact/occlusion beats> | <same fields> | <pickup/putdown/transfer/travel/arrival etc. and actual motion> | <departure/carrier/route/arrival; same object> |

Identity details tracked: <repeated-detail pattern/count (for example the stripes of a flag), cord or strap length/ends, individual prop identity/appearance, other locks; unknown measurements labelled>
Continuous motion and no duplicate/teleport/reset: <planned event chain; actual footage evidence separately>
Camera/world correspondence: <world landmarks and object sides; camera reversal is not a mirrored world>

Prepared ellipsis: <none, or omitted preparation + cut + evidence + resulting state>
Ellipsis acceptance: <reviewed preparation beat or accepted depiction before the test; continuity reviewer/record and independent review; owner decision if accepted story/design changes>
Explicit story transition: <flashback/elapsed preparation/travel, source/target epoch IDs, causal bridge from departure state through carrier/route/arrival/final placement, accepted basis; equality resumes in target epoch; never unexplained change>
Structural roles: <load, bracing, guides, covers separately>
Continuity at join: <position/direction/occlusion/voice/sound>
Dependencies: <asset/prompt/audio IDs>
Unresolved production/performance issues: <specific>

## Actual video review

Media revision/hash: <actual clip or not generated>
Before/mid/after samples: <timestamps/frame references and observed continuous motion>
Occlusion/cut/contact checks: <frames on each side and during; holder/support/attachment/count unchanged unless causally changed>
Neighbouring-clip comparisons: <previous end/this start and this end/next start, epoch correspondence>
Reviewer/findings: <evidence or unreviewed; text checks and endpoint stills cannot certify motion>

## Video-only export

Exact speech: <locked text only>
Diegetic ambience/effects: <events with anchors>
NO BACKGROUND MUSIC.

Keep cue IDs, score palette and music directions in separate audio records, outside this exported video section. Rendering this plan does not send a provider request.
