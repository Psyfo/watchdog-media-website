import { revalidatePath } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
  RequestContext,
} from 'payload';

/**
 * Every public page is statically generated, so a content edit has to tell
 * Next.js to rebuild them. The site is small, so any change refreshes the
 * whole public tree rather than tracking which page shows what.
 *
 * Skipped when there is no Next.js request to revalidate from: the seed
 * migration sets `disableRevalidate`, and CLI scripts run outside Next.
 */
function refreshSite(req: PayloadRequest, context: RequestContext) {
  if (context?.disableRevalidate) return;
  try {
    revalidatePath('/', 'layout');
  } catch (err) {
    req.payload.logger.warn({ err, msg: 'Skipped site revalidation' });
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req, context }) => {
  refreshSite(req, context);
  return doc;
};

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req, context }) => {
  refreshSite(req, context);
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req, context }) => {
  refreshSite(req, context);
  return doc;
};

/** Hook set shared by every collection that appears on the public site. */
export const siteContentHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
};
