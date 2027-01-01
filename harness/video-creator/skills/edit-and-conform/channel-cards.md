# Does the channel card belong to this film?

Many channels put the same ready-made intro, logo card, end card or sponsor card into every film. Treat it as a shot of this film. A bright card with its own tune in the middle of a dark film can feel as if another video had started, even when every technical check passes.

Check as soon as the card stands in a cut. Check again when the card or a neighbouring shot changes. For titles and credits made for one film, use [opening, title and credits](../film-framework/procedures/opening-titles-and-credits.md).

## Compare the card with its neighbours

Take three pictures from the cut:

1. the last film picture before the card
2. the card when it is fully shown
3. the first film picture after the card

Where a fade is used, take the film pictures outside the fade. A card at the very start or end of the film has only one side, so two pictures are enough.

Compare each side on its own in four things:

| Compare | How | It jumps when |
| --- | --- | --- |
| Brightness | Measure the pictures with the command below. | The two values are more than 50 apart. |
| Main colours | Look at the pictures side by side. | The card brings in colours that do not belong with the film picture. |
| Direction of movement | Play the cut across the join. | The movement stops, starts or turns. A still card beside a shot with clear movement counts as a jump. |
| Music | Listen to the cut across the join. | Another tune, tempo or mood cuts in, or the film's music breaks off. |

The 50 is a starting value, not a quality limit. If you cannot hear the sound, record the music as not checked. Do not guess.

### Measure the brightness

Work in an empty folder, because the command replaces older pictures with the same names. Put in your cut and the numbers of the three pictures. Counting starts at 0. At a constant frame rate, the number is the time in seconds times the frames per second.

```sh
ffmpeg -v error -nostdin -i cut.mkv -map 0:v:0 -vf "select='eq(n,23)+eq(n,36)+eq(n,48)',format=yuv444p,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -fps_mode passthrough -frames:v 3 picture-%d.png
```

It prints the time and the average brightness (YAVG, 0 to 255) of each picture and saves the pictures for the colour comparison. Check that they show the right moments. Keep `format=yuv444p`: it converts to 8 bits. Without it a 10-bit cut gives other numbers and false jumps.

## Decide on each side

If two or more of the four jump on a side, rebuild the transition on that side from the film's own material. For example, hold the film's last picture and let its light fade before the card, or let the film's sound continue under the join.

Keep the logo, its lettering and its colours exact and readable. A change to the card itself, including its tune, is the owner's choice.

## Ask one viewer

After the comparison and any rebuild, ask one viewer who does not know the channel. They watch the film through the card once and say what happened at that moment. Follow [Test a first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch), and do not mention the card beforehand.

- **A finding.** An answer such as “a different video started” means the card does not fit yet. Repair the transition and ask another fresh viewer.
- **A person decides.** The answer of an unbriefed person decides, not the numbers, because a well-built transition can still show different values.
- **An agent predicts.** An agent may be the viewer. Record its answer as a prediction, with what it saw and heard. It can raise a finding but cannot clear one. That takes an unbriefed person or the film's owner. Until then, note the result as open.

## Try it with a white card

This makes three seconds without sound: a dark clip, a white card and the dark clip again, joined with hard cuts. The card is pictures 24 to 47.

```sh
ffmpeg -v error -nostdin -f lavfi -i "color=0x101830:s=320x180:r=24:d=1" -f lavfi -i "color=white:s=320x180:r=24:d=1" -filter_complex "[0][1][0]concat=n=3:v=1:a=0" -c:v ffv1 -pix_fmt yuv420p cut.mkv
```

The measuring command above already has the right numbers for this clip. It prints:

| Picture | Time | YAVG |
| --- | --- | --- |
| Last before the card | 0.958 s | 37 |
| Card | 1.5 s | 235 |
| First after the card | 2 s | 37 |

- **Brightness** jumps on both sides: 235 is 198 more than 37.
- **Main colours** jump on both sides, from dark blue to white and back.
- **Movement** does not jump, because nothing moves.
- **Music** does not jump, because the clip has no sound.

Two of four jump on each side, so rebuild both transitions.

## Plan a channel mark in a corner

Plan a small channel mark together with everything else that uses its corner, such as captions, titles and the platform's controls. Show it only while the corner is free. The mark names the source. It does not prevent copying.
