# Sanskar Studios 3D Multiplayer v0.3

This is a **separate 3D multiplayer prototype**, not a modification of the compiled GTA-like WebAssembly game. It proves a 3D scene, player avatars, a simple shared vehicle, room signaling, and WebRTC peer-to-peer state transfer.

## Run locally
1. Install Node.js 20 or newer.
2. Extract this ZIP.
3. Open CMD in the folder containing `package.json`.
4. Run `npm install`
5. Run `npm start`
6. Open `http://localhost:3000` in two browser tabs.
7. Create a room in one tab, then join using the displayed room code in the other.

## Test with a friend
Deploy this Node service to a host that supports WebSockets, then both players open the same public URL. This prototype uses Google's public STUN server. Some NAT/firewall combinations require a TURN relay; without TURN, direct P2P may fail.

## Controls
- WASD: walk / drive
- Shift: boost
- E: enter or exit the red prototype vehicle when nearby
- Drag mouse: orbit camera
- Mouse wheel: zoom

## Current limits
- Two players per room.
- The 3D environment and vehicle are original placeholder geometry, not GTA assets.
- Player position, rotation and vehicle transform are exchanged over a WebRTC DataChannel.
- No collision authority, vehicle ownership arbitration, combat, persistence, anti-cheat, or full production networking.
- This does **not** inject multiplayer into the existing compiled WebAssembly game. That requires engine-level hooks or source access.
- Three.js is loaded from jsDelivr, so the browser needs internet access to load the 3D library.

## Security / production
Do not treat this as a production game server. Add room authentication, rate limits, TURN credentials, validation, abuse controls, and robust disconnect/reconnect handling before public release.
