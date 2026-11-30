export const houseTemplate = {
  number: 99,
  name: 'No. 99 — Template Cottage',
  tier: 'VIGNETTE',
  style: 'queenslander',
  x: 0,
  width: 260,
  floors: 2,
  roofColor: '#5c6670',
  wallColor: '#e8dec8',
  yardProp: 'hills_hoist',
  occupants: [
    {
      id: 'npc_template',
      name: 'Sam',
      role: 'Neighbour',
      hairColor: '#3b2f2f',
      shirtColor: '#6d9dc5',
      schedule: [
        { startHour: 0, endHour: 8, room: 'bedroom', activity: 'Sleeping soundly' },
        { startHour: 8, endHour: 17, room: 'kitchen', activity: 'Brewing tea & reading the paper' },
        { startHour: 17, endHour: 24, room: 'yard', activity: 'Watering the garden' }
      ]
    }
  ],
  rooms: [
    { id: 'bedroom', label: 'Upstairs Bedroom', floor: 1, xOffset: 20, width: 220 },
    { id: 'kitchen', label: 'Kitchen & Veranda', floor: 0, xOffset: 20, width: 220 },
    { id: 'yard', label: 'Backyard', floor: 0, xOffset: 255, width: 110, isYard: true }
  ],
  getInteraction(state) {
    return {
      speaker: 'Sam (No. 99)',
      text: 'G’day! Welcome to Jacaranda Crescent. Quiet street, mostly—though everyone has their hands full today.',
      choices: [
        { label: 'Leave them to their afternoon', action: 'close' }
      ]
    };
  }
};
