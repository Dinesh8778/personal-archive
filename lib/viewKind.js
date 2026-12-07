// Which files the in-browser viewer can show. Anything else is downloaded.
const K = {
  image: 'png jpg jpeg gif webp svg bmp avif ico',
  pdf: 'pdf',
  video: 'mp4 webm mov m4v',
  audio: 'mp3 wav ogg m4a flac aac',
  docx: 'docx',
  xlsx: 'xlsx',
  text: 'txt md log json js ts jsx tsx py java c cpp h cs go rs php rb html css xml yml yaml sh sql csv ini',
};
const MAP = {};
for (const [k, v] of Object.entries(K)) for (const e of v.split(' ')) MAP[e] = k;
export const viewKind = name => MAP[(name.split('.').pop() || '').toLowerCase()] || null;
