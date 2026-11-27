# Eye of the Universe

An immersive interactive WebGL experience: a living cosmic eye transforms into a black hole, revealing a heart made from stardust.

## Features
- Real-time 3D scene powered by Three.js and WebGL.
- Procedural shader materials for the eye, iris and accretion disk.
- Thousands of stars, cosmic dust, nebula particles and an 18,000-point heart.
- Bloom post-processing, pointer parallax, touch support and scroll zoom.
- Responsive cinematic interface and optional generated ambient tone.
- No external image assets required.

## Run locally
Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
    npm run build
    npm run preview

## Controls
- Move the pointer or drag on a touchscreen to look around.
- Scroll to move the camera.
- Select ENTER THE UNKNOWN to cross the event horizon.
- Select RETURN TO THE EYE to reset the scene.
- Sound is off by default; enable it from the top-right control.

## Hardware
Designed for modern desktop GPUs. Pixel ratio is capped at 2 to balance sharpness and performance.

## License
MIT