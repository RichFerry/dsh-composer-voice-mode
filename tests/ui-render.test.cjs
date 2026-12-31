'use strict'
/** Bundle wiring and server-render smoke tests for the composer-native UI. Not shipped. */
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const root = path.resolve(__dirname, '..')
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8')
const buttonCss = read('src/button.css')
assert.match(buttonCss, /\.vm-send \{[\s\S]*?background: var\(--dsw-alias-button-info-fill/, 'voice button shares the send button primary fill')
assert.doesNotMatch(buttonCss, /\.vm-send-voice\s*\{[^}]*opacity\s*:\s*0?\.\d/, 'idle five-bar button is not dimmed')
assert.match(buttonCss, /\.vm-send:disabled \{\s*opacity: 0\.4/, 'disabled replacement matches the native 0.4 fade')
assert.match(buttonCss, /\.vm-send\.vm-send-sending:disabled \{[\s\S]*?opacity: 1/, 'the transient sending state keeps the primary fill')
const controlSource = read('src/ui.js')
assert.match(controlSource, /hasAttribute\('data-sending'\)/, 'replacement recognizes the host sending state')
assert.match(controlSource, /vm-send-sending/, 'sending-state replacement class is wired')
assert.match(controlSource, /hasContent \|\| !layout\.disabled \|\| layout\.sending/, 'sending keeps the send arrow instead of falling back to voice mode')
assert.match(controlSource, /previous\.getAttribute\('aria-label'\) !== stopLabel/, 'transient interruptible stop is detected beside the sending primary')
assert.match(controlSource, /previous\.style\.display = 'none'/, 'transient stop is collapsed without shifting the microphone seat')
assert.match(controlSource, /new MutationObserver\(function \(\) \{[\s\S]*?suppressTransientStop\(\)/, 'transient stop is hidden in the mutation microtask before paint')

// ---- 1. bundle factory wiring ----
let captured = null
globalThis.window = { __ModuleLoader__: { load(entry) { captured = entry } } }
new Function(read('client.js'))()
assert.ok(captured)
assert.equal(captured.id, JSON.parse(read('package.json')).name, 'client bundle id matches the public package name')
const requires = []
const plugin = captured.factory((name) => { requires.push(name); if (name === 'react') return React; throw new Error('unexpected require: ' + name) })
assert.deepEqual(requires, ['react'])
for (const service of ['remote', 'slots', 'locale', 'sessions', 'uiConversation']) assert.ok(plugin.inject.includes(service))
assert.equal(plugin.inject.includes('uiSession'), false)
const registered = []
const localeRegistrations = []
const effects = []
const ctx = {
  effect(fn, label) { effects.push({ label, cleanup: fn() }) },
  locale: {
    register(ns, dicts) { localeRegistrations.push({ ns, dicts }); return () => {} },
    bind() { return (key) => key },
  },
  slots: {
    inject(key, callback) { callback() },
    register(options, component) { registered.push({ options, component }); return () => {} },
  },
  inject() {},
  get() { return undefined },
}
plugin.apply(ctx)
assert.equal(localeRegistrations.length, 1)
assert.equal(localeRegistrations[0].ns, 'voice-mode')
assert.ok(localeRegistrations[0].dicts.zh && localeRegistrations[0].dicts.en)
assert.equal(registered.length, 1, 'only the composer control is registered')
assert.equal(registered[0].options.name, 'conversation.input.right')
assert.equal(registered[0].options.id, 'voice-mode')
assert.equal(registered[0].options.locale, 'voice-mode')
assert.equal(effects.filter((entry) => entry.cleanup !== undefined).length >= 2, true)
const controlMarkup = renderToStaticMarkup(React.createElement(registered[0].component, {
  sessionId: 's1',
  t: (key, params) => params ? key + JSON.stringify(params) : key,
  useInput: (selector) => selector({ draft: '', attachmentIds: [], phase: 'plain' }),
  useDocumentPortal: () => (props) => React.createElement(React.Fragment, null, props.children),
}))
assert.ok(controlMarkup.includes('data-voice-mode-anchor'))
assert.ok(controlMarkup.includes('vm-sr-only'))
assert.ok(controlMarkup.includes('<style>'), 'stylesheet stays mounted even when the portal is closed')
assert.ok(controlMarkup.includes('role="status"') && controlMarkup.includes('aria-live="polite"'), 'phase live region is present')
assert.match(controlMarkup, /role="status"[^>]*style="[^"]*overflow:hidden/, 'live region is inline-hidden without relying on the stylesheet')
assert.equal(controlMarkup.includes('<button'), false, 'the portal control is not mounted until the host send button is measured')
console.log('PASS bundle wiring: factory, inject, dictionaries, conversation.input.right, closed control')

// ---- 2. source modules and popover rendering ----
const cssPrefix = 'const BUTTON_CSS = ' + JSON.stringify(read('src/button.css')) + ';\n'
const modules = cssPrefix + [read('src/locales.js'), read('src/wav.js'), read('src/controller.js'), read('src/ui.js')].join('\n\n')
const lib = new Function(modules + '\nreturn { createVoiceModeUi, zh, en, NS, findTransientStopButton };')()
const { createVoiceModeUi, zh, en, NS, findTransientStopButton } = lib
assert.equal(NS, 'voice-mode')
assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort(), 'locale dictionaries have the same keys')

// transient interruptible Stop must be folded only when it sits beside a sending primary.
function fakeButton(options) {
  return {
    getAttribute(name) {
      if (name === 'aria-label') return options.label || ''
      if (name === 'aria-busy') return options.busy === true ? 'true' : null
      return null
    },
    hasAttribute(name) { return name === 'data-sending' ? options.sending === true : false },
    getClientRects() { return options.visible === false ? [] : [{}] },
  }
}
const sendLabels = ['发送消息', '插话发送', '排队发送', '正在发送消息']
const micButton = fakeButton({ label: '语音输入' })
const extraStop = fakeButton({ label: '停止生成' })
const sendingPrimary = fakeButton({ label: '正在发送消息', sending: true })
const sendPrimary = fakeButton({ label: '发送消息' })
const stopPrimary = fakeButton({ label: '停止生成' })
assert.equal(findTransientStopButton([micButton, extraStop, sendingPrimary], sendLabels, '停止生成'), extraStop, 'transient stop beside the sending primary is folded')
assert.equal(findTransientStopButton([micButton, extraStop, sendPrimary], sendLabels, '停止生成'), extraStop, 'transient stop beside a send primary is folded')
assert.equal(findTransientStopButton([micButton, sendingPrimary], sendLabels, '停止生成'), null, 'no stop is folded when only the sending primary exists')
assert.equal(findTransientStopButton([micButton, extraStop, stopPrimary], sendLabels, '停止生成'), null, 'the real Stop primary is never folded')
const foldedStop = fakeButton({ label: '停止生成', visible: false })
assert.equal(findTransientStopButton([micButton, foldedStop, sendingPrimary], sendLabels, '停止生成'), foldedStop, 'an already-folded transient stop remains tracked')

function translator(dict) {
  return (key, params) => {
    if (!(key in dict)) throw new Error('missing locale key: ' + key)
    let text = dict[key]
    if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match)
    return text
  }
}
function baseState(patch) {
  return Object.assign({
    active: false, sessionId: 's1', phase: 'idle', popover: null,
    speech: { present: true, connected: true, kind: 'ready' },
    read: { present: true, connected: true, kind: 'ready' },
    canConfigure: true, canSignIn: true,
  }, patch || {})
}
const noop = () => {}
const controller = {
  state: { subscribe() { return () => {} }, get() { return baseState() } },
  toggleVoice: noop, retryPopover: noop, dismissPopover: noop, openPopoverSetup: noop,
  openSpeechSettings: noop, openReadSettings: noop, signIn: noop, setComposerHold: noop,
  detachComposer: noop, composerLabels() { return ['发送消息', 'Send message'] }, composerStopLabel() { return '停止生成' },
}
const ui = createVoiceModeUi(React, controller)
function renderPopover(popover, statePatch, lang) {
  const t = translator(lang === 'en' ? en : zh)
  return renderToStaticMarkup(React.createElement(ui.PopoverView, {
    state: baseState(Object.assign({ popover }, statePatch || {})), popover, t,
  }))
}
function expectText(markup, needles, label) {
  for (const needle of needles) assert.ok(markup.includes(needle), label + ' should include ' + needle)
}

// setup popover, sign-in needed
const setup = renderPopover({ kind: 'setup' }, {
  speech: { present: true, connected: true, kind: 'sign-in' },
  read: { present: true, connected: true, kind: 'sign-in' },
})
expectText(setup, ['准备语音模式', '语音输入', '语音朗读', '需要登录 DeepSeek 账号或配置 API Key', '登录 DeepSeek', '语音输入设置', '朗读设置', '录音仅用于本次转写且不保存', 'vm-popover-setup'], 'setup popover')
// setup popover, missing plugins and no nav/sign-in
const setupMissing = renderPopover({ kind: 'setup' }, {
  canConfigure: false, canSignIn: false,
  speech: { present: false, connected: false, kind: 'missing' },
  read: { present: false, connected: false, kind: 'missing' },
})
expectText(setupMissing, ['请先在插件页启用语音输入和朗读插件', '未启用对应插件'], 'setup missing popover')
assert.equal(setupMissing.includes('登录 DeepSeek'), false)
assert.equal(setupMissing.includes('Open voice input settings'), false)

// ready setup briefly (e.g. popover closing)
const setupReady = renderPopover({ kind: 'setup' })
expectText(setupReady, ['已就绪', '准备语音模式'], 'setup ready popover')
assert.equal(setupReady.includes('vm-btn-primary'), false)

// error popover: microphone permission (no settings target, both ready)
const micError = renderPopover({ kind: 'error', key: 'error.micPermission', params: null, action: 'listen', setupTarget: null })
expectText(micError, ['语音模式出了点问题', '麦克风权限未开启', '重试', 'vm-popover-error'], 'mic error popover')
assert.equal(micError.includes('打开语音输入设置'), false)
assert.equal(micError.includes('重试朗读'), false)

// error popover: read failure with retry label and setup target
const readError = renderPopover({ kind: 'error', key: 'readFailure.sign-in-required', params: null, action: 'read', setupTarget: 'read' }, {
  read: { present: true, connected: true, kind: 'sign-in' },
})
expectText(readError, ['朗读需要登录 DeepSeek 账号或配置 API Key', '重试朗读', '打开朗读设置', 'vm-btn-primary'], 'read error popover')

// error popover: send failure with retry send label
const sendError = renderPopover({ kind: 'error', key: 'error.sendFailed', params: { message: 'boom' }, action: 'send', setupTarget: null })
expectText(sendError, ['消息发送失败：boom', '重试发送'], 'send error popover')

// error popover: session gone with retry
const gone = renderPopover({ kind: 'error', key: 'error.sessionGone', params: null, action: 'listen', setupTarget: null })
expectText(gone, ['当前对话已不可用', '重试'], 'session gone popover')

// notice popover
const notice = renderPopover({ kind: 'notice', key: 'notice.empty', params: null })
expectText(notice, ['没听清，请再说一次', 'vm-popover-notice', 'role="status"'], 'notice popover')
const noticeEn = renderPopover({ kind: 'notice', key: 'notice.noText', params: null }, {}, 'en')
expectText(noticeEn, ['This reply has no text to read aloud'], 'english notice popover')

// ---- 3. static key audit ----
const allUi = read('src/ui.js')
const allController = read('src/controller.js')
const usedKeys = new Set()
for (const match of allUi.matchAll(/\bt\('([^']+)'/g)) usedKeys.add(match[1])
for (const key of usedKeys) {
  if (!key.includes('+') && !key.endsWith('.')) {
    assert.ok(key in zh, 'zh has UI key ' + key)
    assert.ok(key in en, 'en has UI key ' + key)
  }
}
const prefixes = ['error', 'notice', 'failure', 'readFailure', 'setup', 'status', 'button']
for (const match of allController.matchAll(/'(error\.[A-Za-z.]+|notice\.[A-Za-z.]+|failure\.[A-Za-z.-]+|readFailure\.[A-Za-z.-]+|setup\.[A-Za-z.]+)'/g)) {
  const key = match[1]
  if (key === 'error.sessionGone' || key === 'error.replyFailed') {
    // checked below by direct lookups; replyFailed is not used in this version
  }
  if (key in zh) assert.ok(key in en, 'en has controller key ' + key)
}
for (const key of ['error.micPermission', 'error.micMissing', 'error.micUnavailable', 'error.micInterrupted', 'error.recordingFailed', 'error.audioTooLarge', 'error.transcribeFailed', 'error.sendFailed', 'error.sessionGone', 'error.unknown', 'notice.empty', 'notice.noText', 'notice.readStopped', 'failure.sign-in-required', 'failure.api-key-invalid', 'failure.rate-limited', 'failure.quota-exceeded', 'failure.service-unavailable', 'failure.invalid-audio', 'failure.timeout', 'failure.service-error', 'readFailure.sign-in-required', 'readFailure.api-key-invalid', 'readFailure.rate-limited', 'readFailure.quota-exceeded', 'readFailure.service-unavailable', 'readFailure.timeout', 'readFailure.service-error', 'readFailure.text-rejected', 'readFailure.generic', 'setup.needPlugins', 'setup.signInHelp']) {
  assert.ok(key in zh, 'zh has key ' + key)
  assert.ok(key in en, 'en has key ' + key)
}
console.log('PASS popovers: setup, missing plugins, microphone error, read error, send error, session gone, notices; locale keys audited')
