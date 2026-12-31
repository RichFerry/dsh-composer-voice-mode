/** Browser audio helpers for Voice mode: canonical WAV, base64, and silence-trimmed resampling. */

function encodeWave(samples) {
  const bytes = new Uint8Array(44 + samples.length * 2)
  const view = new DataView(bytes.buffer)
  const text = function (at, value) { for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i) }
  text(0, 'RIFF')
  view.setUint32(4, bytes.length - 8, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, 16000, true)
  view.setUint32(28, 32000, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true)
  }
  return bytes
}

function audioBase64(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 8192) {
    text += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192))
  }
  return btoa(text)
}

function base64Bytes(value) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

/** Mix a decoded buffer down to one channel, limited to maxSeconds. */
function monoWithin(decoded, maxSeconds) {
  const frames = Math.max(1, Math.min(decoded.length, Math.floor(decoded.duration * decoded.sampleRate), Math.floor(maxSeconds * decoded.sampleRate)))
  const channels = decoded.numberOfChannels
  if (channels === 1) return decoded.getChannelData(0).subarray(0, frames)
  const output = new Float32Array(frames)
  for (let channel = 0; channel < channels; channel++) {
    const source = decoded.getChannelData(channel)
    for (let i = 0; i < frames; i++) output[i] += source[i]
  }
  for (let i = 0; i < frames; i++) output[i] /= channels
  return output
}

/** Trim leading/trailing silence around speech, keeping a little padding. */
function trimSilence(samples, sampleRate, threshold) {
  const lead = Math.floor(sampleRate * 0.12)
  const tail = Math.floor(sampleRate * 0.2)
  let first = -1
  let last = -1
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) > threshold) { first = i; break }
  }
  if (first < 0) return null
  for (let i = samples.length - 1; i >= first; i--) {
    if (Math.abs(samples[i]) > threshold) { last = i; break }
  }
  const from = Math.max(0, first - lead)
  const to = Math.min(samples.length, last + tail + 1)
  return samples.subarray(from, to)
}

/** Resample a mono signal to 16 kHz and encode canonical PCM16 WAV. */
async function resampleAndEncode(samples, sampleRate) {
  if (sampleRate === 16000) return encodeWave(samples)
  const length = Math.max(1, Math.floor(samples.length * 16000 / sampleRate))
  const offline = new OfflineAudioContext(1, length, 16000)
  const buffer = offline.createBuffer(1, samples.length, sampleRate)
  buffer.copyToChannel(samples, 0)
  const node = offline.createBufferSource()
  node.buffer = buffer
  node.connect(offline.destination)
  node.start()
  const rendered = await offline.startRendering()
  return encodeWave(rendered.getChannelData(0))
}

/**
 * Decode a MediaRecorder blob, trim silence, resample to 16 kHz and return the WAV plus whether speech was found.
 * @param blob - recorded audio.
 * @param context - capture AudioContext used for decoding.
 * @param maxSeconds - Host duration ceiling.
 * @param threshold - absolute amplitude above which a sample counts as speech.
 */
async function recordingToWave(blob, context, maxSeconds, threshold) {
  const decoded = await context.decodeAudioData(await blob.arrayBuffer())
  const mono = monoWithin(decoded, maxSeconds)
  const trimmed = trimSilence(mono, decoded.sampleRate, threshold)
  const source = trimmed === null ? mono : trimmed
  const wave = await resampleAndEncode(source, decoded.sampleRate)
  return { wave, hadSpeech: trimmed !== null }
}

function sleep(ms, signal) {
  return new Promise(function (resolve) {
    let timer
    const done = function () {
      clearTimeout(timer)
      if (signal) signal.removeEventListener('abort', done)
      resolve()
    }
    timer = setTimeout(done, ms)
    if (signal) {
      if (signal.aborted) { done(); return }
      signal.addEventListener('abort', done, { once: true })
    }
  })
}
