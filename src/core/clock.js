export class GameClock {
  constructor(startMinutes = 5 * 60 + 30) {
    this.startMinutes = startMinutes;
    this.minutes = startMinutes;
    this.speed = 1;
    this.paused = false;
    this.lastHourTriggered = -1;
    this.onHourChange = null;
    this.onTick = null;
  }

  reset() {
    this.minutes = this.startMinutes;
    this.lastHourTriggered = -1;
  }

  setSpeed(multiplier) {
    this.speed = multiplier;
  }

  update(dtSeconds) {
    if (this.paused) return;
    const deltaGameMinutes = dtSeconds * 1.0 * this.speed;
    this.minutes += deltaGameMinutes;
    if (this.minutes >= 1440) {
      this.minutes -= 1440;
    }
    const currentHour = Math.floor(this.minutes / 60);
    if (currentHour !== this.lastHourTriggered) {
      this.lastHourTriggered = currentHour;
      if (this.onHourChange) {
        this.onHourChange(currentHour, this.minutes);
      }
    }
    if (this.onTick) {
      this.onTick(this.minutes);
    }
  }

  advanceMinutes(mins) {
    this.minutes = (this.minutes + mins) % 1440;
  }

  getHourFloat() {
    return this.minutes / 60;
  }

  formatTime() {
    const totalMins = Math.floor(this.minutes);
    let hours = Math.floor(totalMins / 60) % 24;
    const mins = totalMins % 60;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
  }

  getPhaseLabel() {
    const h = this.getHourFloat();
    if (h >= 3.5 && h < 5.5) return '4AM RUBBISH RUN';
    if (h >= 5.5 && h < 7.5) return 'MAGPIE DAWN';
    if (h >= 7.5 && h < 12) return 'MORNING SUN';
    if (h >= 12 && h < 15.5) return 'HIGH AFTERNOON';
    if (h >= 15.5 && h < 17.5) return 'SCHOOL BELL & CICADAS';
    if (h >= 17.5 && h < 19.5) return 'GOLDEN HOUR & MILK RUN';
    if (h >= 19.5 && h < 22) return 'WARM VERANDA NIGHT';
    return 'DEEP MIDNIGHT';
  }
}
