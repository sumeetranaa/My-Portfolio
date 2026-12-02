(function () {
'use strict';
class Component extends DCLogic {
  state = { x: 0, sel: 5, mode: 'light', sp: 'sp' };
  renderVals() {
    const st = this.state, v = {};
    const PAL = [["Blue", 50, "#EEF6FF"], ["Blue", 100, "#DBEBFF"], ["Blue", 200, "#BCDBFF"], ["Blue", 300, "#75B3FC"], ["Blue", 400, "#3D91EC"], ["Blue", 500, "#0073D4"], ["Blue", 600, "#0061B4"], ["Blue", 700, "#004F94"], ["Blue", 800, "#00386C"], ["Blue", 900, "#002449"], ["Blue", 950, "#001937"], ["Green", 50, "#EDF9EF"], ["Green", 100, "#D8F1DC"], ["Green", 200, "#B7E5BF"], ["Green", 300, "#7CC38B"], ["Green", 400, "#41A15C"], ["Green", 500, "#00853B"], ["Green", 600, "#007031"], ["Green", 700, "#005C27"], ["Green", 800, "#00451B"], ["Green", 900, "#002D0F"], ["Green", 950, "#002109"], ["Amber", 50, "#FAF4EB"], ["Amber", 100, "#F4E8D4"], ["Amber", 200, "#EBD4AF"], ["Amber", 300, "#CBAA72"], ["Amber", 400, "#B2883B"], ["Amber", 500, "#976B00"], ["Amber", 600, "#805A00"], ["Amber", 700, "#694900"], ["Amber", 800, "#4B3300"], ["Amber", 900, "#322000"], ["Amber", 950, "#241700"], ["Red", 50, "#FFF2F0"], ["Red", 100, "#FFE2DE"], ["Red", 200, "#FFC8C1"], ["Red", 300, "#F48F84"], ["Red", 400, "#E5685D"], ["Red", 500, "#CB443D"], ["Red", 600, "#B0332E"], ["Red", 700, "#932622"], ["Red", 800, "#691211"], ["Red", 900, "#470808"], ["Red", 950, "#350505"], ["Neutral", 50, "#F4F5F6"], ["Neutral", 100, "#E8EAEB"], ["Neutral", 200, "#D6D8DA"], ["Neutral", 300, "#ADB0B3"], ["Neutral", 400, "#8C8F92"], ["Neutral", 500, "#717376"], ["Neutral", 600, "#5E6164"], ["Neutral", 700, "#4C4F52"], ["Neutral", 750, "#414447"], ["Neutral", 800, "#36383B"], ["Neutral", 850, "#2C2E31"], ["Neutral", 900, "#222427"], ["Neutral", 950, "#181A1C"]], SEM = {"bgDef": ["#FFFFFF", "#181A1C"], "bgRaised": ["#FFFFFF", "#222427"], "t1": ["#181A1C", "#FFFFFF"], "t2": ["#4C4F52", "#D6D8DA"], "t3": ["#5E6164", "#ADB0B3"], "okS": ["#EDF9EF", "#002109"], "okI": ["#007031", "#7CC38B"], "wnS": ["#FAF4EB", "#241700"], "wnI": ["#805A00", "#CBAA72"], "erS": ["#FFF2F0", "#350505"], "erI": ["#B0332E", "#F48F84"], "inS": ["#EEF6FF", "#001937"], "inI": ["#0061B4", "#75B3FC"], "brand": ["#0073D4", "#3D91EC"], "line": ["#E8EAEB", "#2C2E31"]};
    const lum = (h) => { const c = [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255).map(x => x <= .04045 ? x/12.92 : Math.pow((x+.055)/1.055, 2.4)); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
    const sel = PAL[st.sel], L = lum(sel[2]);
    v.rdName = sel[0] + ' / ' + sel[1]; v.rdHex = sel[2];
    v.rdCon = 'Color/' + sel[0] + '/' + sel[1];
    PAL.forEach((p, k) => { v['sw'+k] = () => this.setState({ sel: k }); v['swc'+k] = st.sel === k ? 'on' : ''; });
    const mi = st.mode === 'dark' ? 1 : 0;
    Object.keys(SEM).forEach(k => { v['c_'+k] = SEM[k][mi]; });
    const AL = { al1: ['Color/White', 'Color/Neutral/900'], al2: ['Color/Neutral/950', 'Color/White'], al3: ['Color/Green/600', 'Color/Green/300'] };
    Object.keys(AL).forEach(k => { v[k] = AL[k][mi]; });
    v.lightC = st.mode === 'light' ? 'on' : ''; v.darkC = st.mode === 'dark' ? 'on' : '';
    v.goLight = () => this.setState({ mode: 'light' }); v.goDark = () => this.setState({ mode: 'dark' });
    v.isSp = st.sp === 'sp'; v.isSz = st.sp === 'sz'; v.spA = st.sp === 'sp' ? 'on' : ''; v.szA = st.sp === 'sz' ? 'on' : '';
    v.goSp = () => this.setState({ sp: 'sp' }); v.goSz = () => this.setState({ sp: 'sz' });
    return v;
  }
}
DC.mount(Component);
})();
