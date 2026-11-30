export const house15 = {
  number: 15,
  name: 'No. 15 — The Midnight Baker',
  tier: 'HEARTBEAT',
  style: 'brick',
  x: 1510,
  width: 260,
  floors: 2,
  roofColor: '#804a3e',
  wallColor: '#cfa68c',
  yardProp: 'veggie_patch',
  occupants: [
    {
      id: 'maya',
      name: 'Maya (34)',
      role: 'Artisan Baker',
      hairColor: '#231f20',
      shirtColor: '#f4f1ea',
      schedule: [
        { startHour: 0, endHour: 6, room: 'kitchen', activity: 'Pulling blistered sourdough loaves from the oven' },
        { startHour: 6, endHour: 13, room: 'bedroom', activity: 'Catching morning sleep with blackout curtains' },
        { startHour: 13, endHour: 24, room: 'kitchen', activity: 'Feeding starters & cooling warm loaves on racks' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Upstairs Loft', floor: 1, xOffset: 20, width: 220 },
    { id: 'kitchen', label: 'Brick Oven Kitchen', floor: 0, xOffset: 20, width: 220 }
  ],
  getInteraction({ hour, loopManager }) {
    if (hour >= 6 && hour < 13) {
      return {
        speaker: 'No. 15 — Quiet Kitchen',
        text: 'Maya is asleep upstairs after her night bake, though a basket of cooling rosemary sourdough sits on the kitchen table with a sticky note: "Help yourself, new neighbour!"',
        choices: [
          {
            label: 'Take a warm loaf of rosemary sourdough',
            effect: () => {
              loopManager.setFlag('has_sourdough');
              loopManager.addLesson(
                'warmth',
                'Shared Bread',
                'No. 15 (Maya)',
                'A fresh loaf from Maya’s kitchen. Breaks the ice with stressed or hurried neighbours.'
              );
            },
            nextText: 'The crust crackles softly in your hands. [Item & Strength Gained: Shared Bread]'
          },
          { label: 'Leave quietly', action: 'close' }
        ]
      };
    }

    return {
      speaker: 'Maya (34) — No. 15',
      text: 'Flour dusts Maya’s apron like snow. "Nothing settles a frantic mind faster than breaking warm bread together. Take a loaf—everyone on this street runs too hot by late afternoon."',
      choices: [
        {
          label: 'Accept a warm loaf of sourdough',
          effect: () => {
            loopManager.setFlag('has_sourdough');
            loopManager.addLesson(
              'warmth',
              'Shared Bread',
              'No. 15 (Maya)',
              'A fresh loaf from Maya’s kitchen. Breaks the ice with stressed or hurried neighbours.'
            );
          },
          nextText: 'Maya wraps a golden loaf in brown butcher’s paper. [Item & Strength Gained: Shared Bread]'
        },
        { label: 'Chat briefly and head out', action: 'close' }
      ]
    };
  }
};
