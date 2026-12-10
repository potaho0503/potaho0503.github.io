// Retired demonstration posts from the original gallery.
const retired = new Set([
  "24351e66-d2e1-4966-8ac3-296279737595",
  "72ca4e7f-62f8-48d6-8461-0d2f587bbb05",
  "6577e3fc-c566-4267-879b-f2f2a5a4c1d5",
]);
export const isPublishedGalleryPost = (id: string) => !retired.has(id);
