(function () {
'use strict';
class Component extends DCLogic {
  state = { x: 0, scr: 'f', ba: 'a' };
  renderVals() {
    const st = this.state, v = {};
    const f = st.scr === 'f', a = st.ba === 'a';
    v.isF = f; v.isR = !f; v.isFB = f && !a; v.isFA = f && a; v.isRB = !f && !a; v.isRA = !f && a;
    v.fC = f ? 'on' : ''; v.rC = f ? '' : 'on'; v.bC = a ? '' : 'on'; v.aC = a ? 'on' : '';
    v.goF = () => this.setState({ scr: 'f' }); v.goR = () => this.setState({ scr: 'r' });
    v.goB = () => this.setState({ ba: 'b' }); v.goA = () => this.setState({ ba: 'a' });
    v.scrNote = f ? '6 of 8 pointed to the live payback feed as what made them comfortable funding a first contract.' : '8 of 8 found their next payment (4 of 8 before). 7 of 8 read the portfolio trend line at a glance (3 of 8 before).';
    return v;
  }
}
DC.mount(Component);
})();
