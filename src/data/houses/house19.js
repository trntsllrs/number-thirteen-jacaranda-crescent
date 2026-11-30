export const house19 = {
  number: 19,
  name: 'No. 19 — Marcus & Clara',
  tier: 'DOMINO',
  style: 'brick',
  x: 1830,
  width: 280,
  floors: 2,
  roofColor: '#4e545c',
  wallColor: '#d9c5b2',
  yardProp: 'ute',
  occupants: [
    {
      id: 'marcus',
      name: 'Marcus (41)',
      role: 'Stressed Courier Driver',
      hairColor: '#2f2a26',
      shirtColor: '#4a6b82',
      schedule: [
        { startHour: 0, endHour: 7, room: 'bedroom', activity: 'Tossing and turning' },
        { startHour: 7, endHour: 16.5, room: 'street_away', activity: 'Out on city delivery routes' },
        { startHour: 16.5, endHour: 20.1, room: 'kitchen', activity: 'Pacing anxiously over a forgotten prescription' },
        { startHour: 20.1, endHour: 20.5, room: 'street_away', activity: 'Speeding toward the late-night chemist' },
        { startHour: 20.5, endHour: 24, room: 'kitchen', activity: 'Sitting in silence' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Upstairs Bedroom', floor: 1, xOffset: 20, width: 240 },
    { id: 'kitchen', label: 'Kitchen & Driveway Ute', floor: 0, xOffset: 20, width: 240 }
  ],
  getInteraction({ hour, loopManager, clock }) {
    if (hour < 16.5) {
      return {
        speaker: 'No. 19 — Empty Driveway',
        text: 'Marcus’s delivery ute is out on the road. Through the kitchen cutaway you see a chemist prescription slip sitting right next to the fruit bowl—forgotten in the morning rush.',
        choices: [
          {
            label: 'Note the forgotten prescription in your Journal',
            effect: () => {
              loopManager.addClue(
                'forgotten_script',
                'Forgotten Chemist Script (No. 19)',
                'Marcus left Clara’s asthma prescription on the kitchen bench. He will panic when he gets home late.',
                clock.formatTime()
              );
            }
          },
          { label: 'Return to the street', action: 'close' }
        ]
      };
    }

    const canCalm = loopManager.hasLesson('patience') || loopManager.hasFlag('has_sourdough');
    const alreadyCalmed = loopManager.hasFlag('marcus_calmed');

    return {
      speaker: 'Marcus (41) — No. 19',
      text: alreadyCalmed
        ? 'Marcus is breathing steadily at the kitchen table, slicing rosemary sourdough. "Thanks again, neighbour. Picking up the script early saved my sanity tonight."'
        : 'Marcus is jingling his ute keys frantically by the front door. "Traffic on the highway was a nightmare—if I don’t floor it to the chemist before 8:30, Clara won’t have her inhaler tonight!"',
      choices: [
        ...(canCalm && !alreadyCalmed
          ? [
              {
                label: '[Use Patience / Shared Bread] Calm Marcus down & remind him he still has plenty of time',
                effect: () => {
                  loopManager.setFlag('marcus_calmed');
                  loopManager.addClue(
                    'marcus_slowed',
                    'Marcus Leaves Calmly (No. 19)',
                    'You grounded Marcus before he panicked, so he drove safely to the chemist well before dusk.',
                    clock.formatTime()
                  );
                },
                nextText:
                  'Marcus stops jingling his keys and lets out a long breath. "You’re right... I’ve got over an hour. No sense driving like a maniac. Appreciate you stopping by, neighbour."'
              }
            ]
          : []),
        {
          label: 'Ask why he is in such a rush',
          effect: () => {
            loopManager.addClue(
              'marcus_rush',
              'Marcus’s 8:14 PM Chemist Dash',
              'Marcus drives dangerously fast down Jacaranda Crescent around 8:10 PM when stressed about reaching the chemist.',
              clock.formatTime()
            );
          },
          nextText:
            '"Forgot Clara’s script on the bench this morning! Every minute counts once the evening traffic builds up."'
        },
        { label: 'Step back', action: 'close' }
      ]
    };
  }
};
