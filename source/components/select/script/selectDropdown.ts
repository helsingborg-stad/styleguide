import type Popover from '../../../js/popover/popover';

/**
 * Shows and hides the options popover, and keeps the toggle in sync with it.
 */
class SelectDropdown {
	private popoverElement: HTMLElement;

	constructor(
		private popover: Popover,
		private toggle: HTMLElement,
		private anchor: HTMLElement,
	) {
		this.popoverElement = this.popover.getPopoverData().popoverElement;
	}

	public init(): void {
		this.popover.setRelativeElement(this.anchor);

		this.toggle.addEventListener('click', () => this.toggleOpen());
		this.toggle.addEventListener('keydown', (event) => this.onKeydown(event));
		this.popoverElement.addEventListener('toggle', (event) => this.onToggle(event as ToggleEvent));
	}

	public show(): void {
		if (!this.isOpen()) {
			this.popoverElement.showPopover();
		}
	}

	public hide(): void {
		if (this.isOpen()) {
			this.popoverElement.hidePopover();
		}
	}

	public toggleOpen(): void {
		this.isOpen() ? this.hide() : this.show();
	}

	public isOpen(): boolean {
		return this.popoverElement.matches(':popover-open');
	}

	private onKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			this.toggleOpen();
		}
	}

	private onToggle(event: ToggleEvent): void {
		this.toggle.setAttribute('aria-expanded', String(event.newState === 'open'));
	}
}

export default SelectDropdown;
