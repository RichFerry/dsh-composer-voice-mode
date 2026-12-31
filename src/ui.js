/** Composer-native Voice mode: replaces the primary send button while keeping the DSH chat interface. */

/** Find the host's transient interruptible Stop beside a sending primary, if one is present. */
function findTransientStopButton(buttons, sendLabels, stopLabel) {
  if (!buttons || buttons.length === 0 || !stopLabel) return null
  var primary = null
  for (var i = buttons.length - 1; i >= 0; i--) {
    if (buttons[i].getClientRects().length > 0) { primary = buttons[i]; break }
  }
  if (!primary) return null
  var label = primary.getAttribute('aria-label') || ''
  var sending = primary.hasAttribute('data-sending') || primary.getAttribute('aria-busy') === 'true'
  if (sendLabels.indexOf(label) < 0 && !sending) return null
  var index = buttons.indexOf(primary)
  var previous = index > 0 ? buttons[index - 1] : null
  if (!previous || previous.getAttribute('aria-label') !== stopLabel) return null
  return previous
}

function createVoiceModeUi(React, controller) {
  var h = React.createElement

  function useStore(store) {
    return React.useSyncExternalStore(store.subscribe, store.get, store.get)
  }

  function icon(size, children, extra) {
    var props = {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
    }
    if (extra) Object.assign(props, extra)
    return h.apply(null, ['svg', props].concat(children))
  }
  function IconClose(props) {
    var s = props && props.size || 14
    return icon(s, [h('path', { key: 'a', d: 'M6 6l12 12' }), h('path', { key: 'b', d: 'M18 6L6 18' })])
  }
  function IconAlert(props) {
    var s = props && props.size || 18
    return icon(s, [
      h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }),
      h('path', { key: 'b', d: 'M12 7.5v5.5' }),
      h('circle', { key: 'c', cx: 12, cy: 16.5, r: 0.9, fill: 'currentColor', stroke: 'none' }),
    ])
  }
  function IconInfo(props) {
    var s = props && props.size || 16
    return icon(s, [
      h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }),
      h('path', { key: 'b', d: 'M12 11v5.5' }),
      h('circle', { key: 'c', cx: 12, cy: 7.8, r: 0.9, fill: 'currentColor', stroke: 'none' }),
    ])
  }
  function IconMic(props) {
    var s = props && props.size || 16
    return icon(s, [
      h('rect', { key: 'a', x: 9, y: 3, width: 6, height: 11, rx: 3 }),
      h('path', { key: 'b', d: 'M5.5 11.5a6.5 6.5 0 0 0 13 0' }),
      h('path', { key: 'c', d: 'M12 18v3' }),
      h('path', { key: 'd', d: 'M8.5 21h7' }),
    ])
  }
  function IconSpeaker(props) {
    var s = props && props.size || 16
    return icon(s, [
      h('path', { key: 'a', d: 'M4 9.5h3l5-4v13l-5-4H4z' }),
      h('path', { key: 'b', d: 'M16 8.5a5 5 0 0 1 0 7' }),
      h('path', { key: 'c', d: 'M18.5 6a8.5 8.5 0 0 1 0 12' }),
    ])
  }
  function SendArrow() {
    return h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true', focusable: 'false' },
      h('path', {
        d: 'M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z',
        fill: 'currentColor',
      })
    )
  }

  function statusKey(phase) {
    if (phase === 'requesting' || phase === 'listening' || phase === 'transcribing' || phase === 'waiting' || phase === 'reading' || phase === 'error') return phase
    return 'idle'
  }

  // ---- popover views (also exported for tests) ----

  function SetupContent(props) {
    var state = props.state
    var t = props.t
    var speechKey = {
      ready: 'setup.detail.ready', connecting: 'setup.detail.connecting', missing: 'setup.detail.missing',
      'sign-in': 'setup.detail.signIn', install: 'setup.detail.install', preparing: 'setup.detail.preparing',
      failed: 'setup.detail.failed', unavailable: 'setup.detail.unavailable',
    }[state.speech.kind] || 'setup.detail.unavailable'
    var readKey = {
      ready: 'setup.detail.ready', connecting: 'setup.detail.connecting', missing: 'setup.detail.missing',
      'sign-in': 'setup.detail.signIn', unavailable: 'setup.detail.readUnavailable',
    }[state.read.kind] || 'setup.detail.readUnavailable'
    var needSignIn = state.speech.kind === 'sign-in' || state.read.kind === 'sign-in'
    var missing = state.speech.kind === 'missing' || state.read.kind === 'missing'
    var showSignIn = needSignIn && state.canSignIn
    var showSpeech = state.speech.kind !== 'ready' && state.canConfigure
    var showRead = state.read.kind !== 'ready' && state.canConfigure
    function dotTone(kind) {
      if (kind === 'ready') return 'success'
      if (kind === 'sign-in' || kind === 'install' || kind === 'preparing') return 'warn'
      if (kind === 'failed') return 'error'
      if (kind === 'connecting') return 'ongoing'
      return 'idle'
    }
    return h(React.Fragment, null,
      h('div', { className: 'vm-pop-head' },
        h('div', { className: 'vm-pop-title' }, t('setup.title')),
        h('button', { type: 'button', className: 'vm-pop-close', 'aria-label': t('popover.closeAria'), title: t('popover.close'), onClick: controller.dismissPopover }, h(IconClose, { size: 14 }))
      ),
      h('p', { className: 'vm-pop-body' }, t('setup.body')),
      h('div', { className: 'vm-check-list' },
        h('div', { className: 'vm-check', 'data-kind': state.speech.kind },
          h('span', { className: 'vm-check-icon' }, h(IconMic, { size: 16 })),
          h('div', { className: 'vm-check-copy' },
            h('div', { className: 'vm-check-title' }, t('setup.speech')),
            h('div', { className: 'vm-check-detail' }, t(speechKey))
          ),
          h('span', { className: 'vm-dot', 'data-tone': dotTone(state.speech.kind), 'aria-hidden': 'true' })
        ),
        h('div', { className: 'vm-check', 'data-kind': state.read.kind },
          h('span', { className: 'vm-check-icon' }, h(IconSpeaker, { size: 16 })),
          h('div', { className: 'vm-check-copy' },
            h('div', { className: 'vm-check-title' }, t('setup.read')),
            h('div', { className: 'vm-check-detail' }, t(readKey))
          ),
          h('span', { className: 'vm-dot', 'data-tone': dotTone(state.read.kind), 'aria-hidden': 'true' })
        )
      ),
      (showSignIn || showSpeech || showRead) ? h('div', { className: 'vm-pop-actions' },
        showSignIn ? h('button', { key: 'signin', type: 'button', className: 'vm-btn vm-btn-primary', onClick: controller.signIn }, t('setup.signIn')) : null,
        showSpeech ? h('button', { key: 'speech', type: 'button', className: 'vm-btn' + (!showSignIn ? ' vm-btn-primary' : ''), onClick: controller.openSpeechSettings }, t('setup.openSpeech')) : null,
        showRead ? h('button', { key: 'read', type: 'button', className: 'vm-btn', onClick: controller.openReadSettings }, t('setup.openRead')) : null
      ) : null,
      missing ? h('p', { className: 'vm-pop-help' }, t('setup.needPlugins')) : null,
      needSignIn && !state.canSignIn ? h('p', { className: 'vm-pop-help' }, t('setup.signInHelp')) : null,
      h('p', { className: 'vm-pop-note' }, t('setup.note'))
    )
  }

  function ErrorContent(props) {
    var state = props.state
    var t = props.t
    var p = props.popover
    var retryLabel = p.action === 'read' ? t('error.retryRead') : p.action === 'send' ? t('error.retrySend') : t('popover.retry')
    var target = p.setupTarget || null
    if (!target) {
      if (state.speech.kind !== 'ready' && state.speech.kind !== 'connecting') target = 'speech'
      else if (state.read.kind !== 'ready' && state.read.kind !== 'connecting') target = 'read'
    }
    var setupLabel = target === 'read' ? t('error.openReadSettings') : t('error.openSpeechSettings')
    return h(React.Fragment, null,
      h('div', { className: 'vm-pop-head' },
        h('div', { className: 'vm-pop-title vm-pop-title-with-icon' },
          h('span', { className: 'vm-pop-icon-error', 'aria-hidden': 'true' }, h(IconAlert, { size: 16 })),
          h('span', null, t('error.title'))
        ),
        h('button', { type: 'button', className: 'vm-pop-close', 'aria-label': t('popover.closeAria'), title: t('popover.close'), onClick: controller.dismissPopover }, h(IconClose, { size: 14 }))
      ),
      h('p', { className: 'vm-pop-body', role: 'alert' }, t(p.key, p.params || undefined)),
      h('div', { className: 'vm-pop-actions' },
        target && state.canConfigure ? h('button', { key: 'setup', type: 'button', className: 'vm-btn', onClick: function () { controller.openPopoverSetup(target) } }, setupLabel) : null,
        h('button', { key: 'retry', type: 'button', className: 'vm-btn vm-btn-primary', onClick: controller.retryPopover }, retryLabel)
      )
    )
  }

  function NoticeContent(props) {
    var t = props.t
    var p = props.popover
    return h('div', { className: 'vm-notice-pop' },
      h('span', { className: 'vm-notice-icon', 'aria-hidden': 'true' }, h(IconInfo, { size: 15 })),
      h('span', { className: 'vm-notice-text', role: 'status' }, t(p.key, p.params || undefined)),
      h('button', { type: 'button', className: 'vm-pop-close', 'aria-label': t('popover.closeAria'), title: t('popover.close'), onClick: controller.dismissPopover }, h(IconClose, { size: 14 }))
    )
  }

  /** Pure popover body for one state, shared by the composer control and server-render tests. */
  function PopoverView(props) {
    var t = props.t
    var popover = props.popover
    if (!popover) return null
    if (popover.kind === 'setup') {
      return h('div', { className: 'vm-popover vm-popover-setup', role: 'dialog', 'aria-modal': 'false', 'aria-label': t('setup.title') },
        h(SetupContent, { state: props.state, t: t }))
    }
    if (popover.kind === 'error') {
      return h('div', { className: 'vm-popover vm-popover-error' },
        h(ErrorContent, { state: props.state, t: t, popover: popover }))
    }
    return h('div', { className: 'vm-popover vm-popover-notice' },
      h(NoticeContent, { t: t, popover: popover }))
  }

  // ---- composer control ----

  function VoiceModeControl(props) {
    var t = props.t
    var sessionId = props.sessionId
    var Portal = props.useDocumentPortal()
    var state = useStore(controller.state)
    var draft = props.useInput(function (input) { return input.draft })
    var attachmentCount = props.useInput(function (input) { return input.attachmentIds.length })
    var inputPhase = props.useInput(function (input) { return input.phase })
    var anchorRef = React.useRef(null)
    var hostRef = React.useRef(null)
    var hostSaved = React.useRef(null)
    var recomputeRef = React.useRef(null)
    var suppressedStopRef = React.useRef(null)
    var suppressedStopDisplay = React.useRef('')
    var layoutState = React.useState({ visible: false, anchor: null, disabled: true, sending: false, label: '', popoverRight: 12, popoverBottom: 12 })
    var layout = layoutState[0]
    var setLayout = layoutState[1]

    var isThisActive = state.active && state.sessionId === sessionId
    var hasContent = draft !== '' || attachmentCount > 0
    var showSend = hasContent || !layout.disabled || layout.sending

    function restoreHost() {
      var host = hostRef.current
      var saved = hostSaved.current
      if (host && saved) {
        host.style.visibility = saved.visibility
        host.style.pointerEvents = saved.pointerEvents
      }
      hostRef.current = null
      hostSaved.current = null
    }

    function restoreSuppressedStop() {
      var button = suppressedStopRef.current
      if (button) button.style.display = suppressedStopDisplay.current
      suppressedStopRef.current = null
      suppressedStopDisplay.current = ''
    }

    // During a send the host briefly renders an extra interruptible Stop button
    // beside the primary while it is still in the "sending" state. It only lives
    // for the short hand-off and would shift the microphone control for a frame;
    // fold it away before paint and let the native Stop take over in place later.
    function suppressTransientStop() {
      if (typeof document === 'undefined') return
      var anchor = anchorRef.current
      if (!anchor) return
      var card = anchor.closest('[data-composer-card]')
      var anchorVisible = anchor.getClientRects().length > 0 && !anchor.closest('[hidden]')
      if (!card || !anchorVisible) { restoreSuppressedStop(); return }
      var buttons = Array.prototype.slice.call(card.querySelectorAll('button'))
      var previous = findTransientStopButton(buttons, controller.composerLabels(), controller.composerStopLabel())
      if (!previous) { restoreSuppressedStop(); return }
      if (suppressedStopRef.current !== previous) {
        restoreSuppressedStop()
        suppressedStopRef.current = previous
        suppressedStopDisplay.current = previous.style.display
        previous.style.display = 'none'
      }
    }

    function updateLayout() {
      if (typeof document === 'undefined') return
      suppressTransientStop()
      var anchor = anchorRef.current
      if (!anchor) return
      var host = null
      var card = anchor.closest('[data-composer-card]')
      var anchorVisible = anchor.getClientRects().length > 0 && !anchor.closest('[hidden]')
      if (card && anchorVisible) {
        var buttons = Array.prototype.slice.call(card.querySelectorAll('button')).filter(function (button) {
          return button.getClientRects().length > 0
        })
        if (buttons.length > 0) host = buttons[buttons.length - 1]
      }
      if (!host) {
        restoreHost()
        setLayout(function (prev) {
          if (!prev.visible && prev.anchor === null) return prev
          return { visible: false, anchor: null, disabled: true, sending: false, label: '', popoverRight: 12, popoverBottom: 12 }
        })
        return
      }
      var label = host.getAttribute('aria-label') || ''
      var sendLabels = controller.composerLabels()
      var isSending = host.hasAttribute('data-sending') || host.getAttribute('aria-busy') === 'true'
      var isSend = sendLabels.indexOf(label) >= 0 || isSending
      var rect = host.getBoundingClientRect()
      if (isSend) {
        if (hostRef.current !== host) {
          restoreHost()
          hostRef.current = host
          hostSaved.current = { visibility: host.style.visibility, pointerEvents: host.style.pointerEvents }
          host.style.visibility = 'hidden'
          host.style.pointerEvents = 'none'
        }
      } else {
        restoreHost()
      }
      var next = {
        visible: isSend,
        anchor: { left: Math.round(rect.left * 100) / 100, top: Math.round(rect.top * 100) / 100, width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100 },
        disabled: host.disabled === true || host.getAttribute('aria-disabled') === 'true',
        sending: isSending,
        label: label,
        popoverRight: Math.max(12, Math.round((window.innerWidth - (rect.left + rect.width)) * 100) / 100),
        popoverBottom: Math.max(12, Math.round((window.innerHeight - rect.top + 10) * 100) / 100),
      }
      setLayout(function (prev) {
        if (prev.visible === next.visible && prev.disabled === next.disabled && prev.sending === next.sending && prev.label === next.label
          && prev.popoverRight === next.popoverRight && prev.popoverBottom === next.popoverBottom
          && prev.anchor && next.anchor && prev.anchor.left === next.anchor.left && prev.anchor.top === next.anchor.top
          && prev.anchor.width === next.anchor.width && prev.anchor.height === next.anchor.height) return prev
        return next
      })
    }

    // Keep the host send button measured and controlled for the whole composer lifetime.
    React.useEffect(function () {
      if (typeof document === 'undefined') return
      var stopped = false
      var frame = 0
      var card = null
      var resizeObserver = null
      var mutationObserver = null
      function schedule() {
        if (stopped || frame) return
        frame = requestAnimationFrame(function () { frame = 0; updateLayout() })
      }
      recomputeRef.current = schedule
      updateLayout()
      var anchor = anchorRef.current
      card = anchor ? anchor.closest('[data-composer-card]') : null
      if (card && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(schedule)
        resizeObserver.observe(card)
      }
      if (card && typeof MutationObserver !== 'undefined') {
        mutationObserver = new MutationObserver(function () {
          suppressTransientStop()
          schedule()
        })
        mutationObserver.observe(card, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label', 'disabled', 'aria-disabled', 'class', 'data-sending', 'hidden'] })
      }
      window.addEventListener('resize', schedule)
      window.addEventListener('scroll', schedule, true)
      var interval = setInterval(updateLayout, 300)
      return function () {
        stopped = true
        recomputeRef.current = null
        if (frame) cancelAnimationFrame(frame)
        clearInterval(interval)
        window.removeEventListener('resize', schedule)
        window.removeEventListener('scroll', schedule, true)
        if (resizeObserver) resizeObserver.disconnect()
        if (mutationObserver) mutationObserver.disconnect()
        restoreSuppressedStop()
        restoreHost()
      }
    }, [sessionId])

    React.useEffect(function () {
      if (recomputeRef.current) recomputeRef.current()
    }, [draft, attachmentCount, inputPhase, state.active, state.phase, state.popover, sessionId, layout.disabled, layout.sending])

    // Voice mode follows the active Session's composer. Leaving the composer ends the mode.
    React.useEffect(function () {
      return function () {
        controller.detachComposer(sessionId)
      }
    }, [sessionId])

    var hold = draft !== '' || attachmentCount > 0 || inputPhase !== 'plain'
    React.useEffect(function () {
      controller.setComposerHold(sessionId, hold)
      return function () { controller.setComposerHold(sessionId, false) }
    }, [sessionId, hold, isThisActive])

    var status = t('status.' + statusKey(state.phase))
    var voiceLabel = isThisActive ? t('button.exitAria', { status: status }) : t('button.startAria')
    var voiceTitle = isThisActive ? t('button.exitAria', { status: status }) : t('button.startHint')
    var sendLabel = layout.label || t('button.sendFallback')

    function onVoiceClick(event) {
      event.preventDefault()
      if (showSend) {
        if (layout.sending) return
        if (!layout.disabled && hostRef.current) hostRef.current.click()
        return
      }
      controller.toggleVoice(sessionId)
    }

    var anchor = h('span', { ref: anchorRef, 'data-voice-mode-anchor': '', 'aria-hidden': 'true', className: 'vm-anchor' })
    var live = h('span', {
      className: 'vm-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
      style: {
        position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0,
      },
    },
      isThisActive ? t('button.exitAria', { status: status }) : '')

    var sendButton = null
    if (layout.visible && layout.anchor) {
      var className = 'vm-send' + (showSend ? ' vm-send-arrow' + (layout.sending ? ' vm-send-sending' : '') : ' vm-send-voice' + (isThisActive ? ' vm-send-on' : ''))
      var buttonProps = {
        type: 'button',
        className: className,
        style: { left: layout.anchor.left + 'px', top: layout.anchor.top + 'px', width: layout.anchor.width + 'px', height: layout.anchor.height + 'px' },
        'aria-label': showSend ? sendLabel : voiceLabel,
        title: showSend ? sendLabel : voiceTitle,
        onMouseDown: function (event) { event.preventDefault() },
        onClick: onVoiceClick,
      }
      if (layout.sending) buttonProps['aria-busy'] = 'true'
      if (showSend && layout.disabled) buttonProps.disabled = true
      var buttonChildren = showSend
        ? h(SendArrow, null)
        : h('span', { className: 'vm-icon', 'aria-hidden': 'true' },
            h('span', { className: 'vm-icon-bars' }, h('i'), h('i'), h('i'), h('i'), h('i')),
            h('span', { className: 'vm-icon-cross' }, h('i'), h('i'))
          )
      sendButton = h('button', buttonProps, buttonChildren)
    }

    var popover = state.popover && state.sessionId === sessionId && layout.anchor
      ? h('div', {
          className: 'vm-popover-anchor',
          style: { right: layout.popoverRight + 'px', bottom: layout.popoverBottom + 'px' },
        }, h(PopoverView, { state: state, popover: state.popover, t: t }))
      : null

    var portalContent = (sendButton || popover)
      ? h(Portal, null, h(React.Fragment, null, sendButton, popover))
      : null

    // The stylesheet stays mounted while the control is present: during a reply the
    // send button (and its portal) disappear, but the live region and any popover
    // still need the stylesheet.
    return h(React.Fragment, null, h('style', null, BUTTON_CSS), anchor, live, portalContent)
  }

  return { VoiceModeControl: VoiceModeControl, PopoverView: PopoverView }
}
