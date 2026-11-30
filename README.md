# Video Contact Sheet

Choose a local video to extract six frames, add timestamps, and download them together as one PNG. Mediabunny reads the video and decodes its frames in the browser. The file stays on your device.

## Run locally

Use a current Node.js LTS and open this folder in a terminal. With pnpm installed, run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address Vite prints in a recent version of Chrome or Edge. Pick an MP4 or WebM file and click **Download PNG**. Video support depends on the formats your browser can decode.

Run `pnpm test` to check frame timing and `pnpm build` to build the site into `dist/`. With npm, use `npm install`, `npm run dev`, `npm test`, and `npm run build`.
