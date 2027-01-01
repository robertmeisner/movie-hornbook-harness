# Let other work go first

A long render, encode or picture check can take every processor, and then everything else on the computer crawls. Start it with low priority. It still uses every processor that nobody else needs, and the pictures stay the same.

The film tools of this package, such as `reel.mjs`, `rough-cut.mjs` and `grid.mjs`, lower their own priority. Do it yourself for every other long command.

## Start with low priority

In Git Bash, on Linux and on macOS, put `nice -n 10` in front:

```sh
nice -n 10 ffmpeg -i cut.mov film.mp4
```

In PowerShell, lower the shell itself in the same command line, before the program:

```powershell
(Get-Process -Id $PID).PriorityClass = 'BelowNormal'; ffmpeg -i cut.mov film.mp4
```

The programs that the job starts normally inherit the priority. To check a form, put `node -p "os.getPriority()"` in place of the program: it prints 10.

On Windows this slows a browser only partly, because Chromium puts its graphics process and its active page back to normal. So look at the load before a browser render, and run browser renders one at a time.

## Look before a second long job

When another long job may be running, first run this from the project root:

```sh
node .archon/workflows/hornbook/film-tools.mjs load
```

It prints a line such as `processor time in use: 90 %, logical processors: 20`.

| In use | What to do |
|---|---|
| Below 75 % | Start now, with low priority. |
| 75 % or more | Wait and look again every few minutes. Start when it is below 75 %. After about 30 minutes start anyway, with low priority and threads for at most a quarter of the processors, such as `-threads 5` of FFmpeg on 20 processors. |
| 75 % or more, and the result must match an earlier pass | Wait in the same way. After about 30 minutes start anyway, with low priority and the thread count of the earlier pass. Another thread count can change the encoded file. |
