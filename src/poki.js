// Poki SDK (https://developers.poki.com/guide/sdk-html5). With the SDK blocked, offline or slow, the game plays on without it.
// There are no ads: the game never asks for a commercialBreak or a rewardedBreak.
let on = false, playing = false;
const ready = (async () => { try { await window.PokiSDK.init(); on = true; } catch { console.info('Playing without the Poki SDK'); } })();
const send = (name, ...args) => ready.then(() => { if (on) try { window.PokiSDK[name](...args); } catch (e) { console.warn(e); } });
export const poki = {
  loaded() { send('gameLoadingFinished'); },
  play() { if (!playing) { playing = true; send('gameplayStart'); } },      // never the same event twice in a row
  stop() { if (playing) { playing = false; send('gameplayStop'); } },
  // where players get to: every level, 1 to 50, when it is opened and when it stands. Levels of a finished room count apart, as 'replay'
  level(n, again, what) { send('measure', again ? 'replay' : 'level', String(n + 1), what); },
  // where Poki's own button lies on the left edge on phones: so many points from the top (movePill takes a percentage of the height and points on top of that)
  logo(y) { send('movePill', 0, y); },
};
