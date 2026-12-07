// One place that decides a file's icon label, colour and usage category.
const G = [
  ['PDF', '#D64545', 'docs', 'pdf'],
  ['DOC', '#2B6CD3', 'docs', 'doc docx odt rtf'],
  ['XLS', '#1E8E4E', 'docs', 'xls xlsx csv ods'],
  ['PPT', '#E2672A', 'docs', 'ppt pptx odp key'],
  ['TXT', '#6B7280', 'docs', 'txt md log'],
  ['ZIP', '#B7791F', 'archives', 'zip rar 7z tar gz tgz bz2'],
  ['IMG', '#8A5CD6', 'images', 'png jpg jpeg gif webp svg bmp heic avif ico'],
  ['AUD', '#D6457F', 'media', 'mp3 wav flac m4a ogg aac'],
  ['VID', '#C2410C', 'media', 'mp4 mov mkv webm avi m4v'],
  ['</>', '#475569', 'other', 'js ts jsx tsx py java c cpp h cs go rs php rb json html css xml yml yaml sh sql'],
];
const MAP = {};
for (const [label, color, cat, exts] of G) for (const e of exts.split(' ')) MAP[e] = { label, color, cat };

export const kind = name => MAP[(name.split('.').pop() || '').toLowerCase()] || { label: 'FILE', color: '#8A93A0', cat: 'other' };
export const CATS = [
  ['images', 'Images', '#8A5CD6'],
  ['docs', 'Documents', '#2B6CD3'],
  ['archives', 'Archives', '#B7791F'],
  ['media', 'Audio and video', '#D6457F'],
  ['other', 'Other', '#8A93A0'],
];
