// Plain script for local file viewing. Keep these fragments in sync with shot.json and inputs.json.
function lighthousePrompt(detail, choreography, cut) {
  if (!['wireframe', 'shaded', 'rich'].includes(detail)) throw Error('Unknown reference detail');
  if (!['loose', 'guided', 'close'].includes(choreography)) throw Error('Unknown choreography');
  const timed = cut != null;
  if (timed && (!Number.isFinite(cut) || cut < 2 || cut > 3.5 || !Number.isInteger(cut * 4))) {
    throw Error('Choose a cut from 2 to 3.5 seconds in quarter-second steps');
  }

  const freedom = !timed && choreography === 'loose' ? ' Invent the camera positions and spacing.' : '';
  const exclusions = {
    wireframe: `Video 1 is just seven storyboard poses. Use them for the order of events.${freedom} Fill the gaps with continuous human movement and realistic ocean physics. Render a real weathered fishing boat and a real adult keeper in wet navy oilskins. Never show line drawings, outlines, frozen poses, text or diagrams. Natural open-air surf, no underwater bubbling.`,
    shaded: 'Video 1 shows the motion and staging. Replace the simplified shapes with a real fishing boat, a real adult in wet navy oilskins and heavy iron machinery. Use natural colour, textured water and sunset light. Avoid flat shading, animation, text or graphics. Natural open-air surf, no underwater bubbling.',
    rich: 'Image 1 defines the boat and sea. Image 2 defines the keeper, clothing, lever and light quality. Its grip is a moment during the action, not the starting pose. Ignore Video 1 after five seconds, including the port. Leave out the sketch style, placeholder colours, captions and graphics.'
  };
  function direction(free, cue, extra) {
    if (choreography === 'loose') return free;
    if (choreography === 'guided') return 'Follow the broad idea. ' + cue;
    return 'Follow the rehearsal closely. ' + cue + ' ' + extra;
  }
  const lines = [
    'Use Video 1 (0–5 s) as a rehearsal. The following requirements take priority.',
    'Make a photoreal live-action film at stormy dusk, exactly two shots with one straight cut. First, the little red fishing boat pitches alone in a swell on the open sea. Empty horizon, no land or lighthouse. Cut ashore to the lighthouse keeper. The turquoise glove starts clear, reaches, grips the amber knob, then pulls it toward the keeper. The iron lever turns on its fixed lower pivot. Only after the pull, a warm lighthouse beam sweeps through the sea mist behind the keeper. End there. Sound of wind, breaking waves and one metal clunk as the lever locks. No speech. NO BACKGROUND MUSIC.',
    exclusions[detail],
    'Camera: ' + direction('Choose a natural angle and camera movement.',
      'Frame the boat against the empty sea, then keep the glove and lever together in view.',
      'Hold a wide side view with a level horizon and the bow pointing right. Move gently closer. After the cut, keep the keeper on the left and the fixed pivot low in frame.'),
    'Motion: ' + direction('Let the performers find their own gestures and paths.',
      'Let a wave lift the bow and let it drop back. The keeper braces and draws the handle in.',
      'The hull rises out of a trough as white water trails behind it. The gloved hand stays wrapped around the knob through a single arc from screen right to left.')
  ];
  if (timed) {
    const pacing = {
      loose: 'Vary the pace within each fixed scene window.',
      guided: 'Follow the broad rhythm within each fixed scene window.',
      close: 'Match the rehearsal beats closely within each fixed scene window.'
    };
    lines.push('Timing: ' + pacing[choreography],
      `0–${cut} s: The red boat pitches alone in open water.`,
      `${cut}–5 s: The keeper grips and pulls the lever. Only then does the beam appear.`);
  } else {
    lines.push('Timing: ' + direction('Let the action find its own rhythm.',
      'Stay with the boat long enough to feel the swell. Give the grip a short pause before the pull.',
      'Cut at three seconds. Spend the next second reaching and gripping. In the last second pull, let the lever settle and reveal the beam.'));
  }
  return lines.join('\n');
}
