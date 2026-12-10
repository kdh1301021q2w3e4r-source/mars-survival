# MARS SURVIVAL

Stylized 3D Mars survival and colony-building prototype.

## Included
- Three.js 3D Mars terrain, rocks, distant mountains, landing craft and resource nodes
- Third-person movement, jump, camera controls
- Resource gathering and inventory
- Nine buildable structures
- Survival meters: oxygen, water, food, temperature and power
- Local save/load with browser localStorage
- Mobile touch movement/look controls
- Optional Socket.IO multiplayer server starter

## Run locally
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Build for deployment
```bash
npm run build
```
Deploy the generated `dist` folder using Vercel or another static host.

## Multiplayer server
The multiplayer server is separate from the Vercel static frontend. Deploy `server/` with the root package dependencies to a persistent Node hosting service, then set the frontend environment variable:

`VITE_SERVER_URL=https://YOUR-MULTIPLAYER-SERVER`

Then rebuild and redeploy the frontend.

This is an early playable prototype, not a finished MMO. The multiplayer server is a connection foundation; shared world state, authoritative construction/resource validation, accounts, and cloud saves still need implementation.

## Controls
- PC: WASD move, mouse look, Space jump, E gather, B build, I inventory, Esc menu
- Mobile: left joystick move, drag right side to look, buttons jump/gather
