# Sampling clip

An invented clip for `test/film-sampling.test.mjs`. ffmpeg drew it from its own
test sources: the moving `testsrc2` pattern and a 440 Hz `sine` tone. It holds
no material from a film or any other third party.

- `clip.mp4`: 160x90, 25 frames per second, 2.2 seconds (55 frames), H.264 with
  B-frames, AAC sound, made with ffmpeg 9.1 by this command:

  ```sh
  ffmpeg -hide_banner -v error -nostdin -f lavfi -i testsrc2=size=160x90:rate=25 -f lavfi -i sine=frequency=440:sample_rate=48000 -t 2.2 -c:v libx264 -bf 2 -pix_fmt yuv420p -c:a aac -b:a 64k -map_metadata -1 -fflags +bitexact -flags:v +bitexact -flags:a +bitexact clip.mp4
  ```

- `expected.json`: what `grid.mjs` must record for it, worked out from the frame
  rate. Frame `n` is shown at `n / 25` seconds, which is PTS `512 * n` in the time
  base `1/12800`. The sample for a target is the first frame at or after it, so
  the target 0.5 s, which falls between frames 12 and 13, gives frame 13.

The test never makes the clip again: another ffmpeg version may write other
bytes. If you replace the clip, update `expected.json`, including its SHA-256.
