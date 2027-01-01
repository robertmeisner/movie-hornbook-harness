// Lets other programs on the computer go first: priority 10 is nice 10 on Linux and macOS and "below normal" on Windows.
// The FFmpeg and ffprobe that a tool starts afterwards inherit it. rough-cut.mjs and reel.mjs are installed apart from
// the workflows and hold the same statement.
import os from 'node:os';

export function giveWay() {
  try { if (os.getPriority() < 10) os.setPriority(10); } catch { /* the system refused, and the work matters more */ }
}
