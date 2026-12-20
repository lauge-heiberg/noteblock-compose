// The song a first visit opens with: the first two bars of Wet Hands by C418,
// an octave up to fit the harp. A beat is an eighth note.

import { newLane, type Song } from './song';

const PITCHES = [3, 10, 15, 17, 19, 17, 15, 10, /**/ 8, 12, 19, 22, 19, 15];

export const firstSong = (laneId: string): Song => ({
  ticksPerBeat: 8,
  beatsPerBar: 8,
  lanes: [
    {
      ...newLane(laneId, 1),
      name: 'Wet Hands',
      instrument: 'harp',
      notes: PITCHES.map((pitch, beat) => ({ beat, pitch })),
    },
  ],
});
