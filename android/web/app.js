// Carregado antes do jogo, só no app Android (ver a tarefa prepararJogo em app/build.gradle).
(() => {
  const app = window.BiotesteApp;

  // O WebView do Android não tem voz sintetizada; repassa para a voz do sistema.
  if (app && !window.speechSynthesis) {
    window.SpeechSynthesisUtterance = function (texto) { this.text = texto; this.rate = 1; this.pitch = 1; };
    window.speechSynthesis = {
      speak: u => { if (!document.hidden) app.falar(String(u.text), u.rate, u.pitch); },
      cancel: () => app.calar(),
      getVoices: () => []
    };
  }

  // Silêncio quando o app sai da tela: os cronômetros do jogo continuam e poderiam tocar a sirene.
  const Base = window.AudioContext, contextos = [], tocando = new Set();
  if (Base) {
    window.AudioContext = class extends Base {
      constructor(...a) { super(...a); contextos.push(this); }
      resume() { return document.hidden ? Promise.resolve() : super.resume(); }
    };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (document.hidden) return Promise.reject(new DOMException('app em segundo plano', 'NotAllowedError'));
    tocando.add(this);
    return play.call(this);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      contextos.forEach(c => c.state === 'running' && c.suspend());
      tocando.forEach(m => m.pause());
      tocando.clear();
      if (app) app.calar();
    } else contextos.forEach(c => c.state === 'suspended' && c.resume());
  });

  // O Google Play exige a política de privacidade acessível dentro do app.
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button');
    b.textContent = 'Sobre e privacidade';
    b.style.cssText = 'display:block;margin:0 auto;padding:16px 20px;min-height:48px;border:0;background:none;color:inherit;font-size:14px;text-decoration:underline';
    b.addEventListener('click', () => app && app.sobre());
    document.body.append(b);
  });
})();
