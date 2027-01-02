// Weekly project screenshots. Opens each project that lives on this site in a real
// browser, captures the page as a PNG, stores it in public file storage and writes
// the URL onto the project as its preview. Admin-only: a workflow calls it as an admin.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.78';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const OWN_PAGE = /^https?:\/\/(www\.)?tejusbhasin\.info(\/|$)/i;
const VIEWPORT = { width: 1024, height: 640 };
const SETTLE_MS = 3000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { items: projects } = await base44.asServiceRole.entities.Project.list({ limit: 200 });
    const targets = projects.filter((p) => p.visible !== false && OWN_PAGE.test(p.url || ''));
    if (!targets.length) return Response.json({ updated: 0, results: [] });

    const session = await base44.asServiceRole.browser.getSession();
    let stagehand;
    const results = [];
    try {
      const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
      stagehand = new Stagehand({
        env: 'LOCAL',
        localBrowserLaunchOptions: { cdpUrl: session.connectionUrl },
        model: {
          modelName: 'openai/gpt_6_luna',
          apiKey: token,
          baseURL,
          headers,
          openaiEndpointFormat: 'chat',
        },
        disablePino: true,
      });
      await stagehand.init();

      const page = stagehand.context.pages()[0];
      await page.setViewportSize(VIEWPORT).catch(() => {});

      for (const project of targets) {
        try {
          await page.goto(project.url, { waitUntil: 'load', timeout: 45000 });
          await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
          // Never overwrite a real preview with the login wall: if the page is gated,
          // leave the project as it is and say so.
          const text = await page
            .evaluate(() => (document.body?.innerText || "").slice(0, 600))
            .catch(() => "");
          if (/sign in to continue/i.test(text)) {
            results.push({ name: project.name, ok: false, error: 'Page showed the sign-in screen' });
            continue;
          }
          const buffer = await page.screenshot({ type: 'png' });
          const file = new File([buffer], `${project.slug || project.id}.png`, { type: 'image/png' });
          const { file_url } = await base44.asServiceRole.integrations.Core.UploadPublicFile({ file });
          await base44.asServiceRole.entities.Project.update(project.id, { preview: file_url });
          results.push({ name: project.name, ok: true, preview: file_url });
        } catch (error) {
          results.push({ name: project.name, ok: false, error: String(error?.message || error) });
        }
      }
    } finally {
      await stagehand?.close().catch(() => {});
      await session.end();
    }

    return Response.json({ updated: results.filter((r) => r.ok).length, results });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } }
      );
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}