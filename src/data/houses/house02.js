export const house02 = {
  number: 2,
  name: 'No. 2 — The Miller Family',
  tier: 'DOMINO',
  style: 'queenslander',
  x: 120,
  width: 270,
  floors: 2,
  roofColor: '#4f5d6b',
  wallColor: '#f0e6d2',
  yardProp: 'hills_hoist',
  occupants: [
    {
      id: 'toby',
      name: 'Toby (7)',
      role: 'Kid with a kelpie pup',
      hairColor: '#c97b36',
      shirtColor: '#e06c53',
      schedule: [
        { startHour: 0, endHour: 7, room: 'bedroom', activity: 'Asleep under a space-shuttle quilt' },
        { startHour: 7, endHour: 8.5, room: 'kitchen', activity: 'Eating Vegemite toast' },
        { startHour: 8.5, endHour: 15, room: 'street_away', activity: 'At primary school' },
        { startHour: 15, endHour: 18.5, room: 'yard', activity: 'Teaching Barnaby the kelpie pup to fetch' },
        { startHour: 18.5, endHour: 24, room: 'kitchen', activity: 'Doing homework while Barnaby scratches at the back fence' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Toby’s Bedroom', floor: 1, xOffset: 20, width: 230 },
    { id: 'kitchen', label: 'Family Kitchen', floor: 0, xOffset: 20, width: 230 },
    { id: 'yard', label: 'Backyard & Hills Hoist', floor: 0, xOffset: 265, width: 125, isYard: true }
  ],
  getInteraction({ hour, loopManager, clock }) {
    if (hour >= 8.5 && hour < 15) {
      return {
        speaker: 'No. 2 — Empty House',
        text: 'Toby is at school. Through the cutaway kitchen window you notice a bowl of dog biscuits on the counter, and in the backyard a small kelpie pup is sniffing eagerly at a loose paling in the timber fence shared with No. 3.',
        choices: [
          {
            label: 'Note the loose fence paling in your Journal',
            effect: () => {
              loopManager.addClue(
                'loose_fence',
                'No. 2 & No. 3 Shared Fence',
                'A timber paling between No. 2 and No. 3 is loose enough for Toby’s kelpie pup Barnaby to squeeze through.',
                clock.formatTime()
              );
            }
          },
          { label: 'Step back to the street', action: 'close' }
        ]
      };
    }

    const choices = [];
    if (loopManager.hasFlag('found_lead') && !loopManager.hasFlag('tether_given')) {
      choices.push({
        label: 'Give Toby the braided leather dog lead from your moving boxes',
        effect: () => {
          loopManager.setFlag('tether_given');
          loopManager.addClue(
            'tether_given_clue',
            'Barnaby’s New Lead',
            'You gave Toby a sturdy leather lead so Barnaby can’t bolt toward the road.',
            clock.formatTime()
          );
        },
        nextText:
          'Toby’s eyes light up. "Whoa, proper braided leather! Thanks, mister! Come here Barnaby, no more escaping under Mr. Arthur’s fence!"'
      });
    }

    choices.push({
      label: 'Ask Toby about Barnaby the kelpie',
      effect: () => {
        loopManager.addClue(
          'toby_pup',
          'Toby & Barnaby (No. 2)',
          'Toby’s new kelpie pup Barnaby loves chasing cars at dusk whenever he gets loose.',
          clock.formatTime()
        );
      },
      nextText:
        '"He’s super fast! Mum says I can’t take him out front without a proper lead because he chases headlights after dinner, and his old puppy collar snapped this morning."'
    });

    choices.push({ label: 'Wave goodbye', action: 'close' });

    return {
      speaker: 'Toby (7) — No. 2',
      text: 'Toby is kneeling on the grass beside a bouncy red-and-tan kelpie pup. "Hey! You’re the new person at No. 13! Look at Barnaby—he can almost jump as high as the clothesline."',
      choices
    };
  }
};
