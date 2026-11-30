export const house03 = {
  number: 3,
  name: 'No. 3 — Arthur’s Workshop',
  tier: 'DOMINO',
  style: 'fibro',
  x: 540,
  width: 250,
  floors: 1,
  roofColor: '#7a5c43',
  wallColor: '#e2d7c1',
  yardProp: 'jacaranda',
  occupants: [
    {
      id: 'arthur',
      name: 'Arthur (72)',
      role: 'Retired Carpenter',
      hairColor: '#d8d8d8',
      shirtColor: '#6b8e78',
      schedule: [
        { startHour: 0, endHour: 6.5, room: 'living', activity: 'Early riser listening to ABC radio' },
        { startHour: 6.5, endHour: 14, room: 'garage', activity: 'Sanding a cedar jewellery box' },
        { startHour: 14, endHour: 17.5, room: 'street_away', activity: 'Helping Mrs. Gable at No. 11 with a blown fuse' },
        { startHour: 17.5, endHour: 24, room: 'living', activity: 'Having soup & crossword puzzles' }
      ]
    }
  ],
  rooms: [
    { id: 'living', label: 'Front Porch & Living Room', floor: 0, xOffset: 18, width: 120 },
    { id: 'garage', label: 'Timber Garage Workshop', floor: 0, xOffset: 145, width: 90 }
  ],
  getInteraction({ hour, loopManager, clock }) {
    if (hour >= 14 && hour < 17.5 && !loopManager.hasFlag('helped_mrs_gable')) {
      return {
        speaker: 'No. 3 — Empty Workshop',
        text: 'Arthur’s hammer and a box of galvanised nails sit untouched on his workbench next to a note: "Popped down to No. 11—Evelyn’s power tripped again."',
        choices: [
          {
            label: 'Read the note carefully',
            effect: () => {
              loopManager.addClue(
                'arthur_delayed',
                'Arthur Delayed at No. 11',
                'Arthur meant to mend the fence at 3 PM, but got tied up fixing Mrs. Gable’s tripped power at No. 11.',
                clock.formatTime()
              );
            }
          },
          { label: 'Leave the workshop', action: 'close' }
        ]
      };
    }

    const choices = [];
    if (!loopManager.hasFlag('fence_fixed')) {
      choices.push({
        label: 'Offer to hold the timber paling while he nails the No. 2 fence',
        effect: () => {
          loopManager.setFlag('fence_fixed');
          loopManager.addClue(
            'fence_repaired',
            'Fence Mended at No. 3',
            'You helped Arthur nail the loose paling back into place. Barnaby can no longer escape onto the street.',
            clock.formatTime()
          );
        },
        nextText:
          'Arthur beams, wiping sawdust from his apron. "Many hands make light work! That’ll keep little Barnaby safely in his own yard. Good on you, neighbour."'
      });
    }

    choices.push({
      label: 'Ask what he is working on today',
      effect: () => {
        loopManager.addClue(
          'arthur_plan',
          'Arthur’s Fence Plan',
          'Arthur noticed the loose fence paling bordering No. 2, though he worries Mrs. Gable at No. 11 might need help this afternoon.',
          clock.formatTime()
        );
      },
      nextText:
        '"Need to nail down a loose paling on the No. 2 side before young Toby’s pup gets out—though I promised Evelyn at No. 11 I’d check her fuse box this arvo."'
    });

    choices.push({ label: 'Head back outside', action: 'close' });

    return {
      speaker: 'Arthur (72) — No. 3',
      text: 'The garage smells of freshly planed red cedar and eucalyptus. Arthur peers over half-moon spectacles as you step onto the driveway.',
      choices
    };
  }
};
