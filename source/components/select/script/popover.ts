/**
 * Toggles the select dropdown popover from the action overlay.
 * Browsers only honour popovertarget on buttons and inputs, so the overlay (a div) is wired up here.
 */
export class Popover {
	// Light dismiss closes the popover on pointerup, before the click fires. The toggle event
	// is queued and fires after the click, so this still says "open" while that click runs.
	private isOpen = false;

	constructor(
		private trigger: HTMLElement,
		private popoverElement: HTMLElement,
	) {}

	public init(): this {
		this.popoverElement.addEventListener('toggle', (event) => {
			this.isOpen = (event as ToggleEvent).newState === 'open';
		});

		this.trigger.addEventListener('click', () => this.popoverElement.togglePopover(!this.isOpen));

		return this;
	}

	public hide(): void {
		if (this.popoverElement.matches(':popover-open')) {
			this.popoverElement.hidePopover();
		}
	}
}
