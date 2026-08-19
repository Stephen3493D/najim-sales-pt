/**
 * Admin panel route configuration.
 *
 * The admin panel is accessed via the URL hash `#<ADMIN_HASH>`.
 * This is a 64-character alphanumeric string — long enough to be
 * practically unguessable, but still visible in the client source code
 * (this is obscurity, not true security).
 *
 * The old `#admin` route now shows a 404 page (see NotFound component).
 *
 * To access the admin panel, append `#tezRqSpExRJDjMLnemtQOMhzHgBcZKVvTLJxt1ct04etOk2GsfjbNmCUrtDo0BQM`
 * to the site URL, e.g.:
 *   https://najim-sales-pt.onrender.com/#tezRqSpExRJDjMLnemtQOMhzHgBcZKVvTLJxt1ct04etOk2GsfjbNmCUrtDo0BQM
 *
 * The desktop redirect in layout.tsx also exempts this hash so the
 * operator can manage orders from a desktop browser.
 */
export const ADMIN_HASH = 'tezRqSpExRJDjMLnemtQOMhzHgBcZKVvTLJxt1ct04etOk2GsfjbNmCUrtDo0BQM';

/**
 * The full hash including the leading `#`.
 * Used for comparison with window.location.hash.
 */
export const ADMIN_HASH_ROUTE = `#${ADMIN_HASH}`;

/**
 * The old admin route — visiting this now shows a 404 page.
 */
export const OLD_ADMIN_ROUTE = '#admin';
