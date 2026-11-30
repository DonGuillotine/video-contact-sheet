import { ALL_FORMATS, BlobSource, CanvasSink, Input } from 'mediabunny';
import { sampleFrameTimes } from './frame-times.js';

const filePicker = document.querySelector('#video-file');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
const details = document.querySelector('#details');
const sheet = document.querySelector('#sheet');
const download = document.querySelector('#download');
const tileWidth = 384;
const tileHeight = 216;
const labelHeight = 34;
let downloadUrl;

filePicker.addEventListener('change', async () => {
  const [file] = filePicker.files;
  if (!file) return;

  filePicker.disabled = true;
  result.hidden = true;
  download.hidden = true;
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
  download.removeAttribute('href');
  status.textContent = 'Reading video…';
  let input;

  try {
    input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error('Choose a file that contains video.');
    if (!(await track.canDecode())) {
      throw new Error('This browser cannot read that video format. Try another file.');
    }

    const [first, end, width, height] = await Promise.all([
      track.getFirstTimestamp(), track.computeDuration(), track.getDisplayWidth(), track.getDisplayHeight(),
    ]);
    const { start, duration, times } = sampleFrameTimes(first, end);
    const sink = new CanvasSink(track, { width: tileWidth, height: tileHeight, fit: 'contain', poolSize: 1 });

    status.textContent = 'Extracting six frames…';
    sheet.width = tileWidth * 3;
    sheet.height = (tileHeight + labelHeight) * 2;
    const context = sheet.getContext('2d');
    context.fillStyle = '#152526';
    context.fillRect(0, 0, sheet.width, sheet.height);
    context.fillStyle = '#ffffff';
    context.font = '16px system-ui';

    let index = 0;
    for await (const frame of sink.canvasesAtTimestamps(times)) {
      if (!frame) throw new Error('A video frame could not be read. Try another file.');
      const x = (index % 3) * tileWidth;
      const y = Math.floor(index / 3) * (tileHeight + labelHeight);
      context.drawImage(frame.canvas, x, y);
      context.fillText(`${Math.max(0, frame.timestamp - start).toFixed(2)} s`, x + 12, y + tileHeight + 23);
      index += 1;
    }

    const png = await new Promise((resolve) => sheet.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('The image could not be exported.');

    downloadUrl = URL.createObjectURL(png);
    download.href = downloadUrl;
    download.download = `${file.name.replace(/\.[^.]+$/, '')}-contact-sheet.png`;
    details.textContent = `${file.name} · ${width} × ${height} · ${duration.toFixed(2)} s`;
    result.hidden = false;
    download.hidden = false;
    status.textContent = 'Six frames ready to download.';
  } catch (error) {
    status.textContent = error instanceof Error && error.message
      ? `Could not make a contact sheet. ${error.message}`
      : 'Could not read this video. Try another file.';
    filePicker.value = '';
  } finally {
    input?.dispose();
    filePicker.disabled = false;
  }
});
