import { expect, test } from '@playwright/test';
import { appRoute } from './helpers';

test('static hosting deep links render auth and demo storage routes', async ({ page }) => {
  const loginResponse = await page.goto(appRoute('/auth/login/'));
  expect(loginResponse?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();

  const registerResponse = await page.goto(appRoute('/auth/register/'));
  expect(registerResponse?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Create Your Account' })).toBeVisible();

  const demoStorageBaseResponse = await page.goto(appRoute('/demo-storage'));
  expect(demoStorageBaseResponse?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Demo File Unavailable' })).toBeVisible();

  const demoStorageSlashResponse = await page.goto(appRoute('/demo-storage/'));
  expect(demoStorageSlashResponse?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Demo File Unavailable' })).toBeVisible();

  const seededPreviewResponse = await page.goto(
    appRoute('/demo-storage/?bucket=pictures-and-documents&path=demo-faculty-1%2FCertificates%2Fsample-certificate.svg')
  );
  expect(seededPreviewResponse?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Demo File Preview' })).toBeVisible();
  await expect(page.getByText('sample-certificate.svg', { exact: true }).first()).toBeVisible();

  for (const sampleFile of [
    'sample-certificate.svg',
    'sample-transcript.svg',
    'sample-diploma.svg',
    'sample-cv.svg',
    'sample-research-summary.svg',
  ]) {
    const response = await page.goto(appRoute(`/demo-samples/${sampleFile}`));
    expect(response?.ok(), `${sampleFile} should resolve`).toBe(true);
    expect((await response?.text())?.trim(), `${sampleFile} should not be empty`).toBeTruthy();
  }
});

test('public landing actions resolve without 404s', async ({ page, request }) => {
  const response = await page.goto(appRoute('/'));
  expect(response?.ok()).toBe(true);

  await page.getByRole('link', { name: /start demo/i }).click();
  await expect(page).toHaveURL(/\/auth\/login\?demo=faculty$/);
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();

  await page.goto(appRoute('/'));
  await page.getByRole('link', { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/\/auth\/login$/);

  await page.goto(appRoute('/'));
  await page.getByRole('link', { name: /^register$/i }).click();
  await expect(page).toHaveURL(/\/auth\/register$/);

  const sampleDocuments = [
    { title: 'Certificate', fileName: 'sample-certificate.svg' },
    { title: 'Transcript', fileName: 'sample-transcript.svg' },
    { title: 'Diploma', fileName: 'sample-diploma.svg' },
    { title: 'Faculty CV', fileName: 'sample-cv.svg' },
    { title: 'Research Summary', fileName: 'sample-research-summary.svg' }
  ];

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(appRoute('/'));
  const previewButtons = page.getByRole('button', { name: /view sample$/i });
  await expect(previewButtons).toHaveCount(5);
  const cardTops = await previewButtons.evaluateAll(buttons =>
    buttons.map(button => Math.round(button.getBoundingClientRect().top))
  );
  expect(new Set(cardTops).size).toBe(1);

  for (const sample of sampleDocuments) {
    await page.getByRole('button', { name: `${sample.title} View sample` }).click();
    const dialog = page.getByRole('dialog', {
      name: `${sample.title} sample preview`
    });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole('img', { name: `${sample.title} sample preview` })
    ).toBeVisible();

    const downloadLink = dialog.getByRole('link', {
      name: `Download sample ${sample.title.toLowerCase()}`
    });
    const downloadHref = await downloadLink.getAttribute('href');
    expect(downloadHref).toContain(`/demo-samples/${sample.fileName}`);
    expect((await request.get(downloadHref!)).ok()).toBe(true);
    await expect(downloadLink).toHaveAttribute('download', sample.fileName);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }

  const answersResponse = await request.get(appRoute('/answers.md'));
  expect(answersResponse.ok()).toBe(true);
  expect(await answersResponse.text()).toContain('# Answer Engine Summary');

  const llmsResponse = await request.get(appRoute('/llms.txt'));
  expect(llmsResponse.ok()).toBe(true);
  expect((await llmsResponse.text()).trim()).toBeTruthy();
});

test('landing navigation is clear at the top and stays fixed with a surface after scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(appRoute('/'));

  const navigation = page.getByRole('navigation', { name: 'Public demo navigation' });
  const navigationContent = navigation.locator(':scope > div');
  await expect(navigation).toHaveAttribute('data-scrolled', 'false');
  await expect(navigation).toHaveCSS('position', 'fixed');
  expect(
    await navigation.evaluate(element => getComputedStyle(element).backgroundColor)
  ).toBe('rgba(0, 0, 0, 0)');
  const navigationBox = await navigation.boundingBox();
  const initialContentBox = await navigationContent.boundingBox();
  expect(navigationBox?.y).toBe(0);
  expect(initialContentBox?.x).toBe(80);

  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(navigation).toHaveAttribute('data-scrolled', 'true');
  expect(
    await navigation.evaluate(element => getComputedStyle(element).backgroundColor)
  ).not.toBe('rgba(0, 0, 0, 0)');
  expect(await navigation.evaluate(element => element.getBoundingClientRect().top)).toBe(0);
});

test('landing FAQ explains faculty workflows and public-site limits', async ({ page }) => {
  await page.goto(appRoute('/'));

  await expect(
    page.getByRole('heading', { name: 'Frequently asked questions' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Public demo facts' })
  ).toHaveCount(0);

  await page.getByRole('button', { name: 'How do faculty submit credentials?' }).click();
  await expect(
    page.getByText(/The submission appears in the review queue as Pending/)
  ).toBeVisible();

  await page.getByRole('button', { name: 'What do the review statuses mean?' }).click();
  await expect(
    page.getByText(/Approved credentials appear on the faculty profile/)
  ).toBeVisible();

  await page.getByRole('button', { name: 'Is this connected to official university records?' }).click();
  await expect(
    page.getByText(/does not connect to university systems/)
  ).toBeVisible();

  await page.getByRole('button', { name: 'Who maintains Smart Profile today?' }).click();
  await expect(
    page.getByText(/Mark Siazon maintains Smart Profile and does most of its current development/)
  ).toBeVisible();
  await expect(
    page.getByText(/Team 2nd Choice built the original 7th CCIS Hackathon project/)
  ).toBeVisible();
});

test('credential workflow section fits phone, tablet, and desktop layouts', async ({ page }) => {
  const viewports = [
    { name: 'phone', width: 320, height: 900 },
    { name: 'tablet breakpoint', width: 700, height: 900 },
    { name: 'tablet', width: 768, height: 900 },
    { name: 'tablet portrait', width: 1024, height: 1366 },
    { name: 'landscape phone', width: 844, height: 390 },
    { name: 'large tablet', width: 1023, height: 900 },
    { name: 'narrow desktop', width: 1024, height: 900 },
    { name: 'tablet landscape', width: 1150, height: 900 },
    { name: 'small desktop breakpoint', width: 1279, height: 900 },
    { name: 'small desktop', width: 1280, height: 900 },
    { name: 'desktop breakpoint', width: 1439, height: 900 },
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'large tablet portrait', width: 1280, height: 1600 },
    { name: 'large desktop portrait', width: 1440, height: 1800 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto(appRoute('/'));

    await expect(
      page.getByRole('heading', { name: 'Faculty profile management', exact: true })
    ).toBeVisible();
    await expect(
      page.getByText('Keep credentials, education, and experience together.')
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Submit a credential' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Review the submission' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Show approved credentials' })).toBeVisible();
    const laptopScreenshot = page.getByRole('img', {
      name: 'Faculty credential approvals open on a MacBook Pro.',
    });
    await expect(laptopScreenshot).toBeVisible();
    await expect(laptopScreenshot).toHaveJSProperty('naturalWidth', 1920);
    const imageRatio = await laptopScreenshot.evaluate(image => {
      const { width, height } = image.getBoundingClientRect();
      return width / height;
    });
    expect(imageRatio).toBeCloseTo(1920 / 1248, 2);
    const phoneScreenshot = page.getByRole('img', {
      name: 'The same approvals queue open on an iPhone.',
    });
    await expect(phoneScreenshot).toBeVisible();
    await expect(phoneScreenshot).toHaveJSProperty('naturalWidth', 804);
    await expect(page.locator('.workflow-device-pair__laptop .notch')).toHaveCount(0);
    const deviceLayout = await page.locator('.workflow-device-pair').evaluate((pair, viewport) => {
      const laptop = pair.querySelector('.workflow-device-pair__laptop')!.getBoundingClientRect();
      const phone = pair.querySelector('.workflow-device-pair__phone')!.getBoundingClientRect();
      const leftEdge = pair.querySelector('.workflow-device-pair__laptop .top-bar')!.getBoundingClientRect().left;
      const rightEdge = pair.querySelector('.workflow-device-pair__laptop .top-bar')!.getBoundingClientRect().right;
      const bounds = pair.getBoundingClientRect();
      const stacked = viewport.width < 640
        || viewport.height > viewport.width
        || (viewport.width >= 1024 && viewport.width < 1280);
      const intentionalOverlap = viewport.width >= 1280 && viewport.width > viewport.height;
      const phoneStyle = getComputedStyle(pair.querySelector('.workflow-device-pair__phone')!);
      const laptopStyle = getComputedStyle(pair.querySelector('.workflow-device-pair__laptop')!);

      return {
        devicesOverlap: laptop.left < phone.right
          && laptop.right > phone.left
          && laptop.top < phone.bottom
          && laptop.bottom > phone.top,
        intentionalOverlap,
        laptopFrameFits: leftEdge >= bounds.left && rightEdge <= bounds.right,
        laptopBaseClearsPhone: stacked || intentionalOverlap || rightEdge <= phone.left,
        phoneCentered: !stacked
          || Math.abs((phone.left + phone.right) / 2 - (bounds.left + bounds.right) / 2) <= 1,
        phoneFits: phone.left >= bounds.left
          && phone.right <= bounds.right
          && phone.bottom <= bounds.bottom,
        phoneInFront: !intentionalOverlap
          || Number(phoneStyle.zIndex) > Number(laptopStyle.zIndex),
        laptopWidth: laptop.width,
        phoneWidth: phone.width,
      };
    }, viewport);
    expect(deviceLayout.devicesOverlap, `Device overlap should match the composition at ${viewport.name}`)
      .toBe(deviceLayout.intentionalOverlap);
    expect(deviceLayout.laptopFrameFits, `MacBook base should fit at ${viewport.name}`).toBe(true);
    expect(deviceLayout.laptopBaseClearsPhone, `MacBook base should clear the iPhone at ${viewport.name}`).toBe(true);
    expect(deviceLayout.phoneCentered, `Stacked iPhone should center at ${viewport.name}`).toBe(true);
    expect(deviceLayout.phoneFits, `iPhone should stay inside the composition at ${viewport.name}`).toBe(true);
    expect(deviceLayout.phoneInFront, `iPhone should sit in front at ${viewport.name}`).toBe(true);
    if (deviceLayout.intentionalOverlap) {
      expect(deviceLayout.laptopWidth, 'Desktop MacBook mockup should be larger')
        .toBeGreaterThan(viewport.width >= 1440 ? 450 : 400);
      expect(deviceLayout.phoneWidth, 'Desktop iPhone mockup should be larger')
        .toBeGreaterThan(viewport.width >= 1440 ? 120 : 110);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      `Workflow section should fit on ${viewport.name}`
    ).toBe(true);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(appRoute('/'));
  await expect(page.locator('.workflow-device-pair__screen--light').first()).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('.workflow-device-pair__screen--dark').first()).toBeVisible();
  await expect(page.locator('.workflow-device-pair__screen--light').first()).toBeHidden();
});

test('landing FAQ adapts from phone to desktop without horizontal overflow', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(appRoute('/'));

    const heading = page.getByRole('heading', { name: 'Frequently asked questions' });
    const firstQuestion = page.getByRole('button', {
      name: 'How do faculty submit credentials?'
    });
    await expect(heading).toBeVisible();
    await expect(firstQuestion).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      `FAQ page should fit at ${width}px`
    ).toBe(true);

    if (width >= 1024) {
      const headingBox = await heading.boundingBox();
      const questionBox = await firstQuestion.boundingBox();
      expect(questionBox?.x).toBeGreaterThan(headingBox?.x ?? 0);
    }
  }
});
