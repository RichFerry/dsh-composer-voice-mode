/** Generated file: edit src/ and run node build.mjs. */
window.__ModuleLoader__.load({
  id: "dsh-composer-voice-mode",
  factory(require) {
    var React = require('react');
    var BUTTON_CSS = "/* Composer-native Voice mode: send-button replacement and compact popovers. */\n.vm-anchor {\n  display: inline-block;\n  flex: none;\n  width: 0;\n  height: 0;\n  overflow: hidden;\n  pointer-events: none;\n}\n.vm-sr-only {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  margin: -1px !important;\n  overflow: hidden !important;\n  clip: rect(0, 0, 0, 0) !important;\n  white-space: nowrap !important;\n  border: 0 !important;\n}\n\n/* Fixed circle positioned over the host composer's primary send button. */\n.vm-send {\n  position: fixed;\n  z-index: 9;\n  box-sizing: border-box;\n  display: grid;\n  place-items: center;\n  padding: 0;\n  border: 0;\n  border-radius: 999px;\n  corner-shape: round;\n  background: var(--dsw-alias-button-info-fill, #4d6bfe);\n  color: var(--dsw-alias-label-on-color, #ffffff);\n  font: inherit;\n  -webkit-appearance: none;\n  appearance: none;\n  cursor: pointer;\n  user-select: none;\n  -webkit-user-select: none;\n  -webkit-tap-highlight-color: transparent;\n  transition: background-color 120ms ease, opacity 140ms ease, box-shadow 160ms ease;\n}\n@media (hover: hover) {\n  .vm-send:hover:not(:disabled) {\n    background: var(--dsw-alias-button-info-hover, #3f5be0);\n  }\n}\n.vm-send:active:not(:disabled) {\n  transform: scale(0.97);\n}\n.vm-send:focus-visible {\n  outline: 2px solid var(--dsw-alias-button-info-fill, #4d6bfe);\n  outline-offset: 2px;\n}\n.vm-send:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n/* The host's \"sending\" primary keeps its full fill while it waits for acceptance.\n   The replacement arrow mirrors that state, so a quick submit never dims or\n   swaps to a transient spinner. */\n.vm-send.vm-send-sending:disabled {\n  opacity: 1;\n  cursor: progress;\n}\n.vm-send svg {\n  display: block;\n  flex: none;\n}\n\n/* Voice mode off uses the same solid primary state as the send button; only the\n   five-bar icon differs. Voice mode on swaps those bars for a cross and adds a\n   gentle pulse to mark that listening is live. */\n.vm-send-voice.vm-send-on {\n  opacity: 1;\n  animation: vm-voice-pulse 2.6s ease-out infinite;\n}\n\n.vm-icon {\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 18px;\n  height: 18px;\n}\n.vm-icon-bars {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 2px;\n  opacity: 1;\n  transform: scale(1);\n  transition: opacity 160ms ease, transform 160ms ease;\n}\n.vm-icon-bars i {\n  display: block;\n  flex: none;\n  width: 2px;\n  border-radius: 999px;\n  background: currentColor;\n}\n.vm-icon-bars i:nth-child(1) { height: 5px; }\n.vm-icon-bars i:nth-child(2) { height: 9px; }\n.vm-icon-bars i:nth-child(3) { height: 13px; }\n.vm-icon-bars i:nth-child(4) { height: 9px; }\n.vm-icon-bars i:nth-child(5) { height: 5px; }\n.vm-icon-cross {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  opacity: 0;\n  transform: scale(0.55);\n  transition: opacity 160ms ease, transform 180ms cubic-bezier(0.2, 0.9, 0.3, 1.2);\n}\n.vm-icon-cross i {\n  position: absolute;\n  display: block;\n  width: 13px;\n  height: 2px;\n  border-radius: 999px;\n  background: currentColor;\n}\n.vm-icon-cross i:nth-child(1) { transform: rotate(45deg); }\n.vm-icon-cross i:nth-child(2) { transform: rotate(-45deg); }\n.vm-send-on .vm-icon-bars {\n  opacity: 0;\n  transform: scale(0.55);\n}\n.vm-send-on .vm-icon-cross {\n  opacity: 1;\n  transform: scale(1);\n}\n\n@keyframes vm-voice-pulse {\n  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsw-alias-button-info-fill, #4d6bfe) 44%, transparent); }\n  70% { box-shadow: 0 0 0 5px transparent; }\n  100% { box-shadow: 0 0 0 0 transparent; }\n}\n@keyframes vm-pop-in {\n  from { opacity: 0; transform: translateY(4px) scale(0.985); }\n  to { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n/* Popovers: setup checklist, errors and brief notices anchored above the composer. */\n.vm-popover-anchor {\n  position: fixed;\n  z-index: 9;\n  display: flex;\n  justify-content: flex-end;\n  pointer-events: none;\n}\n.vm-popover {\n  pointer-events: auto;\n  box-sizing: border-box;\n  width: min(360px, calc(100vw - 24px));\n  max-height: min(70vh, 540px);\n  overflow-y: auto;\n  padding: 14px;\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 12%, transparent);\n  border-radius: 16px;\n  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #ffffff));\n  color: var(--dsw-alias-label-primary, #1c2330);\n  box-shadow: 0 18px 48px rgba(15, 22, 50, 0.22), 0 2px 6px rgba(15, 22, 50, 0.08);\n  font-family: inherit;\n  font-size: 13px;\n  line-height: 19px;\n  animation: vm-pop-in 140ms ease-out both;\n  scrollbar-width: thin;\n}\n.vm-popover button {\n  font: inherit;\n  -webkit-tap-highlight-color: transparent;\n}\n.vm-popover button:focus-visible {\n  outline: 2px solid var(--dsw-alias-button-info-fill, #4d6bfe);\n  outline-offset: 2px;\n}\n.vm-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.vm-pop-title {\n  font-size: 13.5px;\n  line-height: 20px;\n  font-weight: 600;\n  letter-spacing: 0.005em;\n  color: var(--dsw-alias-label-primary, #1c2330);\n}\n.vm-pop-title-with-icon {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n}\n.vm-pop-icon-error {\n  display: inline-flex;\n  flex: none;\n  color: var(--dsw-alias-state-error-primary, #d9534f);\n}\n.vm-pop-close {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5f6b7a);\n  cursor: pointer;\n}\n.vm-pop-close:hover {\n  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 8%, transparent);\n  color: var(--dsw-alias-label-primary, #1c2330);\n}\n.vm-pop-body {\n  margin: 8px 0 0;\n  font-size: 12.5px;\n  line-height: 19px;\n  color: var(--dsw-alias-label-primary, #1c2330);\n  overflow-wrap: anywhere;\n}\n.vm-popover-setup .vm-pop-body {\n  color: var(--dsw-alias-label-secondary, #5f6b7a);\n}\n.vm-check-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  margin-top: 11px;\n}\n.vm-check {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 8px 10px;\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 8%, transparent);\n  border-radius: 11px;\n  background: color-mix(in srgb, var(--dsw-alias-bg-base, #f7f8fb) 60%, transparent);\n}\n.vm-check-icon {\n  flex: none;\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  border-radius: 9px;\n  background: color-mix(in srgb, var(--dsw-alias-button-info-fill, #4d6bfe) 10%, transparent);\n  color: var(--dsw-alias-button-info-fill, #4d6bfe);\n}\n.vm-check-copy {\n  flex: 1;\n  min-width: 0;\n}\n.vm-check-title {\n  font-size: 12.5px;\n  line-height: 17px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary, #1c2330);\n}\n.vm-check-detail {\n  margin-top: 1px;\n  font-size: 11.5px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-secondary, #5f6b7a);\n}\n.vm-dot {\n  flex: none;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: var(--dsw-alias-state-idle-primary, #8b95a5);\n}\n.vm-dot[data-tone=\"success\"] {\n  background: var(--dsw-alias-state-success-primary, #22a06b);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 16%, transparent);\n}\n.vm-dot[data-tone=\"warn\"] {\n  background: var(--dsw-alias-state-warn-primary, #d9932b);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9932b) 16%, transparent);\n}\n.vm-dot[data-tone=\"error\"] {\n  background: var(--dsw-alias-state-error-primary, #d9534f);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary, #d9534f) 16%, transparent);\n}\n.vm-dot[data-tone=\"ongoing\"] {\n  background: var(--dsw-alias-button-info-fill, #4d6bfe);\n  animation: vm-dot-pulse 1.2s ease-in-out infinite;\n}\n.vm-pop-actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 12px;\n}\n.vm-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  height: 32px;\n  padding: 0 12px;\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 14%, transparent);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary, #1c2330);\n  font-size: 12.5px;\n  font-weight: 500;\n  line-height: 1;\n  cursor: pointer;\n  transition: background-color 120ms ease, border-color 120ms ease, filter 120ms ease;\n}\n.vm-btn:hover {\n  background: color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 7%, transparent);\n  border-color: color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 22%, transparent);\n}\n.vm-btn-primary {\n  border-color: transparent;\n  background: var(--dsw-alias-button-info-fill, #4d6bfe);\n  color: var(--dsw-alias-label-on-color, #ffffff);\n}\n.vm-btn-primary:hover {\n  background: var(--dsw-alias-button-info-hover, #3f5be0);\n  border-color: transparent;\n}\n.vm-pop-help {\n  margin: 9px 0 0;\n  font-size: 11.5px;\n  line-height: 17px;\n  color: var(--dsw-alias-label-secondary, #5f6b7a);\n}\n.vm-pop-note {\n  margin: 10px 0 0;\n  padding-top: 9px;\n  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #1c2330) 9%, transparent);\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-secondary, #5f6b7a);\n}\n.vm-popover-notice {\n  padding: 9px 8px 9px 11px;\n}\n.vm-notice-pop {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n}\n.vm-notice-icon {\n  flex: none;\n  margin-top: 2px;\n  color: var(--dsw-alias-button-info-fill, #4d6bfe);\n}\n.vm-notice-text {\n  flex: 1;\n  min-width: 0;\n  padding-top: 1px;\n  font-size: 12.5px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-primary, #1c2330);\n  overflow-wrap: anywhere;\n}\n.vm-popover-notice .vm-pop-close {\n  margin-top: -1px;\n  width: 22px;\n  height: 22px;\n}\n@keyframes vm-dot-pulse {\n  0%, 100% { opacity: 0.4; }\n  50% { opacity: 1; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .vm-send,\n  .vm-icon-bars,\n  .vm-icon-cross,\n  .vm-popover,\n  .vm-dot[data-tone=\"ongoing\"],\n  .vm-send-voice.vm-send-on {\n    animation: none !important;\n    transition: none !important;\n  }\n  .vm-send-voice.vm-send-on {\n    box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-button-info-fill, #4d6bfe) 20%, transparent);\n  }\n}\n";
    /** Locale-owned copy for Voice mode. English is the fallback for other locales. */
    
    const NS = 'voice-mode'
    
    const zh = {
      'button.start': '语音模式',
      'button.startAria': '开始语音模式',
      'button.startHint': '开始语音模式：直接说话，回复会自动朗读',
      'button.exit': '退出语音模式',
      'button.exitAria': '退出语音模式（{status}）',
      'button.sendFallback': '发送消息',
    
      'status.idle': '语音模式',
      'status.requesting': '正在打开麦克风',
      'status.listening': '正在聆听',
      'status.transcribing': '正在识别',
      'status.waiting': '等待回复',
      'status.reading': '正在朗读',
      'status.error': '需要处理',
    
      'popover.close': '关闭提示',
      'popover.retry': '重试',
      'popover.closeAria': '关闭语音模式提示',
    
      'setup.title': '准备语音模式',
      'setup.body': '语音模式需要语音输入和朗读服务。两项就绪后，点击语音按钮即可开始。',
      'setup.speech': '语音输入',
      'setup.read': '语音朗读',
      'setup.signIn': '登录 DeepSeek',
      'setup.openSpeech': '语音输入设置',
      'setup.openRead': '朗读设置',
      'setup.needPlugins': '请先在插件页启用语音输入和朗读插件。',
      'setup.signInHelp': '没有看到登录入口？请在模型设置中配置 DeepSeek API Key。',
      'setup.note': '录音仅用于本次转写且不保存，麦克风只在聆听时开启。识别与朗读可能由 DeepSeek 账号或 API Key 按量计费。',
      'setup.detail.ready': '已就绪',
      'setup.detail.connecting': '正在连接语音服务…',
      'setup.detail.missing': '未启用对应插件',
      'setup.detail.signIn': '需要登录 DeepSeek 账号或配置 API Key',
      'setup.detail.install': '需要下载本地识别模型',
      'setup.detail.preparing': '正在准备本地模型…',
      'setup.detail.failed': '识别模型准备失败',
      'setup.detail.unavailable': '服务暂不可用',
      'setup.detail.readUnavailable': '朗读服务暂不可用',
    
      'notice.empty': '没听清，请再说一次',
      'notice.noText': '这条回复没有可朗读的文字',
      'notice.readStopped': '朗读没有完成，可以重试',
    
      'error.title': '语音模式出了点问题',
      'error.retryRead': '重试朗读',
      'error.retrySend': '重试发送',
      'error.openSpeechSettings': '打开语音输入设置',
      'error.openReadSettings': '打开朗读设置',
      'error.micPermission': '麦克风权限未开启。请在系统设置中允许 DeepSeek Harness 使用麦克风，然后重试。',
      'error.micMissing': '没有找到可用的麦克风。请连接麦克风后重试。',
      'error.micUnavailable': '当前环境无法使用麦克风。',
      'error.micInterrupted': '麦克风连接中断了，请重试。',
      'error.recordingFailed': '录音失败，请重试。',
      'error.audioTooLarge': '这段录音超过了服务限制，请说得短一些。',
      'error.transcribeFailed': '语音识别失败：{message}',
      'error.sendFailed': '消息发送失败：{message}',
      'error.sessionGone': '当前对话已不可用，请返回聊天后重试。',
      'error.unknown': '出现了未知错误，请重试。',
    
      'failure.sign-in-required': '登录已失效，请重新登录 DeepSeek 账号',
      'failure.api-key-invalid': 'DeepSeek API Key 无效，请在模型设置中检查',
      'failure.rate-limited': '请求过于频繁，请稍后再试',
      'failure.quota-exceeded': 'DeepSeek 余额不足，请充值或在语音输入设置中改用本地识别',
      'failure.service-unavailable': '语音服务暂时不可用，请稍后再试',
      'failure.invalid-audio': '录音格式不受支持或超过时长限制',
      'failure.timeout': '语音识别超时，请重试',
      'failure.service-error': '语音识别出错，请重试',
    
      'readFailure.sign-in-required': '朗读需要登录 DeepSeek 账号或配置 API Key',
      'readFailure.api-key-invalid': 'DeepSeek API Key 无效，请在模型设置中更换',
      'readFailure.rate-limited': '语音合成请求过于频繁，可以重试朗读',
      'readFailure.quota-exceeded': 'DeepSeek 余额不足，无法继续朗读',
      'readFailure.service-unavailable': '语音合成服务暂时不可用，可以重试朗读',
      'readFailure.timeout': '语音合成超时，可以重试朗读',
      'readFailure.service-error': '语音合成出错，可以重试朗读',
      'readFailure.text-rejected': '这段回复内容无法朗读',
      'readFailure.generic': '朗读没有完成，可以重试',
    }
    
    const en = {
      'button.start': 'Voice mode',
      'button.startAria': 'Start voice mode',
      'button.startHint': 'Start voice mode: just speak; replies are read aloud',
      'button.exit': 'Exit voice mode',
      'button.exitAria': 'Exit voice mode ({status})',
      'button.sendFallback': 'Send message',
    
      'status.idle': 'Voice mode',
      'status.requesting': 'Opening the microphone',
      'status.listening': 'Listening',
      'status.transcribing': 'Transcribing',
      'status.waiting': 'Waiting for the reply',
      'status.reading': 'Reading aloud',
      'status.error': 'Needs attention',
    
      'popover.close': 'Dismiss',
      'popover.retry': 'Retry',
      'popover.closeAria': 'Dismiss the voice mode message',
    
      'setup.title': 'Set up voice mode',
      'setup.body': 'Voice mode uses Voice input and Read aloud. Select the voice button once both are ready.',
      'setup.speech': 'Voice input',
      'setup.read': 'Speech synthesis',
      'setup.signIn': 'Sign in to DeepSeek',
      'setup.openSpeech': 'Voice input settings',
      'setup.openRead': 'Read-aloud settings',
      'setup.needPlugins': 'Enable the Voice input and Read aloud plugins on the Plugins page first.',
      'setup.signInHelp': 'No sign-in entry? Configure a DeepSeek API key in model settings.',
      'setup.note': 'Recordings are used only for this transcription and are not saved; the microphone opens only while listening. Recognition and reading may be billed by usage to your DeepSeek account or API key.',
      'setup.detail.ready': 'Ready',
      'setup.detail.connecting': 'Connecting to the speech service…',
      'setup.detail.missing': 'The matching plugin is not enabled',
      'setup.detail.signIn': 'Sign in to DeepSeek or configure an API key',
      'setup.detail.install': 'Download the local recognition model',
      'setup.detail.preparing': 'Preparing the local model…',
      'setup.detail.failed': 'Recognition preparation failed',
      'setup.detail.unavailable': 'The service is unavailable right now',
      'setup.detail.readUnavailable': 'Speech synthesis is unavailable right now',
    
      'notice.empty': 'I did not catch that. Please say it again',
      'notice.noText': 'This reply has no text to read aloud',
      'notice.readStopped': 'Reading did not finish. You can retry',
    
      'error.title': 'Voice mode needs attention',
      'error.retryRead': 'Retry reading',
      'error.retrySend': 'Retry sending',
      'error.openSpeechSettings': 'Open voice input settings',
      'error.openReadSettings': 'Open read-aloud settings',
      'error.micPermission': 'Microphone access is off. Allow DeepSeek Harness to use the microphone in system settings, then retry.',
      'error.micMissing': 'No microphone was found. Connect one and retry.',
      'error.micUnavailable': 'This environment cannot use a microphone.',
      'error.micInterrupted': 'The microphone was disconnected. Please retry.',
      'error.recordingFailed': 'Recording failed. Please retry.',
      'error.audioTooLarge': 'The recording exceeded the service limit. Try a shorter message.',
      'error.transcribeFailed': 'Speech recognition failed: {message}',
      'error.sendFailed': 'The message could not be sent: {message}',
      'error.sessionGone': 'This conversation is no longer available. Return to chat and try again.',
      'error.unknown': 'Something unexpected happened. Please retry.',
    
      'failure.sign-in-required': 'Your sign-in expired. Sign in to DeepSeek again',
      'failure.api-key-invalid': 'The DeepSeek API key is invalid. Check it in model settings',
      'failure.rate-limited': 'Too many requests. Please try again in a moment',
      'failure.quota-exceeded': 'Your DeepSeek balance is too low. Top up or switch to local recognition in voice input settings',
      'failure.service-unavailable': 'The speech service is unavailable right now. Try again later',
      'failure.invalid-audio': 'The recording format is unsupported or too long',
      'failure.timeout': 'Speech recognition timed out. Please retry',
      'failure.service-error': 'Speech recognition failed. Please retry',
    
      'readFailure.sign-in-required': 'Reading aloud needs a DeepSeek account sign-in or API key',
      'readFailure.api-key-invalid': 'The DeepSeek API key is invalid. Replace it in model settings',
      'readFailure.rate-limited': 'Too many speech synthesis requests. You can retry reading',
      'readFailure.quota-exceeded': 'Your DeepSeek balance is too low to continue reading',
      'readFailure.service-unavailable': 'Speech synthesis is unavailable right now. You can retry reading',
      'readFailure.timeout': 'Speech synthesis timed out. You can retry reading',
      'readFailure.service-error': 'Speech synthesis failed. You can retry reading',
      'readFailure.text-rejected': 'This reply cannot be read aloud',
      'readFailure.generic': 'Reading did not finish. You can retry',
    }
    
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
    
    /** Client entry: registers dictionaries, composer voice control and orchestration. */
    
    function createPlugin(React) {
      return {
        inject: ['remote', 'slots', 'locale', 'sessions', 'uiConversation'],
        apply: function (ctx) {
          ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }) }, 'voice-mode: dictionaries')
          var controller = createVoiceModeController(ctx)
          ctx.effect(function () { return function () { controller.dispose() } }, 'voice-mode: controller')
    
          ctx.inject(['remote', 'remote:speech'], function (scope) {
            controller.attachSpeech(scope.remote.speech)
            scope.effect(function () { return function () { controller.detachSpeech() } }, 'voice-mode: speech remote')
          })
          ctx.inject(['remote', 'remote:readAloud'], function (scope) {
            controller.attachRead(scope.remote.readAloud)
            scope.effect(function () { return function () { controller.detachRead() } }, 'voice-mode: read-aloud remote')
          })
          ctx.inject(['pluginNavigation'], function (scope) {
            controller.setNavigation(true)
            scope.effect(function () { return function () { controller.setNavigation(false) } }, 'voice-mode: plugin navigation presence')
          })
          ctx.inject(['accountSignIn'], function (scope) {
            controller.setAccountSignIn(true)
            scope.effect(function () { return function () { controller.setAccountSignIn(false) } }, 'voice-mode: account sign-in presence')
          })
    
          var ui = createVoiceModeUi(React, controller)
          ctx.slots.inject('conversation.input.right', function () {
            return ctx.slots.register({
              name: 'conversation.input.right', id: 'voice-mode', order: 20, locale: NS,
            }, ui.VoiceModeControl)
          })
        },
      }
    }
    return createPlugin(React);
  },
});
