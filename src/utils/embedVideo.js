export const embedYouTube = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/))([\w-]{11})/);
  if (!match) return null;
  const id = match[1];
  return `https://www.youtube.com/embed/${id}`;
};
