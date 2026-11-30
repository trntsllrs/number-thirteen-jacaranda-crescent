export class LoopManager {
  constructor() {
    this.loopCount = 1;
    this.clues = new Map();
    this.lessons = new Map();
    this.dailyFlags = new Set();
    this.tragedyResolved = false;
    this.loopEnded = false;
  }

  resetForNewLoop() {
    this.loopCount += 1;
    this.dailyFlags.clear();
    this.tragedyResolved = false;
    this.loopEnded = false;
  }

  setFlag(flag) {
    this.dailyFlags.add(flag);
  }

  hasFlag(flag) {
    return this.dailyFlags.has(flag);
  }

  addClue(id, title, detail, formattedTime) {
    if (!this.clues.has(id)) {
      this.clues.set(id, { id, title, detail, timeDiscovered: formattedTime });
      return true;
    }
    return false;
  }

  addLesson(id, name, sourceHouse, description) {
    if (!this.lessons.has(id)) {
      this.lessons.set(id, { id, name, sourceHouse, description });
      return true;
    }
    return false;
  }

  hasLesson(id) {
    return this.lessons.has(id);
  }

  evaluateEveningOutcome() {
    const fenceFixed = this.hasFlag('fence_fixed');
    const marcusCalmed = this.hasFlag('marcus_calmed');
    const tetherGiven = this.hasFlag('tether_given');

    if (fenceFixed || marcusCalmed || tetherGiven) {
      this.tragedyResolved = true;
      let reason = '';
      if (fenceFixed) {
        reason = 'Because you helped Arthur at No. 3 mend the loose timber paling earlier, Barnaby the kelpie pup stayed safely in the backyard sniffing clover.';
      } else if (marcusCalmed) {
        reason = 'Because you calmed Marcus at No. 19 with warm sourdough and a listening ear, he picked up his wife’s prescription at 5:15 PM instead of speeding down the crescent at dusk.';
      } else if (tetherGiven) {
        reason = 'Because you passed along the braided lead from your moving boxes to Toby at No. 2, Barnaby never slipped his collar.';
      }
      return {
        saved: true,
        title: '8:14 PM — An Ordinary Evening',
        description:
          'At 8:14 PM, headlights sweep across the purple jacaranda blossoms on the bitumen. Nothing happens. A magpie warbles from the powerline, screen doors slam softly, and life on Jacaranda Crescent carries on.',
        detail: reason
      };
    }

    return {
      saved: false,
      title: '8:14 PM — Screech of Tyres',
      description:
        'At 8:14 PM, a kelpie pup slips through a loose paling at No. 2. Seven-year-old Toby bolts onto the road after him just as Marcus from No. 19—frantic to reach the late-night chemist—rounds the blind bend.',
      detail:
        'No one on Jacaranda Crescent meant any harm. Just three ordinary errands colliding in the dark. Remember what you saw tonight when dawn returns.'
    };
  }
}
