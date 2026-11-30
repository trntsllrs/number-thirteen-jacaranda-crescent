export class DialogueUI {
  constructor(onStateChanged) {
    this.onStateChanged = onStateChanged;
    this.modal = document.getElementById('dialogue-modal');
    this.houseTag = document.getElementById('dlg-house-tag');
    this.speaker = document.getElementById('dlg-speaker');
    this.text = document.getElementById('dlg-text');
    this.choices = document.getElementById('dlg-choices');

    document.getElementById('dlg-close').addEventListener('click', () => this.close());
  }

  open(house, interactionData) {
    this.houseTag.textContent = `HOUSE ${house.number} • ${house.tier}`;
    this.speaker.textContent = interactionData.speaker;
    this.text.textContent = interactionData.text;
    this.renderChoices(interactionData.choices);
    this.modal.classList.remove('hidden');
  }

  renderChoices(choicesList) {
    this.choices.innerHTML = '';
    for (const ch of choicesList) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        if (ch.effect) {
          ch.effect();
          if (this.onStateChanged) this.onStateChanged();
        }
        if (ch.nextText) {
          this.text.textContent = ch.nextText;
          this.renderChoices([{ label: 'Continue', action: 'close' }]);
        } else {
          this.close();
        }
      });
      this.choices.appendChild(btn);
    }
  }

  close() {
    this.modal.classList.add('hidden');
  }
}
