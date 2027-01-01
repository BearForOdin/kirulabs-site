# Home page in Blood

The home page (`/`) is written in [Blood](https://github.com/anomalyco/blood) with the
blood-web framework. It includes Kasa, a nanobot swarm that follows the pointer and opens a chat
with `/api/kasa` when clicked. Every other route is still Next.js.

Vercel cannot run Blood, so the built page is committed in `public/b/`. In `next.config.mjs`,
a `beforeFiles` rewrite serves `/` from `/b/index.html`.

## Files

- `kiru/home/home.blood`: the app state, messages, and the Kasa chat.
- `kiru/home/swarm.blood`: the physics for the swarm.
- `kiru/home/page.blood`: header, hero, products, process steps, and footer.
- `kiru/site/main.blood`: the page head and the static site build.
- `kiru/site/styles.css`: every style on the page.
- `kiru/build.sh`: the build script.

## Rebuild after a change

You need:

- Blood 0.0.30
- clang and wasm-ld (LLVM), with `BLOOD_CC` and `BLOOD_WASM_LD` pointing at them
- the blood-web repository, tested at commit `8c85c3e7`

Steps:

1. Copy `blood/kiru` into the blood-web root.
2. Add `"kiru/home"` and `"kiru/site"` to `members` in blood-web's `workspace.blood`.
3. From the blood-web root, run:

   ```sh
   sh kiru/build.sh /path/to/kirulabs-site/public/b
   ```

4. Commit the new `public/b/` along with the source change. The build clears out the old
   hashed assets by itself.

Blood is pre-alpha, so a newer Blood or blood-web version may need small code changes.
