/**
 * Tells listeners (validation, other select features) that the select value changed.
 */
export function dispatchSelectChange(select: HTMLSelectElement): void {
	select.dispatchEvent(new Event('input', { bubbles: true }));
	select.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Runs the callback after the select's form has been reset.
 * Capture phase: Chromium stops reset from bubbling past an outer form.
 * The select is reset after the reset event, so the callback runs on the next tick.
 */
export function onFormReset(select: HTMLSelectElement, callback: () => void): void {
	document.addEventListener(
		'reset',
		(event) => {
			if (select.form && event.target === select.form) {
				setTimeout(callback);
			}
		},
		true,
	);
}
