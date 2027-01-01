import { pathToFileURL } from 'node:url'

function frame(hand, screen, catchState = 'open') {
  const spring = screen === 'bottom' ? 'compressed' : 'free'
  return { hand, screen, catch: catchState, spring, signal: screen === 'top' ? 'visible' : 'hidden' }
}

export const sequences = {
  A: [
    frame('aside', 'top', 'shut'),
    frame('aside', 'top'),
    frame('aside', 'midway'),
    frame('reaching', 'low'),
    frame('grip', 'low'),
    frame('grip', 'midway'),
    frame('grip', 'top'),
    frame('grip', 'top', 'shut'),
    frame('aside', 'top', 'shut')
  ],
  B: [
    frame('aside', 'top', 'shut'),
    frame('grip', 'top', 'shut'),
    frame('grip', 'top'),
    frame('grip', 'midway'),
    frame('grip', 'low'),
    frame('grip', 'bottom'),
    frame('aside', 'bottom'),
    frame('aside', 'midway'),
    frame('aside', 'top', 'shut')
  ]
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = frames => frames.map(frame => JSON.stringify(frame)).join(',\n')
  console.log(`{"A":[\n${rows(sequences.A)}\n], "B":[\n${rows(sequences.B)}\n]}`)
  if (process.argv[2] === '--reveal') {
    console.log('A: The catch slips. The screen falls before the hand reaches it. The grip lifts it to the catch, then lets go. Only A solves the unexpected obstruction.')
    console.log('B: The hand grips first and pulls the screen down onto the spring. After release the spring extends and the screen rebounds without the hand.')
  }
}
