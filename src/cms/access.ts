import type { Access } from 'payload';

/** Anyone signed in to the admin. Every admin user is trusted with all content. */
export const signedIn: Access = ({ req }) => Boolean(req.user);

/** Published site content: readable by anyone, editable only when signed in. */
export const publicContent = {
  read: () => true,
  create: signedIn,
  update: signedIn,
  delete: signedIn,
};
