export const house13 = {
  number: 13,
  name: 'No. 13 — Your New Home',
  tier: 'PLAYER',
  style: 'queenslander',
  x: 1160,
  width: 280,
  floors: 2,
  roofColor: '#3f5963',
  wallColor: '#f7f1e3',
  yardProp: 'jacaranda',
  occupants: [
    {
      id: 'player',
      name: 'You (New Occupant)',
      role: 'Just moved in',
      hairColor: '#2d2926',
      shirtColor: '#d99b52',
      schedule: [
        { startHour: 0, endHour: 24, room: 'living', activity: 'Unpacking boxes & watching the street' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Your Upstairs Bedroom', floor: 1, xOffset: 20, width: 240 },
    { id: 'living', label: 'Unpacked Living Room', floor: 0, xOffset: 20, width: 240 },
    { id: 'yard', label: 'Front Porch & Jacaranda', floor: 0, xOffset: 275, width: 115, isYard: true }
  ],
  getInteraction({ loopManager, clock }) {
    const foundLead = loopManager.hasFlag('found_lead');
    return {
      speaker: 'No. 13 — Moving Boxes',
      text:
        'Sunlight slants across taped cardboard boxes in your new living room. Outside the open front wall, all of Jacaranda Crescent breathes like a living dollhouse.',
      choices: [
        ...(foundLead
          ? []
          : [
              {
                label: 'Unpack the box marked "MISCELLANEOUS / PETS"',
                effect: () => {
                  loopManager.setFlag('found_lead');
                  loopManager.addClue(
                    'found_lead_clue',
                    'Braided Leather Lead (No. 13)',
                    'You found a spare braided leather dog lead in your moving boxes.',
                    clock.formatTime()
                  );
                },
                nextText:
                  'Inside the carton, wrapped in old newspaper, you find a sturdy braided leather dog lead left behind by the previous owner.'
              }
            ]),
        {
          label: 'Rest on the veranda for 1 hour (Advance Time)',
          effect: () => {
            clock.advanceMinutes(60);
          },
          nextText: 'You lean against the timber railing, listening to magpies and distant lawnmowers as an hour drifts by.'
        },
        { label: 'Step out onto Jacaranda Crescent', action: 'close' }
      ]
    };
  }
};
