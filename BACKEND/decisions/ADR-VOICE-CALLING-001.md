# ADR: Audio-only friend calling

- **Status:** Accepted for product planning; implementation choices remain open.
- **Owner:** Product + Backend Engineering + Security/Privacy.
- **Date:** 2026-11-17.

## Context

Users need a way to call an accepted friend from that friend's profile. The product has no backend implementation or selected backend stack yet. A direct Internet connection cannot reliably be established without coordinating connection setup; NAT and firewall conditions may also require a media relay.

## Decision

- Add an audio-only **Call** action to the profile of an authenticated app user with an active mutual friend relationship.
- Use WebRTC voice media. The backend provides authenticated, short-lived call signaling/session coordination and generic incoming-call push delivery. Use ICE with STUN and TURN connectivity services; prefer direct media and allow TURN relay when direct connectivity fails.
- Signaling and call control do not carry bill, receipt, or payment content. Call media is not recorded, transcribed, or stored by the service. TURN relay may transport encrypted media.
- Do not provide chat, text messaging, voicemail, call recording, video, or server-side transcription.
- Require microphone access only when starting or answering a call. Do not request camera access for this feature.
- Authorize both caller and callee against active friendship, block state, account/session validity, and device revocation. Rate-limit call setup and make call state transitions explicit and replay-resistant.
- Keep only the minimum call metadata needed for abuse prevention and operations; retention period and exact fields require Security/Privacy approval before implementation.

## Alternatives considered

1. **No server at all:** Manual exchange of session offers (for example by QR) is possible but is not suitable for ordinary friend calling, cannot reliably notify an offline/backgrounded recipient, and remains unreliable across NAT/firewalls.
2. **Backend signaling plus direct media (chosen):** Enables normal call setup while media is normally peer-to-peer. Requires a signaling service and STUN; some networks still need TURN relay.
3. **Always relay media through a media server:** More reliable routing and network control, but increases infrastructure cost and places media transport on provider infrastructure for every call. Not selected as the default.
4. **External phone/messaging app handoff:** Depends on separately installed apps and does not provide an in-app call experience.

## Security and operational impact

The backend can observe call setup metadata and, when TURN is used, relay encrypted media packets. WebRTC's transport encryption does not eliminate the need to review signaling authentication, ICE credential lifetime, replay prevention, TURN access controls, abuse reporting/blocking, push privacy, IP-address exposure, and metadata retention. No claim of end-to-end identity assurance or implementation security is made until the selected WebRTC stack and protocol are reviewed.

Incoming-call behavior requires platform review for iOS CallKit/push and Android call notifications/foreground behavior, including permission timing, background limits, and generic lock-screen content. The backend/WebRTC/TURN providers, deployment, quotas, service monitoring, and retention policy remain unselected.

## Migration and rollout

No data migration is required for this planning decision. Before implementation, select and review the WebRTC library, signaling API/transport, push integration, STUN/TURN provider, call state schema, metadata retention, and abuse controls through stack-specific ADRs. Roll out behind a server-side feature flag and validate call setup, relay fallback, revocation/block behavior, and service deletion/retention on supported iOS and Android versions.
