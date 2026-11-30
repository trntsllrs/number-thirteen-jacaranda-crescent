export const house08 = {
  number: 8,
  name: 'No. 8 — The Violin Maker',
  tier: 'HEARTBEAT',
  style: 'queenslander',
  x: 840,
  width: 260,
  floors: 2,
  roofColor: '#485c54',
  wallColor: '#f3ebd9',
  yardProp: 'jacaranda',
  occupants: [
    {
      id: 'henri',
      name: 'Henri (68)',
      role: 'Retired Luthier',
      hairColor: '#e2dcd0',
      shirtColor: '#8c6d53',
      schedule: [
        { startHour: 0, endHour: 8, room: 'bedroom', activity: 'Dreaming of string quartets' },
        { startHour: 8, endHour: 19, room: 'veranda', activity: 'Carving spruce violin scrolls on the veranda' },
        { startHour: 19, endHour: 24, room: 'bedroom', activity: 'Playing slow Bach cello suites' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Upstairs Music Room', floor: 1, xOffset: 20, width: 220 },
    { id: 'veranda', label: 'Shaded Veranda', floor: 0, xOffset: 20, width: 220 }
  ],
  getInteraction({ loopManager }) {
    const hasPatience = loopManager.hasLesson('patience');
    return {
      speaker: 'Henri (68) — No. 8',
      text: hasPatience
        ? 'Henri nods warmly as you sit beside him on the timber steps. "You already have the stillness of a woodcarver, friend. Use that calm when someone on this street starts rushing."'
        : 'Henri shaves a curl of spruce thinner than paper. "People think rushing saves time, neighbour. In truth, rushing only blinds you to the grain of the wood—and the people around you."',
      choices: [
        ...(hasPatience
          ? []
          : [
              {
                label: 'Sit quietly for a few minutes and watch him carve (Learn Strength)',
                effect: () => {
                  loopManager.addLesson(
                    'patience',
                    'Stillness & Patience',
                    'No. 8 (Henri)',
                    'Learned from watching Henri carve spruce. Unlocks calm persuasion with stressed neighbours.'
                  );
                },
                nextText:
                  'You breathe in the warm resin scent as cicadas hum in the jacaranda canopy. [Life Lesson Unlocked: Stillness & Patience]'
              }
            ]),
        { label: 'Thank Henri and stroll on', action: 'close' }
      ]
    };
  }
};
