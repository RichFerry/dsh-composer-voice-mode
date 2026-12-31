'use strict'
/** Runtime tests for the composer-native Voice mode controller. Not shipped. */
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const root = path.resolve(__dirname, '..')
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8')
assert.match(read('src/controller.js'), /var VAD_SILENCE_MS = 2000\n/, 'end-of-speech pause is 2 seconds')
let source = [read('src/locales.js'), read('src/wav.js'), read('src/controller.js')].join('\n\n')
source = source
  .replace('var VAD_INTERVAL_MS = 50', 'var VAD_INTERVAL_MS = 20')
  .replace('var VAD_SILENCE_MS = 2000', 'var VAD_SILENCE_MS = 120')
  .replace('var VAD_MIN_SPEECH_MS = 140', 'var VAD_MIN_SPEECH_MS = 30')
  .replace('var USER_SEND_GRACE_MS = 500', 'var USER_SEND_GRACE_MS = 120')
  .replace('var HOLD_RELEASE_GRACE_MS = 250', 'var HOLD_RELEASE_GRACE_MS = 50')
  .replace('var NOTICE_MS = 4500', 'var NOTICE_MS = 400')
  .replace(/, 3500\)/g, ', 300)')
  .replace(/, 4000\)/g, ', 300)')
  .replace(/, 4500\)/g, ', 300)')
  .replace(/, 5000\)/g, ', 300)')

let level = 0
let micOpens = 0
let denyNextMic = false
const fakeDocument = {
  hidden: false,
  listeners: new Map(),
  addEventListener(type, fn) { this.listeners.set(type, (this.listeners.get(type) || []).concat(fn)) },
  removeEventListener(type, fn) { this.listeners.set(type, (this.listeners.get(type) || []).filter((entry) => entry !== fn)) },
}
const fakeWindow = {
  listeners: new Map(),
  addEventListener(type, fn) { this.listeners.set(type, (this.listeners.get(type) || []).concat(fn)) },
  removeEventListener(type, fn) { this.listeners.set(type, (this.listeners.get(type) || []).filter((entry) => entry !== fn)) },
}
Object.defineProperty(globalThis, 'document', { value: fakeDocument, configurable: true })
Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true })
Object.defineProperty(globalThis, 'navigator', {
  value: {
    mediaDevices: {
      async getUserMedia() {
        micOpens += 1
        if (denyNextMic) {
          denyNextMic = false
          const denied = new Error('denied')
          denied.name = 'NotAllowedError'
          throw denied
        }
        return {
          getTracks() { return [{ stop() {}, addEventListener() {} }] },
          getAudioTracks() { return [{ stop() {}, addEventListener() {} }] },
        }
      },
    },
  },
  configurable: true,
})

class FakeAnalyser {
  constructor() { this.fftSize = 0 }
  getFloatTimeDomainData(target) { target.fill(level) }
}
class FakeAudioContext {
  constructor() { this.state = 'running'; this.destination = {}; this.started = Date.now(); this.closed = false }
  get currentTime() { return ((Date.now() - this.started) / 1000) * 20 }
  resume() { this.state = 'running'; return Promise.resolve() }
  close() { this.closed = true; this.state = 'closed'; return Promise.resolve() }
  createAnalyser() { return new FakeAnalyser() }
  createMediaStreamSource() { return { connect() {} } }
  createBuffer(channels, length, sampleRate) {
    const data = new Float32Array(length)
    return { duration: length / sampleRate, getChannelData() { return data }, copyToChannel() {} }
  }
  createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {}, addEventListener() {} } }
  async decodeAudioData() {
    const data = new Float32Array(3200)
    for (let i = 400; i < 2200; i++) data[i] = 0.2 * Math.sin(i / 8)
    return { sampleRate: 16000, duration: 0.2, length: data.length, numberOfChannels: 1, getChannelData() { return data } }
  }
}
class FakeMediaRecorder {
  constructor(stream) { this.stream = stream; this.mimeType = 'audio/webm'; this.state = 'inactive'; this.ondataavailable = null; this.onstop = null; this.onerror = null }
  start() {
    this.state = 'recording'
    setTimeout(() => { if (this.ondataavailable) this.ondataavailable({ data: new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/webm' }) }) }, 5)
  }
  stop() {
    if (this.state === 'inactive') return
    this.state = 'inactive'
    setTimeout(() => { if (this.onstop) this.onstop() }, 5)
  }
}
globalThis.AudioContext = FakeAudioContext
globalThis.MediaRecorder = FakeMediaRecorder
globalThis.OfflineAudioContext = class OfflineAudioContext { constructor() { throw new Error('OfflineAudioContext stub should not be used at 16 kHz') } }

const { createVoiceModeController } = new Function(source + '\nreturn { createVoiceModeController };')()

function delay(ms) { return new Promise((resolve) => setTimeout(resolve, ms)) }
async function waitFor(predicate, label, timeout = 5000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (predicate()) return
    await delay(10)
  }
  throw new Error('timed out waiting for ' + label)
}

const events = { sent: [], plans: [], synth: [], planRunning: [], planMicOpens: [], synthRunning: [] }
let seq = 1

function createHarness() {
  const state = { running: false }
  const sessionListeners = new Set()
  const chatListeners = new Set()
  const order = []
  const nodeMap = new Map()
  const chat = { order, nodes: { get(key) { return nodeMap.get(key) } } }
  const session = {
    getSnapshot() { return { running: state.running } },
    subscribe(fn) { sessionListeners.add(fn); return () => sessionListeners.delete(fn) },
  }
  function notifySession() { [...sessionListeners].forEach((fn) => fn()) }
  function notifyChat() { [...chatListeners].forEach((fn) => fn()) }
  function setRunning(value) { state.running = value; notifySession() }
  function upsert(node) {
    if (!nodeMap.has(node.key)) order.push(node.key)
    nodeMap.set(node.key, node)
    notifyChat()
  }
  function nextAnchor() { return seq++ }
  function emitUser(id, text, anchor) {
    upsert({ key: 'user:' + id, kind: 'user', id, target: 'chat', anchorSeq: anchor || nextAnchor(), visibility: 'visible', data: { kind: 'user', messageId: id, seq: anchor || 1, time: Date.now(), content: [{ type: 'text', text }], source: null } })
  }
  function emitAssistant(keySuffix, messageId, text, status, anchor) {
    const key = 'assistant:' + keySuffix
    const data = {
      status, turn: 1, step: 1, time: Date.now(), blocks: [{ kind: 'text', text }],
    }
    if (status === 'settled') {
      data.finalNode = { kind: 'assistant', seq: anchor, messageId, time: Date.now(), turn: 1, step: 1, blocks: [{ kind: 'text', text }] }
    }
    upsert({ key, kind: 'assistant-step', id: keySuffix, target: 'chat', anchorSeq: anchor, visibility: 'visible', data })
  }
  function scheduleTurn(prefix, userText, stageText, finalText, baseDelay) {
    const base = baseDelay || 0
    const uid = 'u' + Math.random().toString(36).slice(2, 7)
    const a1 = nextAnchor()
    const a2 = nextAnchor()
    setTimeout(() => { emitUser(uid, userText, a1 - 1); setRunning(true) }, base + 5)
    setTimeout(() => emitAssistant(prefix + ':s1', prefix + '-m1', stageText, 'running', a1), base + 35)
    setTimeout(() => emitAssistant(prefix + ':s1', prefix + '-m1', stageText, 'settled', a1), base + 60)
    setTimeout(() => emitAssistant(prefix + ':s2', prefix + '-m2', finalText, 'running', a2), base + 150)
    setTimeout(() => emitAssistant(prefix + ':s2', prefix + '-m2', finalText, 'settled', a2), base + 175)
    setTimeout(() => setRunning(false), base + 230)
  }
  const binding = { sessionId: 's1', session, chat }
  const target = {
    getSnapshot() { return chat },
    subscribe(fn) { chatListeners.add(fn); return () => chatListeners.delete(fn) },
  }
  const ctx = {
    sessions: {
      binding(id) { return id === 's1' ? binding : undefined },
      scope(id) {
        if (id !== 's1') return undefined
        return {
          get(name) {
            if (name !== 'conversation') return undefined
            return {
              send: async (text) => {
                events.sent.push(text)
                scheduleTurn('v' + seq, text, '阶段回复：我先查一下。', '最终回复：已经查完了。', 0)
              },
            }
          },
        }
      },
      list: { subscribe() { return () => {} } },
    },
    uiConversation: { binding() { return { target() { return target } } } },
    locale: { bind() { return (key) => key } },
    get() { return undefined },
  }
  return {
    ctx, events, setRunning, emitUser, emitAssistant, session, state,
    scheduleTurn,
    hostTurn(prefix, userText, stageText, finalText) { scheduleTurn(prefix, userText, stageText, finalText, 0) },
    getRunning() { return state.running },
    settledCount() { return [...nodeMap.values()].filter((node) => node.kind === 'assistant-step' && node.data && node.data.status === 'settled').length },
  }
}

function createSpeechRemote() {
  const catalog = {
    providers: [{ id: 'deepseek-asr', name: 'DeepSeek', location: 'cloud', languages: ['auto', 'zh'], preparation: { phase: 'ready' } }],
    selection: { mode: 'auto', providerId: 'deepseek-asr', language: 'zh' },
    maxAudioBytes: 4 * 1024 * 1024,
    maxDurationSeconds: 120,
  }
  let aborted = false
  let failureCode = null
  let emptyOnce = false
  return {
    failNext(code) { failureCode = code },
    emptyNext() { emptyOnce = true },
    async *follow(signal) {
      signal.addEventListener('abort', () => { aborted = true }, { once: true })
      yield catalog
      await new Promise((resolve) => signal.addEventListener('abort', resolve, { once: true }))
    },
    async transcribe(request) {
      assert.ok(request.audioBase64.length > 20)
      await delay(10)
      if (failureCode) {
        const code = failureCode
        failureCode = null
        return { ok: false, error: { code: 'speech/transcription-failed', message: 'synthetic failure', details: { reason: 'synthetic', code } } }
      }
      if (emptyOnce) { emptyOnce = false; return { ok: true, value: { text: '   ', audioSeconds: 0.2, inferenceSeconds: 0.01 } } }
      return { ok: true, value: { text: '你好，请开始。', audioSeconds: 0.2, inferenceSeconds: 0.01 } }
    },
    get aborted() { return aborted },
  }
}

function createReadRemote(harness) {
  const status = {
    state: 'ready',
    synthesis: { voices: ['stella', 'tide'], voice: 'stella', sampleRate: 16000 },
  }
  let aborted = false
  let failNextSynth = false
  return {
    failNext() { failNextSynth = true },
    async *follow(signal) {
      signal.addEventListener('abort', () => { aborted = true }, { once: true })
      yield status
      await new Promise((resolve) => signal.addEventListener('abort', resolve, { once: true }))
    },
    async plan(target) {
      events.plans.push({ target, running: harness.getRunning(), micOpens, settled: harness.settledCount() })
      return { ok: true, value: { seq: 10, segments: [{ start: 0, end: 12 }], dispatchBelowMs: 50, sampleRate: 16000, voice: 'stella' } }
    },
    async *synthesize(request, signal) {
      events.synth.push(request)
      events.synthRunning.push(harness.getRunning())
      if (failNextSynth) {
        failNextSynth = false
        const failure = new Error('synthetic synthesis timeout')
        failure.code = 'readAloud/synthesis-failed'
        failure.details = { reason: 'synthetic', code: 'timeout' }
        throw failure
      }
      const pcm = new Uint8Array(3200)
      for (let i = 0; i < pcm.length; i += 2) { const v = Math.round(Math.sin(i / 10) * 6000); pcm[i] = v & 255; pcm[i + 1] = (v >> 8) & 255 }
      yield { pcm: Buffer.from(pcm).toString('base64') }
      if (signal.aborted) return
      await delay(10)
      yield { pcm: Buffer.from(pcm).toString('base64') }
    },
    get aborted() { return aborted },
  }
}

async function speakOnce() {
  level = 0.2
  await delay(90)
  level = 0
}

async function speakWithBriefPause() {
  level = 0.2
  await delay(60)
  level = 0
  await delay(60)
  assert.equal(events.sent.length, 0, 'a pause shorter than the silence window does not send')
  level = 0.2
  await delay(60)
  level = 0
}

async function main() {
  const harness = createHarness()
  const controller = createVoiceModeController(harness.ctx)
  const speech = createSpeechRemote()
  const read = createReadRemote(harness)
  controller.attachSpeech(speech)
  controller.attachRead(read)
  controller.setNavigation(true)
  controller.setAccountSignIn(true)
  await waitFor(() => controller.state.get().speech.kind === 'ready' && controller.state.get().read.kind === 'ready', 'readiness')
  assert.deepEqual(controller.composerLabels(), ['input.send', 'input.send.steer', 'input.send.queue', 'input.sending'], 'composer send classification includes the transient sending state')
  assert.equal(controller.composerStopLabel(), 'input.stop', 'composer exposes the native stop label')

  // idle -> active -> listening
  controller.toggleVoice('s1')
  await waitFor(() => controller.state.get().phase === 'listening', 'initial listening')
  assert.equal(controller.state.get().active, true)
  assert.equal(controller.state.get().sessionId, 's1')
  assert.equal(micOpens, 1)

  // voice utterance -> STT -> send; stage and final replies are read while the turn is still running
  await speakWithBriefPause()
  await waitFor(() => events.sent.length === 1, 'voice send')
  assert.deepEqual(events.sent, ['你好，请开始。'])
  await waitFor(() => events.plans.length === 2 && controller.state.get().phase === 'listening', 'stage and final read', 6000)
  assert.deepEqual(events.plans.map((entry) => entry.target.messageId), ['v' + 1 + '-m1', 'v' + 1 + '-m2'])
  assert.equal(events.plans[0].running, true, 'stage reply read while the turn is still running')
  assert.equal(events.plans[0].settled >= 1, true, 'reading starts after a finalized stage reply')
  assert.equal(events.plans[1].running, true, 'final reply read while turn settles')
  assert.equal(events.plans[0].micOpens, 1, 'listening stays closed while files stream and are read')
  assert.equal(events.plans[1].micOpens, 1, 'listening stays closed during final read')
  assert.equal(events.synthRunning.includes(true), true)
  assert.equal(micOpens >= 2, true, 'listening resumes after the turn finishes')
  assert.ok(controller.state.get().popover === null)

  // typing suspends listening cleanly; clearing the draft resumes it
  controller.setComposerHold('s1', true)
  await waitFor(() => controller.state.get().phase === 'waiting', 'hold while typing')
  const opensAfterHold = micOpens
  await delay(80)
  assert.equal(micOpens, opensAfterHold, 'no microphone opened while draft holds listening')
  controller.setComposerHold('s1', false)
  await waitFor(() => controller.state.get().phase === 'listening', 'resume after hold')

  // host text send while voice mode is active: stage/final are read, and no mic opens during the turn
  const plansBeforeText = events.plans.length
  const opensBeforeText = micOpens
  controller.setComposerHold('s1', true)
  await waitFor(() => controller.state.get().phase === 'waiting', 'hold before text send')
  harness.hostTurn('h1', '打字提问', '阶段回复：收到文字。', '最终回复：文字也读。')
  await waitFor(() => harness.getRunning(), 'host turn running')
  controller.setComposerHold('s1', false)
  await waitFor(() => events.plans.length === plansBeforeText + 2 && controller.state.get().phase === 'listening', 'text turn read', 6000)
  assert.deepEqual(events.plans.slice(plansBeforeText).map((entry) => entry.target.messageId), ['h1-m1', 'h1-m2'])
  assert.equal(events.plans[plansBeforeText].running, true)
  assert.equal(events.plans[plansBeforeText + 1].running, true)
  assert.equal(events.plans[plansBeforeText].micOpens, opensBeforeText, 'no microphone during host text turn')
  assert.equal(controller.state.get().active, true)

  // toggle off stops listening and audio; toggle on does not re-read old replies
  controller.toggleVoice('s1')
  assert.equal(controller.state.get().active, false)
  assert.equal(controller.state.get().phase, 'idle')
  const opensAfterOff = micOpens
  await delay(80)
  assert.equal(micOpens, opensAfterOff)
  const plansAfterOff = events.plans.length
  controller.toggleVoice('s1')
  await waitFor(() => controller.state.get().phase === 'listening', 'relisten after toggle')
  await delay(100)
  assert.equal(events.plans.length, plansAfterOff, 'old replies are not read again')

  // speech credential failure -> error popover -> retry -> listening
  speech.failNext('sign-in-required')
  await speakOnce()
  await waitFor(() => controller.state.get().phase === 'error', 'speech error')
  let popover = controller.state.get().popover
  assert.equal(popover.kind, 'error')
  assert.equal(popover.key, 'failure.sign-in-required')
  assert.equal(popover.action, 'listen')
  assert.equal(popover.setupTarget, 'speech')
  assert.equal(controller.state.get().active, true)
  controller.retryPopover()
  await waitFor(() => controller.state.get().phase === 'listening' && controller.state.get().popover === null, 'retry speech')
  await delay(200)

  // empty transcript -> notice, never sends, returns to listening; notice auto-dismisses
  const sentBeforeEmpty = events.sent.length
  speech.emptyNext()
  await speakOnce()
  await waitFor(() => controller.state.get().popover && controller.state.get().popover.key === 'notice.empty' && controller.state.get().phase === 'listening', 'empty notice')
  assert.equal(events.sent.length, sentBeforeEmpty)
  await waitFor(() => controller.state.get().popover === null, 'notice auto-dismiss', 1500)

  // read failure keeps the queue item and the plan; retry resumes from the failed segment and then reads next
  const plansBeforeFail = events.plans.length
  const synthBeforeFail = events.synth.length
  const settledBeforeFail = harness.settledCount()
  read.failNext()
  controller.setComposerHold('s1', true)
  await waitFor(() => controller.state.get().phase === 'waiting', 'hold before read failure')
  harness.hostTurn('r1', '朗读失败测试', '阶段回复一。', '最终回复二。')
  await waitFor(() => harness.getRunning(), 'failure turn running')
  controller.setComposerHold('s1', false)
  await waitFor(() => controller.state.get().phase === 'error' && controller.state.get().popover && controller.state.get().popover.action === 'read', 'read failure popover', 5000)
  popover = controller.state.get().popover
  assert.equal(popover.key, 'readFailure.timeout')
  assert.equal(popover.setupTarget, null)
  assert.equal(events.plans.length, plansBeforeFail + 1, 'only the failed message was planned before pausing')
  await waitFor(() => harness.settledCount() >= settledBeforeFail + 2 && !harness.getRunning(), 'second message settles while reading is paused')
  await delay(60)
  assert.equal(events.plans.length, plansBeforeFail + 1, 'reading pauses at the failed message')
  controller.retryPopover()
  await waitFor(() => events.plans.length === plansBeforeFail + 2 && controller.state.get().phase === 'listening', 'retry reading and continue', 6000)
  assert.equal(events.plans.length, plansBeforeFail + 2, 'failed plan reused on retry, then the next message is planned')
  assert.equal(events.synth.length >= synthBeforeFail + 2, true)
  assert.equal(controller.state.get().popover, null)

  // window blur ends voice mode (no hidden microphone), turn keeps running in chat
  controller.toggleVoice('s1')
  assert.equal(controller.state.get().active, false)
  // activate with denied microphone permission -> error -> retry
  denyNextMic = true
  controller.toggleVoice('s1')
  await waitFor(() => controller.state.get().phase === 'error' && controller.state.get().popover && controller.state.get().popover.key === 'error.micPermission', 'mic permission error')
  popover = controller.state.get().popover
  assert.equal(popover.action, 'listen')
  assert.equal(controller.state.get().active, true)
  controller.retryPopover()
  await waitFor(() => controller.state.get().phase === 'listening', 'retry mic')

  // blur deactivates and releases the mic
  fakeWindow.listeners.get('blur').forEach((fn) => fn())
  assert.equal(controller.state.get().active, false)
  assert.equal(controller.state.get().phase, 'idle')

  // detach composer also deactivates and keeps readiness streams
  controller.toggleVoice('s1')
  await waitFor(() => controller.state.get().phase === 'listening', 'listening before detach')
  controller.detachComposer('s1')
  assert.equal(controller.state.get().active, false)
  assert.equal(controller.state.get().phase, 'idle')
  assert.equal(speech.aborted, false)

  controller.dispose()
  await delay(60)
  assert.equal(speech.aborted, true)
  assert.equal(read.aborted, true)
  console.log('PASS composer voice flow; sent:', JSON.stringify(events.sent), 'plans:', events.plans.length, 'synth:', events.synth.length)
}

main().then(() => process.exit(0), (error) => { console.error('FAIL', error); process.exit(1) })
