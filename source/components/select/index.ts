import type Popover from '../../js/popover/popover';
import { SelectAttribute } from './script/interface';
import Select from './script/select';

type PopoverInitializedDetail = {
	popover: Popover;
	id: string;
	element: HTMLElement;
};

const onPopoverInitialized = (event: Event): void => {
	const { popover, element } = (event as CustomEvent<PopoverInitializedDetail>).detail;

	if (!element.hasAttribute(SelectAttribute.Popover)) {
		return;
	}

	const component = element.closest<HTMLElement>(`[${SelectAttribute.Component}]`);

	if (!component) {
		return;
	}

	new Select(component, popover).init();
};

// Registered right away (not on DOMContentLoaded): popovers are initialized
// once the page is ready, so the listener must already be in place.
export function init() {
	document.addEventListener('popover:initialized', onPopoverInitialized);
}
