import { expect, test } from '@playwright/test';

test('heading hierarchy follows the text slot and wraps at enlarged text sizes', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/components/typography');
	await page.evaluate(() => {
		const fixture = document.createElement('section');
		fixture.id = 'type-role-fixture';
		fixture.className = 'o-type-container';
		fixture.style.maxInlineSize = '100%';
		fixture.innerHTML = '<h1>Kultur- och fritidsförvaltningen i Helsingborgs kommun</h1><h2>Föreningsstöd</h2><h3>Ansökan</h3><span class="u-type-display">Helsingborg</span>';
		document.body.prepend(fixture);
	});
	const fixture = page.locator('#type-role-fixture');
	const readSizes = () =>
		fixture.locator('h1, h2, h3, .u-type-display').evaluateAll((elements) => elements.map((element) => parseFloat(getComputedStyle(element).fontSize)));

	for (const [width, sizes] of [
		[320, [27, 24, 22, 32]],
		[640, [34, 28, 24, 44]],
		[960, [41, 32, 26, 56]],
	] as const) {
		await fixture.evaluate((element, inlineSize) => (element.style.inlineSize = `${inlineSize}px`), width);
		expect(await readSizes()).toEqual([...sizes]);
	}

	await page.setViewportSize({ width: 320, height: 900 });
	expect(await readSizes()).toEqual([27, 24, 22, 32]);
	await page.locator('html').evaluate((element) => (element.style.fontSize = '200%'));
	expect(await readSizes()).toEqual([54, 48, 44, 64]);
	expect(await fixture.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
});

test('hero display type follows the text slot on a wide viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/components/hero');
	const hero = page.locator('.c-hero--default:has(.c-hero__title.c-typography__variant--h1)').first();
	const title = hero.locator('.c-hero__title.c-typography__variant--h1');
	await hero.evaluate((element) => (element.style.inlineSize = '320px'));
	await expect(title).toHaveCSS('font-size', '32px');

	await hero.evaluate((element) => (element.style.inlineSize = '960px'));
	expect(await title.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThan(32);

	await page.setViewportSize({ width: 320, height: 900 });
	await hero.evaluate((element) => (element.style.inlineSize = '100%'));
	await title.evaluate((element) => {
		element.textContent = 'Kultur- och fritidsförvaltningen i Helsingborgs kommun';
	});
	await page.locator('html').evaluate((element) => (element.style.fontSize = '200%'));
	await expect(title).toHaveCSS('font-size', '64px');
	expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
});

test('Type Scale changes responsive headings in the Design Builder preview', async ({ page }) => {
	await page.goto('/design-builder');
	const category = page.locator('[data-category-id="typography"]');
	const toggle = category.getByRole('button', { name: /Typography/ });
	if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
	const scale = category.getByRole('slider', { name: 'Type Scale', exact: true });
	const preview = page.locator('.db-preview');
	const headings = preview.getByRole('heading', { name: /^Heading [123]$/ });
	const body = preview.getByText(/quick brown fox/);
	const bodySize = await body.evaluate((element) => getComputedStyle(element).fontSize);

	const readSizes = () => headings.evaluateAll((elements) => elements.map((element) => parseFloat(getComputedStyle(element).fontSize)));
	for (const [option, expectedJump] of [
		['1.1', 1],
		['1.15', 1.1],
		['1.25', 1.5],
		['1.35', 1.85],
	] as const) {
		await scale.fill(option);
		await expect.poll(async () => {
			const [h1, h2, h3] = await readSizes();
			return (h1 - h2) / (h2 - h3);
		}).toBeCloseTo(expectedJump, 2);
	}
	const [expressiveH1] = await readSizes();
	await scale.press('End');
	await expect(scale).toHaveValue('1.5');
	await expect.poll(async () => {
		const [h1, h2, h3] = await readSizes();
		return { increase: Math.round((h1 - expressiveH1) * 100) / 100, jump: Math.round(((h1 - h2) / (h2 - h3)) * 100) / 100 };
	}).toEqual({ increase: 3.46, jump: 1.85 });

	await scale.press('ArrowLeft');
	await expect(scale).toHaveValue('1.45');
	await expect(body).toHaveCSS('font-size', bodySize);
});

test('Base Font Size grows the preview heading by a smaller percentage than body text', async ({ page }) => {
	await page.goto('/design-builder');
	const base = page.locator('design-builder [data-variable="--base-font-size"] select');
	const preview = page.locator('.db-preview');
	const heading = preview.getByText('Heading 1', { exact: true });
	const body = preview.getByText(/quick brown fox/);
	const readHeadingSize = () => heading.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

	await base.selectOption('1rem');
	await expect(body).toHaveCSS('font-size', '16px');
	const standardHeading = await readHeadingSize();

	await base.selectOption('1.125rem');
	await expect(body).toHaveCSS('font-size', '18px');
	await expect.poll(readHeadingSize).toBeCloseTo(standardHeading * (1 + (18 / 16 - 1) / 3), 2);
});
