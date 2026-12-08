package expo.modules.autofillcommit

import android.os.Build
import android.view.autofill.AutofillManager
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Encerra a sessão de autofill do Android (Samsung Pass, Google etc.).
 *
 * Sem isso, a sessão aberta na tela de login só é confirmada quando a
 * Activity pausa — por exemplo ao abrir o seletor de fotos do Perfil —
 * e é aí que aparece o "Salvar senha?". Chamando commit() logo após o
 * login, o pedido para salvar acontece na hora certa.
 */
class AutofillCommitModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AutofillCommit")

    AsyncFunction("commit") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        return@AsyncFunction false
      }
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      val manager = activity.getSystemService(AutofillManager::class.java)
        ?: return@AsyncFunction false
      manager.commit()
      true
    }.runOnQueue(Queues.MAIN)
  }
}
