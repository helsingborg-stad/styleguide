import { expect, test } from '@playwright/test';

for (const path of ['/components/brand', '/components/header']) {
	test(`brand text reflows alongside the logo in ${path}`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 900 });
		await page.goto(path);

		const brand = page.locator('.c-brand:has(.c-brand__container--flow):has(.c-brand__logotype)').first();
		const name = brand.locator('.c-brand__line').first();
		await expect(name).toBeVisible();
		await name.evaluate((element) => {
			element.textContent = 'Kultur- och fritidsförvaltningen i Helsingborgs kommun';
		});

		for (const rootSize of ['100%', '200%']) {
			await page.locator('html').evaluate((element, size) => {
				element.style.fontSize = size;
			}, rootSize);
			await expect(brand.locator('.c-brand__logotype')).toHaveCSS('flex-shrink', '0');
			await expect(name).toHaveCSS('white-space', 'normal');
			expect(await brand.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
		}
	});
}

test('explicit aspect ratio keeps the fixed SVG treatment', async ({ page }) => {
	await page.goto('/components/brand');
	await expect(page.locator('.c-brand[data-aspect-ratio] .c-brand__viewbox').first()).toBeVisible();
});
