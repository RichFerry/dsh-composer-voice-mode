/** Composer-native Voice mode: microphone VAD, speech-to-text, streaming-friendly read-aloud and composer state. */

var VAD_INTERVAL_MS = 50
// 2s of silence ends the utterance: shorter windows cut off speakers who pause mid-sentence.
var VAD_SILENCE_MS = 2000
var VAD_MIN_SPEECH_MS = 140
var VAD_MAX_TURN_SECONDS = 60
var USER_SEND_GRACE_MS = 500
var HOLD_RELEASE_GRACE_MS = 250
var NOTICE_MS = 4500
var PASSING_READ_CODES = { 'rate-limited': true, 'service-unavailable': true, 'timeout': true, 'service-error': true }
var READ_CODES = {
  'sign-in-required': true, 'api-key-invalid': true, 'rate-limited': true, 'quota-exceeded': true,
  'service-unavailable': true, 'timeout': true, 'service-error': true, 'text-rejected': true,
}
var READ_SETUP_CODES = { 'sign-in-required': true, 'api-key-invalid': true, 'quota-exceeded': true }
var ACTIVE_SPEECH = { ready: true, standby: true, waking: true }
var VOICE_BUNDLE = '@deepseek-ai/dsh-experimental-voice-input-bundle'
var READ_BUNDLE = '@deepseek-ai/dsh-read-aloud-bundle'

function createStore(initial) {
  var value = initial
  var listeners = new Set()
  return {
    get: function () { return value },
    set: function (next) {
      if (Object.is(next, value)) return
      value = next
      listeners.forEach(function (listener) {
        try { listener() } catch (error) { console.error('[voice-mode] store listener failed', error) }
      })
    },
    subscribe: function (listener) {
      listeners.add(listener)
      return function () { listeners.delete(listener) }
    },
  }
}

function createEmptyState() {
  return {
    active: false,
    sessionId: null,
    phase: 'idle',
    popover: null,
    speech: { present: false, connected: false, kind: 'connecting' },
    read: { present: false, connected: false, kind: 'connecting' },
    canConfigure: false,
    canSignIn: false,
  }
}

function audioErrorMessage(error) {
  var name = error && error.name ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'permission'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing'
  if (name === 'NotReadableError' || name === 'AbortError') return 'interrupted'
  return 'unavailable'
}

function createPcmPlayer(context) {
  var playing = new Set()
  var end = 0
  return {
    enqueue: function (pcm, sampleRate) {
      if (!pcm || pcm.byteLength < 2) return
      var view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength)
      var buffer = context.createBuffer(1, pcm.byteLength >> 1, sampleRate)
      var channel = buffer.getChannelData(0)
      for (var i = 0; i < channel.length; i++) channel[i] = view.getInt16(i * 2, true) / 32768
      var source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      var start = Math.max(end, context.currentTime + 0.03)
      source.start(start)
      end = start + buffer.duration
      playing.add(source)
      source.addEventListener('ended', function () { playing.delete(source) }, { once: true })
    },
    bufferedSeconds: function () { return Math.max(0, end - context.currentTime) },
    close: function () {
      playing.forEach(function (source) { try { source.stop() } catch (error) { /* already stopped */ } })
      playing.clear()
    },
  }
}

/** One microphone acquisition for one spoken utterance. */
function createMicCapture() {
  var stream = null
  var recorder = null
  var context = null
  var analyser = null
  var samples = new Float32Array(256)
  var chunks = []
  var abort = new AbortController()
  var disposal = null
  var ended = null

  function dispose() {
    if (disposal) return disposal
    disposal = (async function () {
      abort.abort()
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop() } catch (error) { /* already stopped */ }
      }
      if (stream) {
        stream.getTracks().forEach(function (track) { try { track.stop() } catch (error) { /* already stopped */ } })
      }
      var ctx = context
      context = null
      analyser = null
      stream = null
      chunks = []
      if (ctx && ctx.state !== 'closed') {
        try { await ctx.close() } catch (error) { /* already closed */ }
      }
    })()
    return disposal
  }

  async function open(onEnded) {
    ended = onEnded || null
    var devices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined
    if (!devices || typeof devices.getUserMedia !== 'function') {
      var unavailable = new Error('Microphone unavailable')
      unavailable.vmErrorKind = 'unavailable'
      throw unavailable
    }
    var grabbed
    try {
      grabbed = await devices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false,
      })
    } catch (error) {
      var kind = audioErrorMessage(error)
      var failure = new Error('Microphone access failed')
      failure.vmErrorKind = kind
      throw failure
    }
    if (abort.signal.aborted) {
      grabbed.getTracks().forEach(function (track) { track.stop() })
      var cancelled = new Error('Microphone cancelled')
      cancelled.vmCancelled = true
      throw cancelled
    }
    stream = grabbed
    try {
      context = new AudioContext()
      if (context.state === 'suspended') { try { await context.resume() } catch (error) { /* analyser still works later */ } }
      analyser = context.createAnalyser()
      analyser.fftSize = samples.length
      context.createMediaStreamSource(stream).connect(analyser)
      stream.getAudioTracks().forEach(function (track) {
        track.addEventListener('ended', function () {
          if (!abort.signal.aborted && typeof ended === 'function') ended()
        }, { signal: abort.signal })
      })
    } catch (error) {
      await dispose()
      var deviceFailure = new Error('Audio setup failed')
      deviceFailure.vmErrorKind = 'unavailable'
      throw deviceFailure
    }
  }

  async function start(onError) {
    if (abort.signal.aborted) throw Object.assign(new Error('cancelled'), { vmCancelled: true })
    if (typeof MediaRecorder === 'undefined') throw Object.assign(new Error('MediaRecorder unavailable'), { vmErrorKind: 'unavailable' })
    if (!stream) throw Object.assign(new Error('Microphone not open'), { vmErrorKind: 'unavailable' })
    try {
      recorder = new MediaRecorder(stream)
      recorder.ondataavailable = function (event) {
        if (!abort.signal.aborted && event.data && event.data.size > 0) chunks.push(event.data)
      }
      recorder.onerror = function () {
        if (abort.signal.aborted) return
        if (typeof onError === 'function') onError()
      }
      recorder.start()
    } catch (error) {
      await dispose()
      throw Object.assign(new Error('Recording failed'), { vmErrorKind: 'unavailable' })
    }
  }

  function level() {
    if (!analyser) return 0
    analyser.getFloatTimeDomainData(samples)
    var sum = 0
    for (var i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
    return Math.sqrt(sum / samples.length)
  }

  async function stopAndEncode(maxSeconds, threshold) {
    var activeRecorder = recorder
    if (!activeRecorder || !context) {
      await dispose()
      throw Object.assign(new Error('No recording'), { vmErrorKind: 'recording' })
    }
    try {
      if (activeRecorder.state !== 'inactive') {
        await new Promise(function (resolve) {
          var timer = setTimeout(resolve, 1500)
          activeRecorder.onstop = function () { clearTimeout(timer); resolve() }
          activeRecorder.onerror = function () { clearTimeout(timer); resolve() }
          try { activeRecorder.stop() } catch (error) { clearTimeout(timer); resolve() }
        })
      }
      if (abort.signal.aborted) throw Object.assign(new Error('cancelled'), { vmCancelled: true })
      var blob = new Blob(chunks, { type: activeRecorder.mimeType || 'audio/webm' })
      chunks = []
      if (blob.size === 0) throw Object.assign(new Error('Empty recording'), { vmErrorKind: 'empty' })
      return await recordingToWave(blob, context, maxSeconds, threshold)
    } finally {
      await dispose()
    }
  }

  return { open: open, start: start, level: level, stopAndEncode: stopAndEncode, dispose: dispose }
}

function classifySpeechFailure(error) {
  var code
  if (error && error.code === 'speech/transcription-failed' && error.details) code = error.details.code
  if (!code && error && error.details) code = error.details.code
  var known = code && ['sign-in-required', 'api-key-invalid', 'rate-limited', 'quota-exceeded', 'service-unavailable', 'invalid-audio', 'timeout', 'service-error'].indexOf(code) >= 0
  var message = error && error.message ? error.message : ''
  return { code: known ? code : null, key: known ? 'failure.' + code : 'error.transcribeFailed', params: { message: message } }
}

function classifyReadFailure(error) {
  var code
  if (error && error.code === 'readAloud/synthesis-failed' && error.details) code = error.details.code
  if (!code && error && error.details) code = error.details.code
  if (code && READ_CODES[code]) {
    return {
      key: 'readFailure.' + code,
      passing: PASSING_READ_CODES[code] === true,
      setupTarget: READ_SETUP_CODES[code] === true ? 'read' : null,
    }
  }
  return { key: 'readFailure.generic', passing: true, setupTarget: null }
}

function createVoiceModeController(ctx) {
  var stateStore = createStore(createEmptyState())
  var disposed = false
  var speechRemote = null
  var readRemote = null
  var pluginNavigation = false
  var accountSignIn = false
  var speechFollowAbort = null
  var readFollowAbort = null
  var readiness = {
    speechPresent: false, readPresent: false,
    speech: { connected: false, catalog: null, terminal: false },
    read: { connected: false, status: null, terminal: false },
  }

  var active = false
  var binding = null
  var chatTarget = null
  var unsubSession = null
  var unsubChat = null
  var seenAssistantKeys = new Set()
  var seenUserKeys = new Set()
  var baselineReady = false
  var readQueue = []
  var readRun = null
  var readKept = null
  var lastFailedText = null
  var sendPending = false
  var composerHold = false
  var holdReleaseGraceUntil = 0
  var userSendGraceUntil = 0
  var evalTimer = null
  var popoverTimer = null
  var playbackContext = null
  var generation = 0
  var mic = null
  var activeRecording = null
  var transcribeAbort = null
  var vadTimer = null
  var windowListenersAttached = false

  function currentState() { return stateStore.get() }
  function setState(patch) { var next = Object.assign({}, stateStore.get(), patch); stateStore.set(next); return next }
  function bridge(patch) {
    var s = stateStore.get()
    return Object.assign({}, patch, { speech: s.speech, read: s.read, canConfigure: s.canConfigure, canSignIn: s.canSignIn })
  }

  // ---- readiness ----

  function speechKind() {
    if (!readiness.speechPresent || !speechRemote) return 'missing'
    if (readiness.speech.terminal) return 'unavailable'
    if (!readiness.speech.connected || !readiness.speech.catalog) return 'connecting'
    var catalog = readiness.speech.catalog
    var provider = catalog.providers.find(function (item) { return item.id === catalog.selection.providerId })
    if (!provider) return 'unavailable'
    if (provider.preparation && ACTIVE_SPEECH[provider.preparation.phase]) return 'ready'
    if (provider.location === 'cloud' && provider.preparation && provider.preparation.phase === 'unavailable') return 'sign-in'
    var phase = provider.preparation ? provider.preparation.phase : 'ready'
    if (phase === 'unprepared') return 'install'
    if (phase === 'downloading' || phase === 'checking' || phase === 'loading' || phase === 'waking' || phase === 'cancelling') return 'preparing'
    if (phase === 'failed') return 'failed'
    return 'unavailable'
  }

  function readKind() {
    if (!readiness.readPresent || !readRemote) return 'missing'
    if (readiness.read.terminal) return 'unavailable'
    if (!readiness.read.connected || !readiness.read.status) return 'connecting'
    var state = readiness.read.status.state
    if (state === 'ready') return 'ready'
    if (state === 'sign-in-required') return 'sign-in'
    return 'unavailable'
  }

  function bothReady() { return speechKind() === 'ready' && readKind() === 'ready' }

  function syncReadiness() {
    var s = stateStore.get()
    var next = Object.assign({}, s, {
      speech: { present: readiness.speechPresent, connected: readiness.speech.connected, kind: speechKind() },
      read: { present: readiness.readPresent, connected: readiness.read.connected, kind: readKind() },
      canConfigure: pluginNavigation,
      canSignIn: accountSignIn,
    })
    stateStore.set(next)
    handleReadiness(next)
  }

  function handleReadiness(next) {
    if (!next.active) {
      if (next.popover && next.popover.kind === 'setup' && bothReady()) {
        clearPopoverTimer()
        setState({ popover: null, sessionId: null })
      }
      return
    }
    if (!bothReady()) {
      var sid = next.sessionId
      deactivate()
      if (sid) showSetup(sid)
      return
    }
    evaluateListening()
  }

  // ---- popovers ----

  function clearPopoverTimer() {
    if (popoverTimer) { clearTimeout(popoverTimer); popoverTimer = null }
  }

  function clearPopoverOnly() {
    clearPopoverTimer()
    if (stateStore.get().popover !== null) setState({ popover: null })
  }

  function dismissNoticeOnly() {
    var p = stateStore.get().popover
    if (p && p.kind === 'notice') clearPopoverOnly()
  }

  function showSetup(sessionId) {
    clearPopoverTimer()
    setState(bridge({ active: false, sessionId: sessionId || null, phase: 'idle', popover: { kind: 'setup' } }))
  }

  function showNotice(key, params, duration) {
    if (!stateStore.get().active) return
    var current = stateStore.get().popover
    if (current && (current.kind === 'error' || current.kind === 'setup')) return
    clearPopoverTimer()
    var notice = { kind: 'notice', key: key, params: params || null }
    setState({ popover: notice })
    popoverTimer = setTimeout(function () {
      if (stateStore.get().popover === notice) setState({ popover: null })
    }, duration || NOTICE_MS)
  }

  function showError(key, params, action, setupTarget) {
    clearPopoverTimer()
    var patch = {
      popover: { kind: 'error', key: key, params: params || null, action: action || 'listen', setupTarget: setupTarget || null },
    }
    if (stateStore.get().active) patch.phase = 'error'
    setState(patch)
  }

  function dismissPopover() {
    var p = stateStore.get().popover
    if (!p) return
    clearPopoverTimer()
    if (p.kind === 'setup') {
      setState({ popover: null, sessionId: null })
      return
    }
    if (p.kind === 'error') {
      var action = p.action
      setState({ popover: null })
      if (!stateStore.get().active) return
      if (action === 'read' && readQueue.length > 0) { readQueue.shift(); readKept = null }
      if (action === 'send') lastFailedText = null
      setState({ phase: 'waiting' })
      if (action === 'read' && readQueue.length > 0) pumpReading()
      else evaluateListening()
      return
    }
    setState({ popover: null })
  }

  function retryPopover() {
    var p = stateStore.get().popover
    if (!p || p.kind !== 'error') return
    var action = p.action
    clearPopoverTimer()
    setState({ popover: null })
    if (action === 'send' && lastFailedText) {
      var text = lastFailedText
      setState({ phase: 'waiting' })
      submitVoiceText(text)
      return
    }
    if (action === 'read') {
      if (!stateStore.get().active) return
      setState({ phase: 'waiting' })
      pumpReading()
      return
    }
    if (!stateStore.get().active) {
      var sid = stateStore.get().sessionId
      if (sid && bothReady()) activate(sid)
      return
    }
    setState({ phase: 'waiting' })
    evaluateListening()
  }

  function prepareNavigation() {
    if (stateStore.get().active) {
      deactivate()
    } else {
      clearPopoverTimer()
      setState(bridge({ active: false, sessionId: null, phase: 'idle', popover: null }))
    }
  }

  function openSpeechSettings() {
    prepareNavigation()
    var nav = ctx.get('pluginNavigation')
    if (nav && typeof nav.openBundle === 'function') nav.openBundle(VOICE_BUNDLE)
  }

  function openReadSettings() {
    prepareNavigation()
    var nav = ctx.get('pluginNavigation')
    if (nav && typeof nav.openBundle === 'function') nav.openBundle(READ_BUNDLE)
  }

  function openPopoverSetup(target) {
    var p = stateStore.get().popover
    var resolved = target || (p && p.setupTarget) || null
    if (!resolved) {
      var s = stateStore.get()
      if (s.read.kind !== 'ready' && s.read.kind !== 'connecting') resolved = 'read'
      else resolved = 'speech'
    }
    if (resolved === 'read') openReadSettings()
    else openSpeechSettings()
  }

  function signIn() {
    prepareNavigation()
    var account = ctx.get('accountSignIn')
    if (account && typeof account.open === 'function') account.open()
  }

  // ---- timers, speech activity ----

  function clearEvalTimer() {
    if (evalTimer) { clearTimeout(evalTimer); evalTimer = null }
  }

  function scheduleEvaluate(ms) {
    clearEvalTimer()
    evalTimer = setTimeout(function () {
      evalTimer = null
      evaluateListening()
    }, Math.max(10, ms))
  }

  function stopVad() {
    if (vadTimer) { clearInterval(vadTimer); vadTimer = null }
  }

  function abortListenActivity() {
    generation += 1
    stopVad()
    activeRecording = null
    if (mic) { var capture = mic; mic = null; void capture.dispose() }
    if (transcribeAbort) { var abort = transcribeAbort; transcribeAbort = null; abort.abort() }
  }

  function getSessionRunning() {
    if (!binding) return false
    try { return binding.session.getSnapshot().running === true } catch (error) { return false }
  }

  function getConversation() {
    var sid = currentState().sessionId
    if (!sid) return null
    try {
      var scope = ctx.sessions.scope(sid)
      return scope ? scope.get('conversation') || null : null
    } catch (error) { return null }
  }

  // ---- chat observation and reading queue ----

  function chatSnapshot() {
    if (!chatTarget) return null
    try { return chatTarget.getSnapshot() || null } catch (error) { return null }
  }

  function orderedNodes(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.order) || !snapshot.nodes) return []
    var nodes = []
    for (var i = 0; i < snapshot.order.length; i++) {
      var node = snapshot.nodes.get(snapshot.order[i])
      if (node) nodes.push(node)
    }
    return nodes
  }

  function chatNodes() { return orderedNodes(chatSnapshot()) }

  function assistantTextOf(node) {
    var blocks = node && node.data && Array.isArray(node.data.blocks) ? node.data.blocks : []
    var parts = []
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].kind === 'text' && typeof blocks[i].text === 'string' && blocks[i].text.trim() !== '') {
        parts.push(blocks[i].text.trim())
      }
    }
    return parts.join('\n\n')
  }

  function collectBaseline() {
    var snapshot = chatSnapshot()
    if (!snapshot) return null
    var nodes = orderedNodes(snapshot)
    var assistant = new Set()
    var users = new Set()
    var latestAssistant = null
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].kind === 'assistant-step') latestAssistant = nodes[i]
    }
    for (var j = 0; j < nodes.length; j++) {
      var node = nodes[j]
      if (node.kind === 'user') {
        users.add(node.key)
      } else if (node.kind === 'assistant-step') {
        if (latestAssistant && node.key === latestAssistant.key && latestAssistant.data && latestAssistant.data.status === 'running') continue
        if (node.data && (node.data.status === 'settled' || node.data.status === 'interrupted')) assistant.add(node.key)
      }
    }
    return { assistant: assistant, users: users }
  }

  function stopReading() {
    var run = readRun
    if (!run) return
    readRun = null
    run.abort.abort()
    if (run.player) { try { run.player.close() } catch (error) { /* already closed */ } }
  }

  function waitForBuffer(run, ms) {
    return (async function () {
      while (run.player && run.player.bufferedSeconds() * 1000 > ms) {
        if (run.abort.signal.aborted) return
        await sleep(50, run.abort.signal)
      }
    })()
  }

  async function runRead(item, run) {
    var kept = readKept && readKept.messageId === item.messageId ? readKept : null
    var plan = kept ? kept.plan : null
    var next = kept ? kept.next : 0
    var sessionId = stateStore.get().sessionId
    try {
      if (!playbackContext) {
        if (typeof AudioContext === 'undefined') throw Object.assign(new Error('Audio output unavailable'), { vmReadFailure: true })
        playbackContext = new AudioContext()
      }
      try { await playbackContext.resume() } catch (error) { /* checked below */ }
      if (playbackContext.state !== 'running') throw Object.assign(new Error('Audio output is blocked'), { vmReadFailure: true })
      if (!readRemote) throw Object.assign(new Error('Read aloud unavailable'), { vmReadFailure: true })
      if (!plan) {
        var result = await readRemote.plan({ sessionId: sessionId, messageId: item.messageId }, run.abort.signal)
        if (run !== readRun || !active) return
        if (!result || !result.ok) throw result && result.error ? result.error : new Error('Reading plan failed')
        plan = result.value
      }
      if (!plan || !plan.segments || plan.segments.length === 0) {
        if (run !== readRun || !active) return
        readRun = null
        readQueue.shift()
        readKept = null
        showNotice('notice.noText', null, 4000)
        setState({ phase: 'waiting' })
        pumpReading()
        return
      }
      var player = createPcmPlayer(playbackContext)
      run.player = player
      for (var i = next; i < plan.segments.length; i++) {
        await waitForBuffer(run, plan.dispatchBelowMs)
        if (run !== readRun || !active) return
        var segment = plan.segments[i]
        var frames = readRemote.synthesize({
          sessionId: sessionId, messageId: item.messageId, seq: plan.seq, voice: plan.voice, start: segment.start, end: segment.end,
        }, run.abort.signal)
        for await (var frame of frames) {
          if (run !== readRun || !active) return
          player.enqueue(base64Bytes(frame.pcm), plan.sampleRate)
        }
        next = i + 1
      }
      if (run !== readRun || !active) return
      await waitForBuffer(run, 0)
      if (run !== readRun || !active) return
      player.close()
      readRun = null
      readQueue.shift()
      readKept = null
      setState({ phase: 'waiting' })
      pumpReading()
    } catch (error) {
      if (run !== readRun || !active) return
      if (run.player) { try { run.player.close() } catch (closeError) { /* already closed */ } }
      readRun = null
      var info = classifyReadFailure(error)
      if (info.passing && plan) readKept = { messageId: item.messageId, plan: plan, next: next }
      else readKept = null
      showError(info.key, null, 'read', info.setupTarget)
    }
  }

  function pumpReading() {
    if (!active) return
    var s = stateStore.get()
    if (readRun || readQueue.length === 0) {
      if (!readRun && readQueue.length === 0 && s.phase === 'reading') setState({ phase: 'waiting' })
      evaluateListening()
      return
    }
    if (s.phase === 'error' || (s.popover && s.popover.kind === 'error')) return
    var item = readQueue[0]
    var run = { abort: new AbortController(), player: null, item: item }
    readRun = run
    setState({ phase: 'reading' })
    void runRead(item, run)
  }

  function handleNewUserActivity() {
    stopReading()
    readQueue.length = 0
    readKept = null
    if (stateStore.get().popover) clearPopoverOnly()
    if (stateStore.get().phase === 'error' || stateStore.get().phase === 'reading') setState({ phase: 'waiting' })
    var phase = stateStore.get().phase
    if (phase === 'requesting' || phase === 'listening' || phase === 'transcribing') {
      abortListenActivity()
      setState({ phase: 'waiting' })
    }
    sendPending = false
    userSendGraceUntil = Date.now() + USER_SEND_GRACE_MS
    scheduleEvaluate(USER_SEND_GRACE_MS + 20)
    evaluateListening()
  }

  function scanChat() {
    if (!active) return
    var snapshot = chatSnapshot()
    if (!snapshot) return
    if (!baselineReady) {
      var initial = collectBaseline()
      if (!initial) return
      seenAssistantKeys = initial.assistant
      seenUserKeys = initial.users
      baselineReady = true
      return
    }
    var nodes = orderedNodes(snapshot)
    var newUser = false
    var cutoff = -Infinity
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i]
      if (node.kind === 'user' && node.key && !seenUserKeys.has(node.key)) {
        seenUserKeys.add(node.key)
        newUser = true
        cutoff = Math.max(cutoff, node.anchorSeq || 0)
      }
    }
    if (newUser) handleNewUserActivity()
    var added = false
    for (var j = 0; j < nodes.length; j++) {
      var item = nodes[j]
      if (item.kind !== 'assistant-step' || !item.key) continue
      if (seenAssistantKeys.has(item.key)) continue
      var status = item.data && item.data.status
      if (status !== 'settled' && status !== 'interrupted') continue
      seenAssistantKeys.add(item.key)
      if (status === 'interrupted') continue
      if (newUser && (item.anchorSeq || 0) <= cutoff) continue
      var text = assistantTextOf(item)
      var messageId = item.data && item.data.finalNode ? item.data.finalNode.messageId : undefined
      if (!text || !messageId) continue
      readQueue.push({ key: item.key, messageId: messageId })
      added = true
    }
    if (added) {
      var phase = stateStore.get().phase
      if (phase === 'requesting' || phase === 'listening' || phase === 'transcribing') {
        abortListenActivity()
        setState({ phase: 'waiting' })
      }
      pumpReading()
    }
  }

  function onChatChange() { scanChat() }

  function onSessionChange() {
    if (!active) return
    var s = stateStore.get()
    if (getSessionRunning()) {
      if (s.phase === 'requesting' || s.phase === 'listening' || s.phase === 'transcribing') {
        abortListenActivity()
        setState({ phase: 'waiting' })
      }
      return
    }
    evaluateListening()
  }

  // ---- listening ----

  function listeningBlocked() {
    if (!currentState().active) return true
    if (composerHold || sendPending) return true
    if (getSessionRunning()) return true
    if (readRun || readQueue.length > 0) return true
    if (Date.now() < userSendGraceUntil || Date.now() < holdReleaseGraceUntil) return true
    if (typeof document !== 'undefined' && document.hidden) return true
    if (!bothReady()) return true
    return false
  }

  function evaluateListening() {
    var s = stateStore.get()
    if (!s.active) return
    if (!bothReady()) return
    if (s.phase === 'error' || s.phase === 'reading' || s.phase === 'transcribing') return
    if (s.phase === 'requesting' || s.phase === 'listening') {
      if (listeningBlocked()) {
        abortListenActivity()
        setState({ phase: 'waiting' })
      }
      return
    }
    var wait = Math.max(userSendGraceUntil, holdReleaseGraceUntil) - Date.now()
    if (wait > 0) { scheduleEvaluate(wait + 15); return }
    if (listeningBlocked()) return
    requestListen()
  }

  function requestListen() {
    var s = stateStore.get()
    if (!s.active || listeningBlocked()) return
    generation += 1
    var gen = generation
    stopVad()
    activeRecording = null
    if (mic) { var capture = mic; mic = null; void capture.dispose() }
    if (transcribeAbort) { var abort = transcribeAbort; transcribeAbort = null; abort.abort() }
    setState({ phase: 'requesting' })
    void beginListening(gen)
  }

  function failListening(key, action, setupTarget) {
    if (!currentState().active) return
    abortListenActivity()
    showError(key, null, action || 'listen', setupTarget || null)
  }

  function onMicEnded(capture, gen) {
    if (gen !== generation || !currentState().active || mic !== capture) return
    failListening('error.micInterrupted', 'listen', null)
  }

  function onRecorderError(capture, gen) {
    if (gen !== generation || !currentState().active || mic !== capture) return
    failListening('error.recordingFailed', 'listen', null)
  }

  function beginListening(gen) {
    if (gen !== generation || !currentState().active) return
    if (!bothReady()) return
    if (listeningBlocked()) { setState({ phase: 'waiting' }); return }
    var capture = createMicCapture()
    mic = capture
    void (async function () {
      try {
        await capture.open(function () { onMicEnded(capture, gen) })
        if (gen !== generation || mic !== capture || !currentState().active) {
          if (mic === capture) mic = null
          await capture.dispose()
          return
        }
        if (listeningBlocked()) {
          if (mic === capture) mic = null
          await capture.dispose()
          setState({ phase: 'waiting' })
          return
        }
        var catalog = readiness.speech.catalog
        var maxSeconds = Math.min(catalog && catalog.maxDurationSeconds ? catalog.maxDurationSeconds : 120, VAD_MAX_TURN_SECONDS)
        var maxBytes = catalog && catalog.maxAudioBytes ? catalog.maxAudioBytes : 4 * 1024 * 1024
        var selection = catalog && catalog.selection ? catalog.selection : { providerId: undefined, language: undefined }
        await capture.start(function () { onRecorderError(capture, gen) })
        if (gen !== generation || mic !== capture || !currentState().active) {
          if (mic === capture) mic = null
          await capture.dispose()
          return
        }
        if (listeningBlocked()) {
          if (mic === capture) mic = null
          await capture.dispose()
          setState({ phase: 'waiting' })
          return
        }
        activeRecording = {
          capture: capture,
          providerId: selection.providerId,
          language: selection.language,
          startedAt: Date.now(),
          maxSeconds: maxSeconds,
          maxBytes: maxBytes,
          speechStartedAt: 0,
          silenceStartedAt: 0,
          speechDetected: false,
          floor: 0.004,
          threshold: 0.02,
        }
        setState({ phase: 'listening' })
        startVad(gen)
      } catch (error) {
        if (mic === capture) mic = null
        try { await capture.dispose() } catch (disposeError) { /* already released */ }
        if (gen !== generation || !currentState().active) return
        if (error && error.vmCancelled) return
        if (!bothReady()) return
        var kind = error && error.vmErrorKind ? error.vmErrorKind : 'unavailable'
        var key = kind === 'permission' ? 'error.micPermission'
          : kind === 'missing' ? 'error.micMissing'
            : kind === 'interrupted' ? 'error.micInterrupted'
              : kind === 'recording' || kind === 'empty' ? 'error.recordingFailed'
                : 'error.micUnavailable'
        failListening(key, 'listen', null)
      }
    })()
  }

  function startVad(gen) {
    stopVad()
    vadTimer = setInterval(function () { vadTick(gen) }, VAD_INTERVAL_MS)
  }

  function vadTick(gen) {
    if (gen !== generation || !currentState().active) return
    var rec = activeRecording
    if (!rec || currentState().phase !== 'listening') return
    var level = rec.capture.level()
    var now = Date.now()
    if (!rec.speechDetected) {
      if (level < 0.02) rec.floor = rec.floor * 0.96 + level * 0.04
      rec.threshold = Math.max(0.018, Math.min(0.07, rec.floor * 2.8 + 0.006))
      if (level > rec.threshold) {
        if (!rec.speechStartedAt) rec.speechStartedAt = now
        if (now - rec.speechStartedAt >= VAD_MIN_SPEECH_MS) {
          rec.speechDetected = true
          rec.silenceStartedAt = 0
          dismissNoticeOnly()
        }
      } else {
        rec.speechStartedAt = 0
      }
    } else {
      var release = Math.max(0.012, rec.threshold * 0.7)
      if (level > release) rec.silenceStartedAt = 0
      else if (!rec.silenceStartedAt) rec.silenceStartedAt = now
      if (rec.silenceStartedAt && now - rec.silenceStartedAt >= VAD_SILENCE_MS) {
        void finishUtterance(gen)
        return
      }
      if (now - rec.startedAt >= rec.maxSeconds * 1000) void finishUtterance(gen)
    }
  }

  async function finishUtterance(gen) {
    if (gen !== generation || !currentState().active) return
    var rec = activeRecording
    if (!rec) return
    activeRecording = null
    stopVad()
    if (!rec.speechDetected) {
      if (mic === rec.capture) mic = null
      await rec.capture.dispose()
      if (gen !== generation || !currentState().active) return
      setState({ phase: 'waiting' })
      evaluateListening()
      return
    }
    setState({ phase: 'transcribing' })
    var encoded
    try {
      encoded = await rec.capture.stopAndEncode(rec.maxSeconds, 0.006)
    } catch (error) {
      if (mic === rec.capture) mic = null
      if (gen !== generation || !currentState().active) return
      if (error && error.vmCancelled) return
      failListening('error.recordingFailed', 'listen', null)
      return
    }
    if (mic === rec.capture) mic = null
    if (gen !== generation || !currentState().active) return
    if (encoded.wave.byteLength > rec.maxBytes) {
      showNotice('error.audioTooLarge', null, 4500)
      setState({ phase: 'waiting' })
      evaluateListening()
      return
    }
    if (!encoded.hadSpeech && !rec.speechDetected) {
      showNotice('notice.empty', null, 3500)
      setState({ phase: 'waiting' })
      evaluateListening()
      return
    }
    if (!speechRemote) { setState({ phase: 'waiting' }); return }
    var abort = new AbortController()
    transcribeAbort = abort
    try {
      var result = await speechRemote.transcribe({
        audioBase64: audioBase64(encoded.wave),
        providerId: rec.providerId,
        language: rec.language,
      }, abort.signal)
      if (transcribeAbort === abort) transcribeAbort = null
      if (gen !== generation || !currentState().active) return
      if (!result || !result.ok) { handleTranscribeFailure(result && result.error); return }
      var text = result.value && typeof result.value.text === 'string' ? result.value.text.trim() : ''
      if (!text) {
        showNotice('notice.empty', null, 3500)
        setState({ phase: 'waiting' })
        evaluateListening()
        return
      }
      submitVoiceText(text)
    } catch (error) {
      if (transcribeAbort === abort) transcribeAbort = null
      if (gen !== generation || !currentState().active) return
      if (error && (error.name === 'AbortError' || error.code === 'ABORT_ERR')) return
      handleTranscribeFailure(error)
    }
  }

  function handleTranscribeFailure(error) {
    var classified = classifySpeechFailure(error)
    var needsAction = classified.code === 'sign-in-required' || classified.code === 'api-key-invalid' || classified.code === 'quota-exceeded'
    if (needsAction) {
      showError(classified.key, classified.params, 'listen', 'speech')
      return
    }
    showNotice(classified.key, classified.params, 5000)
    setState({ phase: 'waiting' })
    evaluateListening()
  }

  function submitVoiceText(text) {
    if (!text || !currentState().active) return
    lastFailedText = text
    sendPending = true
    userSendGraceUntil = Date.now() + USER_SEND_GRACE_MS
    scheduleEvaluate(USER_SEND_GRACE_MS + 20)
    dismissNoticeOnly()
    setState({ phase: 'waiting' })
    var conversation = getConversation()
    if (!conversation) {
      sendPending = false
      showError('error.sessionGone', null, 'send', null)
      return
    }
    Promise.resolve().then(function () { return conversation.send(text) }).then(function () {
      if (!active) return
      sendPending = false
      userSendGraceUntil = Date.now() + USER_SEND_GRACE_MS
      scheduleEvaluate(USER_SEND_GRACE_MS + 20)
      evaluateListening()
    }, function (error) {
      if (!active) return
      sendPending = false
      var message = error && error.message ? error.message : String(error || '')
      showError('error.sendFailed', { message: message }, 'send', null)
    })
  }

  // ---- lifecycle ----

  function activate(sessionId) {
    if (disposed || !sessionId) return
    if (!bothReady()) { showSetup(sessionId); return }
    var b
    try { b = ctx.sessions.binding(sessionId) } catch (error) { b = undefined }
    if (!b) {
      clearPopoverTimer()
      setState(bridge({
        active: false, sessionId: sessionId, phase: 'idle',
        popover: { kind: 'error', key: 'error.sessionGone', params: null, action: 'listen', setupTarget: null },
      }))
      return
    }
    clearEvalTimer()
    clearPopoverTimer()
    stopReading()
    readQueue.length = 0
    readKept = null
    sendPending = false
    composerHold = false
    lastFailedText = null
    userSendGraceUntil = 0
    holdReleaseGraceUntil = 0
    binding = b
    chatTarget = null
    try { chatTarget = ctx.uiConversation.binding(b).target('chat') } catch (error) { chatTarget = null }
    unsubSession = b.session.subscribe(onSessionChange)
    unsubChat = chatTarget ? chatTarget.subscribe(onChatChange) : null
    active = true
    if (typeof AudioContext !== 'undefined') {
      try {
        playbackContext = new AudioContext()
        var resumed = playbackContext.resume()
        if (resumed && resumed.catch) resumed.catch(function () {})
      } catch (error) { playbackContext = null }
    } else {
      playbackContext = null
    }
    var baseline = collectBaseline()
    seenAssistantKeys = baseline ? baseline.assistant : new Set()
    seenUserKeys = baseline ? baseline.users : new Set()
    baselineReady = baseline !== null
    setState(bridge({ active: true, sessionId: sessionId, phase: 'waiting', popover: null }))
    if (typeof document !== 'undefined' && !windowListenersAttached) {
      document.addEventListener('visibilitychange', onVisibility)
      if (typeof window !== 'undefined') window.addEventListener('blur', onWindowBlur)
      windowListenersAttached = true
    }
    scanChat()
    evaluateListening()
  }

  function deactivate() {
    if (!active) return
    active = false
    clearEvalTimer()
    clearPopoverTimer()
    abortListenActivity()
    stopReading()
    readQueue.length = 0
    readKept = null
    if (unsubSession) { try { unsubSession() } catch (error) { /* already gone */ } unsubSession = null }
    if (unsubChat) { try { unsubChat() } catch (error) { /* already gone */ } unsubChat = null }
    if (typeof document !== 'undefined' && windowListenersAttached) {
      document.removeEventListener('visibilitychange', onVisibility)
      if (typeof window !== 'undefined') window.removeEventListener('blur', onWindowBlur)
      windowListenersAttached = false
    }
    if (playbackContext) {
      var context = playbackContext
      playbackContext = null
      try { void context.close().catch(function () {}) } catch (error) { /* already closed */ }
    }
    binding = null
    chatTarget = null
    seenAssistantKeys = new Set()
    seenUserKeys = new Set()
    baselineReady = false
    sendPending = false
    composerHold = false
    lastFailedText = null
    userSendGraceUntil = 0
    holdReleaseGraceUntil = 0
    setState(bridge({ active: false, sessionId: null, phase: 'idle', popover: null }))
  }

  function stopForWindowChange() {
    var s = stateStore.get()
    if (!s.active) return
    if (s.phase === 'requesting') return
    deactivate()
  }

  function onVisibility() {
    if (typeof document !== 'undefined' && document.hidden) stopForWindowChange()
  }

  function onWindowBlur() { stopForWindowChange() }

  function toggleVoice(sessionId) {
    if (disposed || !sessionId) return
    var s = stateStore.get()
    if (s.active && s.sessionId === sessionId) { deactivate(); return }
    if (!bothReady()) {
      if (s.active) deactivate()
      showSetup(sessionId)
      return
    }
    if (s.active) deactivate()
    activate(sessionId)
  }

  function setComposerHold(sessionId, hold) {
    if (!sessionId) return
    var s = stateStore.get()
    if (!s.active || s.sessionId !== sessionId) return
    hold = hold === true
    if (composerHold === hold) return
    composerHold = hold
    if (hold) {
      if (s.phase === 'requesting' || s.phase === 'listening' || s.phase === 'transcribing') {
        abortListenActivity()
        setState({ phase: 'waiting' })
      }
      return
    }
    holdReleaseGraceUntil = Date.now() + HOLD_RELEASE_GRACE_MS
    scheduleEvaluate(HOLD_RELEASE_GRACE_MS + 20)
    evaluateListening()
  }

  function detachComposer(sessionId) {
    if (!sessionId) return
    var s = stateStore.get()
    if (s.active && s.sessionId === sessionId) { deactivate(); return }
    if (s.sessionId === sessionId) {
      clearPopoverTimer()
      setState(bridge({ active: false, sessionId: null, phase: 'idle', popover: null }))
    }
    if (s.active && s.sessionId !== sessionId) return
    composerHold = false
  }

  function composerLabels() {
    try {
      var t = ctx.locale.bind('conversation')
      return [t('input.send'), t('input.send.steer'), t('input.send.queue'), t('input.sending')]
    } catch (error) { return [] }
  }

  function composerStopLabel() {
    try { return ctx.locale.bind('conversation')('input.stop') } catch (error) { return '' }
  }

  // ---- readiness streams ----

  function attachSpeech(remote) {
    if (!remote || disposed) return
    speechRemote = remote
    readiness.speechPresent = true
    readiness.speech = { connected: false, catalog: null, terminal: false }
    var abort = new AbortController()
    speechFollowAbort = abort
    syncReadiness()
    void (async function () {
      while (!abort.signal.aborted && !disposed) {
        try {
          for await (var catalog of remote.follow(abort.signal)) {
            if (abort.signal.aborted) break
            readiness.speech = { connected: true, catalog: catalog, terminal: false }
            syncReadiness()
          }
        } catch (error) {
          if (abort.signal.aborted) break
          if (error && typeof error.code === 'string' && error.code.indexOf('remote-access/') === 0) {
            readiness.speech = { connected: false, catalog: null, terminal: true }
            syncReadiness()
            break
          }
        }
        if (abort.signal.aborted || disposed) break
        if (readiness.speech.connected) {
          readiness.speech = { connected: false, catalog: null, terminal: false }
          syncReadiness()
        }
        await sleep(1200, abort.signal)
      }
    })()
  }

  function detachSpeech() {
    if (speechFollowAbort) { speechFollowAbort.abort(); speechFollowAbort = null }
    if (!speechRemote) return
    speechRemote = null
    readiness.speechPresent = false
    readiness.speech = { connected: false, catalog: null, terminal: false }
    syncReadiness()
  }

  function attachRead(remote) {
    if (!remote || disposed) return
    readRemote = remote
    readiness.readPresent = true
    readiness.read = { connected: false, status: null, terminal: false }
    var abort = new AbortController()
    readFollowAbort = abort
    syncReadiness()
    void (async function () {
      while (!abort.signal.aborted && !disposed) {
        try {
          for await (var status of remote.follow(abort.signal)) {
            if (abort.signal.aborted) break
            readiness.read = { connected: true, status: status, terminal: false }
            syncReadiness()
          }
        } catch (error) {
          if (abort.signal.aborted) break
          if (error && typeof error.code === 'string' && error.code.indexOf('remote-access/') === 0) {
            readiness.read = { connected: false, status: null, terminal: true }
            syncReadiness()
            break
          }
        }
        if (abort.signal.aborted || disposed) break
        if (readiness.read.connected) {
          readiness.read = { connected: false, status: null, terminal: false }
          syncReadiness()
        }
        await sleep(1200, abort.signal)
      }
    })()
  }

  function detachRead() {
    if (readFollowAbort) { readFollowAbort.abort(); readFollowAbort = null }
    if (!readRemote) return
    readRemote = null
    readiness.readPresent = false
    readiness.read = { connected: false, status: null, terminal: false }
    syncReadiness()
  }

  function setNavigation(present) {
    pluginNavigation = present === true
    syncReadiness()
  }

  function setAccountSignIn(present) {
    accountSignIn = present === true
    syncReadiness()
  }

  function dispose() {
    if (disposed) return
    disposed = true
    deactivate()
    clearEvalTimer()
    clearPopoverTimer()
    if (speechFollowAbort) { speechFollowAbort.abort(); speechFollowAbort = null }
    if (readFollowAbort) { readFollowAbort.abort(); readFollowAbort = null }
    speechRemote = null
    readRemote = null
    readiness.speechPresent = false
    readiness.readPresent = false
    pluginNavigation = false
    accountSignIn = false
  }

  return {
    state: stateStore,
    toggleVoice: toggleVoice,
    retryPopover: retryPopover,
    dismissPopover: dismissPopover,
    openPopoverSetup: openPopoverSetup,
    openSpeechSettings: openSpeechSettings,
    openReadSettings: openReadSettings,
    signIn: signIn,
    setComposerHold: setComposerHold,
    detachComposer: detachComposer,
    composerLabels: composerLabels,
    composerStopLabel: composerStopLabel,
    attachSpeech: attachSpeech,
    detachSpeech: detachSpeech,
    attachRead: attachRead,
    detachRead: detachRead,
    setNavigation: setNavigation,
    setAccountSignIn: setAccountSignIn,
    dispose: dispose,
  }
}
