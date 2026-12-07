/** Routes that use the light Workbench theme. Keep in sync with the inline script in index.html. */
export const isWorkbenchRoute = (path) => /^\/(aboutUs|solutions|trustedBy)\/?$|^\/work\/[^/]+\/?$/.test(path);
