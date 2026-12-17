import type Popover from '../../../../js/popover/popover';
import SelectDropdown from '../selectDropdown';

// jsdom has no popover API: fake showPopover/hidePopover, :popover-open and the toggle event.
function createPopoverElement(): HTMLElement {
	const element = document.createElement('div');
	let open = false;
	const setOpen = (value: boolean) => {
		open = value;
		element.dispatchEvent(Object.assign(new Event('toggle'), { newState: open ? 'open' : 'closed' }));
	};
	const matches = element.matches.bind(element);

	element.showPopover = () => setOpen(true);
	element.hidePopover = () => setOpen(false);
	element.matches = (selector: string) => (selector === ':popover-open' ? open : matches(selector));

	return element;
}

function setup() {
	const anchor = document.createElement('div');
	const toggle = document.createElement('div');
	const popoverElement = createPopoverElement();
	const popover = {
		getPopoverData: () => ({ popoverElement }),
		setRelativeElement: jest.fn(),
	} as unknown as Popover;

	anchor.append(toggle, popoverElement);
	document.body.append(anchor);

	const dropdown = new SelectDropdown(popover, toggle, anchor);
	dropdown.init();

	return { dropdown, popover, anchor, toggle };
}

describe('SelectDropdown', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('anchors the popover to the select', () => {
		const { popover, anchor } = setup();

		expect(popover.setRelativeElement).toHaveBeenCalledWith(anchor);
	});

	it('opens and closes when the toggle is clicked', () => {
		const { dropdown, toggle } = setup();

		toggle.click();
		expect(dropdown.isOpen()).toBe(true);

		toggle.click();
		expect(dropdown.isOpen()).toBe(false);
	});

	it.each(['Enter', ' '])('toggles on the "%s" key', (key) => {
		const { dropdown, toggle } = setup();
		const event = new KeyboardEvent('keydown', { key, cancelable: true });

		toggle.dispatchEvent(event);

		expect(dropdown.isOpen()).toBe(true);
		expect(event.defaultPrevented).toBe(true);
	});

	it('ignores other keys', () => {
		const { dropdown, toggle } = setup();

		toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));

		expect(dropdown.isOpen()).toBe(false);
	});

	it('keeps aria-expanded in sync with the popover', () => {
		const { dropdown, toggle } = setup();

		dropdown.show();
		expect(toggle.getAttribute('aria-expanded')).toBe('true');

		dropdown.hide();
		expect(toggle.getAttribute('aria-expanded')).toBe('false');
	});
});
