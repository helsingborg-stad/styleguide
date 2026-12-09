import Slider, { SLIDER_CHANGE_EVENT, SLIDER_READY_EVENT } from '../index';

const SLIDE_WIDTH = 100;

function createSlider(slideCount = 3): { element: HTMLElement; track: HTMLElement } {
	const element = document.createElement('div');
	element.className = 'c-slider';
	element.innerHTML = `
		<div data-js-slider-track>
			<div data-js-slider-inner>
				${Array.from({ length: slideCount }, () => '<div class="c-slider__item"></div>').join('')}
			</div>
		</div>
	`;

	const track = element.querySelector<HTMLElement>('[data-js-slider-track]')!;
	let scrollLeft = 0;
	Object.defineProperty(track, 'scrollLeft', { get: () => scrollLeft, set: (value: number) => { scrollLeft = value; } });
	Object.defineProperty(track, 'clientWidth', { value: SLIDE_WIDTH });
	Object.defineProperty(track, 'scrollWidth', { value: SLIDE_WIDTH * slideCount });
	track.scrollTo = jest.fn((options?: ScrollToOptions | number) => {
		if (typeof options === 'object' && options.left !== undefined) scrollLeft = options.left;
	}) as unknown as HTMLElement['scrollTo'];

	element.querySelectorAll<HTMLElement>('.c-slider__item').forEach((slide, index) => {
		Object.defineProperty(slide, 'offsetLeft', { value: index * SLIDE_WIDTH });
		Object.defineProperty(slide, 'offsetWidth', { value: SLIDE_WIDTH });
	});

	document.body.appendChild(element);
	return { element, track };
}

describe('Slider', () => {
	beforeAll(() => {
		window.matchMedia = jest.fn().mockReturnValue({ matches: false });
	});

	afterEach(() => {
		document.body.innerHTML = '';
		jest.useRealTimers();
	});

	it('dispatches a ready event exposing the slider instance', () => {
		const { element } = createSlider();
		const listener = jest.fn();
		document.addEventListener(SLIDER_READY_EVENT, listener);

		const slider = new Slider(element);

		expect(listener).toHaveBeenCalledTimes(1);
		expect(listener.mock.calls[0][0].detail).toEqual({ sliderElement: element, slider });
		document.removeEventListener(SLIDER_READY_EVENT, listener);
	});

	it('scrolls the track to the requested slide with goTo', () => {
		const { element, track } = createSlider();
		const slider = new Slider(element);

		slider.goTo(2);

		expect(track.scrollTo).toHaveBeenCalledWith({ left: 2 * SLIDE_WIDTH, behavior: 'smooth' });
		expect(slider.getCurrentIndex()).toBe(2);
	});

	it('clamps goTo to the available slides', () => {
		const { element, track } = createSlider();
		const slider = new Slider(element);

		slider.goTo(10);

		expect(track.scrollTo).toHaveBeenCalledWith({ left: 2 * SLIDE_WIDTH, behavior: 'smooth' });
	});

	it('dispatches a change event once scrolling settles on a new slide', () => {
		const { element, track } = createSlider();
		const slider = new Slider(element);
		const listener = jest.fn();
		element.addEventListener(SLIDER_CHANGE_EVENT, listener);

		track.scrollLeft = SLIDE_WIDTH;
		track.dispatchEvent(new Event('scroll'));
		track.scrollLeft = 2 * SLIDE_WIDTH;
		track.dispatchEvent(new Event('scroll'));
		track.dispatchEvent(new Event('scrollend'));

		expect(listener).toHaveBeenCalledTimes(1);
		expect(listener.mock.calls[0][0].detail).toEqual({ sliderElement: element, slider, index: 2 });
	});

	it('falls back to a timeout when scrollend is not dispatched', () => {
		jest.useFakeTimers();
		const { element, track } = createSlider();
		new Slider(element);
		const listener = jest.fn();
		element.addEventListener(SLIDER_CHANGE_EVENT, listener);

		track.scrollLeft = SLIDE_WIDTH;
		track.dispatchEvent(new Event('scroll'));
		expect(listener).not.toHaveBeenCalled();

		jest.advanceTimersByTime(200);

		expect(listener).toHaveBeenCalledTimes(1);
		expect(listener.mock.calls[0][0].detail.index).toBe(1);
	});

	it('does not dispatch a change event when the slide is unchanged', () => {
		const { element, track } = createSlider();
		new Slider(element);
		const listener = jest.fn();
		element.addEventListener(SLIDER_CHANGE_EVENT, listener);

		track.scrollLeft = 20;
		track.dispatchEvent(new Event('scroll'));
		track.dispatchEvent(new Event('scrollend'));

		expect(listener).not.toHaveBeenCalled();
	});
});
