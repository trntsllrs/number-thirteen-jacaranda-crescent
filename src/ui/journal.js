export class JournalUI {
  constructor(loopManager) {
    this.loopManager = loopManager;
    this.modal = document.getElementById('journal-modal');
    this.cluesList = document.getElementById('journal-clues');
    this.lessonsList = document.getElementById('journal-lessons');
    this.badge = document.getElementById('clue-badge');

    document.getElementById('btn-journal').addEventListener('click', () => this.open());
    document.getElementById('journal-close').addEventListener('click', () => this.close());
  }

  updateBadge() {
    this.badge.textContent = String(this.loopManager.clues.size + this.loopManager.lessons.size);
  }

  open() {
    this.render();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
  }

  render() {
    this.cluesList.innerHTML = '';
    if (this.loopManager.clues.size === 0) {
      this.cluesList.innerHTML =
        '<li><em>No clues recorded yet. Click on houses along Jacaranda Crescent to observe rooms and talk with neighbours.</em></li>';
    } else {
      for (const clue of this.loopManager.clues.values()) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>[${clue.timeDiscovered}] ${clue.title}</strong>${clue.detail}`;
        this.cluesList.appendChild(li);
      }
    }

    this.lessonsList.innerHTML = '';
    if (this.loopManager.lessons.size === 0) {
      this.lessonsList.innerHTML =
        '<li><em>Spend time with neighbours who practise a craft or quiet strength (like Henri at No. 8 or Maya at No. 15).</em></li>';
    } else {
      for (const lesson of this.loopManager.lessons.values()) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${lesson.name} — ${lesson.sourceHouse}</strong>${lesson.description}`;
        this.lessonsList.appendChild(li);
      }
    }
  }
}
