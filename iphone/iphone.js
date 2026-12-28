// Ajustes que só o iPhone e o iPad precisam. Carregado antes do jogo; nos outros aparelhos não faz nada.
(() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!ios) return;
  // No app da App Store (pasta ios), a vibração funciona e não há o que instalar.
  const app = !!(window.webkit && webkit.messageHandlers && webkit.messageHandlers.vibrar);

  // Campos com letra menor que 16px fazem o Safari dar zoom na tela. O Safari também não tem vibração.
  const css = document.createElement('style');
  css.textContent = `html{-webkit-text-size-adjust:100%}
button{touch-action:manipulation}
select,input,textarea{font-size:16px!important}
${app ? '' : '#set-vib{display:none}'}
@media(max-width:350px){.top h1{font-size:17px}.pchip .xpb{display:none}}
.iosinst{display:flex;gap:8px;align-items:center;background:var(--warnbg);padding:8px 8px 8px 16px;font-size:14px;line-height:1.4}
.iosinst p{margin:0;flex:1}
.iosinst button{flex:none;width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px}`;
  document.head.append(css);

  // Sem isto, a chave de silencioso cala a sirene e o monitor.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  // O iOS interrompe o som quando o app sai da tela e nem sempre o retoma sozinho.
  const contextos = [];
  const Base = window.AudioContext || window.webkitAudioContext;
  if (Base) window.AudioContext = class extends Base {
    constructor(...a) { super(...a); contextos.push(this); }
  };
  const retomar = () => contextos.forEach(c => { if (c.state !== 'running') c.resume().catch(() => {}); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return retomar();
    contextos.forEach(c => { if (c.state === 'running') c.suspend().catch(() => {}); });
    if (window.speechSynthesis) speechSynthesis.cancel();
  });

  // O iOS só deixa tocar fora de um toque o áudio que já tocou durante um toque. O alerta de prazo
  // dispara pelo cronômetro, então toca mudo na criação, que o jogo faz no primeiro toque.
  const AudioBase = window.Audio;
  window.Audio = function (src) {
    const a = new AudioBase(src);
    a.muted = true;
    const pronto = () => { a.pause(); a.currentTime = 0; a.muted = false; };
    a.play().then(pronto, pronto);
    return a;
  };

  // A voz do paciente tem a mesma regra.
  let voz = false;
  document.addEventListener('click', () => {
    retomar();
    if (voz || !window.speechSynthesis) return;
    voz = true;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  }, true);

  // Abre sem internet depois da primeira visita.
  if (!app && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // No Safari, ensina a instalar. O app instalado guarda o progresso separado do Safari.
  const instalado = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  let visto = false;
  try { visto = !!localStorage.getItem('bioteste-iphone-dica'); } catch (e) {}
  if (app || instalado || visto) return;
  document.addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div');
    d.className = 'iosinst';
    d.innerHTML = '<p><b>Instale no iPhone:</b> toque em Compartilhar e em “Adicionar à Tela de Início”. ' +
      'Instale antes de jogar, porque o progresso do app começa do zero.</p><button aria-label="Fechar aviso">×</button>';
    d.querySelector('button').addEventListener('click', () => {
      d.remove();
      try { localStorage.setItem('bioteste-iphone-dica', '1'); } catch (e) {}
    });
    document.querySelector('.top').after(d);
  });
})();
