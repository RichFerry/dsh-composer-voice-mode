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
