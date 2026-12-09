(function () {
'use strict';
var deckApi = DCDeck(13);
class Component extends DCLogic {
  state = { i: 0, ft: 'after', rt: 'after', trk: 'up', sx: 'f' };
  renderVals() {
    const n = 13, st = this.state, i = st.i;
    const go = (k) => () => this.setState({ i: Math.max(0, Math.min(n - 1, k)) });
    const v = {
      pos: '-' + (i * 100 / n) + '%',
      counter: String(i + 1).padStart(2, '0') + ' / ' + String(n),
      prevCls: i === 0 ? 'off' : '',
      nextCls: i === n - 1 ? 'off' : '',
      prevDis: i === 0 ? 'true' : 'false',
      nextDis: i === n - 1 ? 'true' : 'false',
      goPrev: go(i - 1),
      goNext: go(i + 1)
    };
    for (let k = 0; k < n; k++) {
      v['a' + k] = k === i ? 'on' : '';
      v['c' + k] = k === i ? 'step' : 'false';
      v['d' + k] = k === i ? 'on' : (k < i ? 'done' : '');
      v['g' + k] = go(k);
    }
    ['ft', 'rt'].forEach((key) => {
      const cur = st[key];
      [['B', 'before'], ['A', 'after'], ['R', 'rej']].forEach(([c, name]) => {
        v[key + c] = cur === name ? 'show' : '';
        v[key + c + 'c'] = cur === name ? 'on' : '';
        v[key + 'Is' + c] = cur === name;
        v['go' + key + c] = () => this.setState({ [key]: name });
      });
    });
    v.ftMode = st.ft === 'before' ? 'is-b' : 'is-a';
    v.rtMode = st.rt === 'before' ? 'is-b' : 'is-a';
    v.sxFc = st.sx === 'f' ? 'on' : '';
    v.sxRc = st.sx === 'r' ? 'on' : '';
    v.sxIsF = st.sx === 'f';
    v.sxIsR = st.sx === 'r';
    v.goSxF = () => this.setState({ sx: 'f' });
    v.goSxR = () => this.setState({ sx: 'r' });
    v.trUp = st.trk === 'up' ? 'show' : '';
    v.trRp = st.trk === 'rec' ? 'show' : '';
    v.trU = st.trk === 'up' ? 'show' : '';
    v.trR = st.trk === 'rec' ? 'show' : '';
    v.trUc = st.trk === 'up' ? 'on' : '';
    v.trRc = st.trk === 'rec' ? 'on' : '';
    v.goTrU = () => this.setState({ trk: 'up' });
    v.goTrR = () => this.setState({ trk: 'rec' });
    return v;
  }
}
var h = DC.mount(Component, { init: deckApi.init, after: deckApi.after, onKey: deckApi.onKey });
deckApi.ready(h);
})();
