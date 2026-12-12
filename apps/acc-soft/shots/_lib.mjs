// Helpers shared by the shot lists in this folder (files starting with _ are not shot lists).

export const SAMPLE_WORKFLOW = 'Đối soát theo đơn (HDCT ↔ BC)';

/** A workflow-screen tab (Radix tab, falls back to a button with the same name). */
export const tab = (page, name) =>
  page
    .getByRole('tab', { name, exact: true })
    .or(page.getByRole('button', { name, exact: true }));

/** Opens the bundled sample workflow from the list. */
export async function openWorkflow(page, name = SAMPLE_WORKFLOW) {
  await page.getByText(name, { exact: true }).first().click();
  await page.getByRole('button', { name: 'Kỹ thuật' }).waitFor();
}

/** Picks a fake file in the next file chooser; the preview only reads its name. */
export async function chooseFile(page, trigger, name) {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    trigger.click(),
  ]);
  await chooser.setFiles({
    name,
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(''),
  });
}
