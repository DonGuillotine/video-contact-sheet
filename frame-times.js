export function sampleFrameTimes(firstTimestamp, endTimestamp) {
  const start = Math.max(0, firstTimestamp);
  const duration = endTimestamp - start;
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('This video has no visible frames.');
  }

  return {
    start,
    duration,
    times: Array.from({ length: 6 }, (_, index) => start + (index + 0.5) * duration / 6),
  };
}
