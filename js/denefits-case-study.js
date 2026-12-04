(function () {
'use strict';
var deckApi = DCDeck(12);
class Component extends DCLogic {
  state = { i: 0, rule: 1, rec: false, sel: 5, mode: 'light', sp: 'sp', wf: 3, ap: 'ok', vc: 1, vl: 1, bt: 0, bc: 0, bs: 0, bz: 1, bi: 0, bio: false, bli: true, bri: false, bth: 'light' };
  renderVals() {
    const n = 12, st = this.state, i = st.i;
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
    v.goSp = () => this.setState({ sp: 'sp' }); v.goSz = () => this.setState({ sp: 'sz' });    const BR = ["Primary/Brand/Default #0073d4|#3d91ec~~1~#ffffff|#181a1c~~0", "Primary/Brand/Hover #0061b4|#75b3fc~~1~#ffffff|#181a1c~~0", "Primary/Brand/Pressed #004f94|#bcdbff~~1~#ffffff|#181a1c~~0", "Primary/Brand/Focus #0073d4|#3d91ec~~1~#ffffff|#181a1c~#0061b4|#75b3fc~2", "Primary/Brand/Disabled #d6d8da|#36383b~~1~#8c8f92|#5e6164~~0", "Primary/Neutral/Default #222427|#f4f5f6~~1~#ffffff|#181a1c~~0", "Primary/Neutral/Hover #36383b|#d6d8da~~1~#ffffff|#181a1c~~0", "Primary/Neutral/Pressed #4c4f52|#adb0b3~~1~#ffffff|#181a1c~~0", "Primary/Neutral/Focus #222427|#f4f5f6~~1~#ffffff|#181a1c~#0061b4|#75b3fc~2", "Primary/Neutral/Disabled #d6d8da|#36383b~~1~#8c8f92|#5e6164~~0", "Primary/Inverse/Default #ffffff|#222427~~1~#181a1c|#f4f5f6~~0", "Primary/Inverse/Hover #e8eaeb|#36383b~~1~#181a1c|#f4f5f6~~0", "Primary/Inverse/Pressed #d6d8da|#4c4f52~~1~#181a1c|#f4f5f6~~0", "Primary/Inverse/Focus #ffffff|#222427~~1~#181a1c|#f4f5f6~#ffffff|#181a1c~2", "Primary/Inverse/Disabled #d6d8da|#36383b~~1~#8c8f92|#5e6164~~0", "Primary/Danger/Default #cb443d|#e5685d~~1~#ffffff|#181a1c~~0", "Primary/Danger/Hover #b0332e|#f48f84~~1~#ffffff|#181a1c~~0", "Primary/Danger/Pressed #932622|#ffc8c1~~1~#ffffff|#181a1c~~0", "Primary/Danger/Focus #cb443d|#e5685d~~1~#ffffff|#181a1c~#0061b4|#75b3fc~2", "Primary/Danger/Disabled #d6d8da|#36383b~~1~#8c8f92|#5e6164~~0", "Secondary/Brand/Default #ffffff|#222427~#0073d4|#3d91ec~1~#0061b4|#75b3fc~~0", "Secondary/Brand/Hover #f4f5f6|#2c2e31~#0073d4|#3d91ec~1~#0061b4|#75b3fc~~0", "Secondary/Brand/Pressed #e8eaeb|#36383b~#0073d4|#3d91ec~1~#0061b4|#75b3fc~~0", "Secondary/Brand/Focus #ffffff|#222427~#0073d4|#3d91ec~1~#0061b4|#75b3fc~#0061b4|#75b3fc~2", "Secondary/Brand/Disabled #ffffff|#222427~#d6d8da|#36383b~1~#8c8f92|#5e6164~~0", "Secondary/Neutral/Default #ffffff|#222427~#717376|#8c8f92~1~#222427|#f4f5f6~~0", "Secondary/Neutral/Hover #f4f5f6|#2c2e31~#717376|#8c8f92~1~#222427|#f4f5f6~~0", "Secondary/Neutral/Pressed #e8eaeb|#36383b~#717376|#8c8f92~1~#222427|#f4f5f6~~0", "Secondary/Neutral/Focus #ffffff|#222427~#717376|#8c8f92~1~#222427|#f4f5f6~#0061b4|#75b3fc~2", "Secondary/Neutral/Disabled #ffffff|#222427~#d6d8da|#36383b~1~#8c8f92|#5e6164~~0", "Secondary/Inverse/Default ~#ffffff|#181a1c~1~#ffffff|#181a1c~~0", "Secondary/Inverse/Hover #ffffff|#000000~#ffffff|#181a1c~1~#ffffff|#181a1c~~0", "Secondary/Inverse/Pressed #ffffff|#000000~#ffffff|#181a1c~1~#ffffff|#181a1c~~0", "Secondary/Inverse/Focus ~#ffffff|#181a1c~1~#ffffff|#181a1c~#ffffff|#181a1c~2", "Secondary/Inverse/Disabled ~#d6d8da|#36383b~1~#8c8f92|#5e6164~~0", "Secondary/Danger/Default #ffffff|#222427~#cb443d|#e5685d~1~#b0332e|#f48f84~~0", "Secondary/Danger/Hover #f4f5f6|#2c2e31~#cb443d|#e5685d~1~#b0332e|#f48f84~~0", "Secondary/Danger/Pressed #e8eaeb|#36383b~#cb443d|#e5685d~1~#b0332e|#f48f84~~0", "Secondary/Danger/Focus #ffffff|#222427~#cb443d|#e5685d~1~#b0332e|#f48f84~#0061b4|#75b3fc~2", "Secondary/Danger/Disabled #ffffff|#222427~#d6d8da|#36383b~1~#8c8f92|#5e6164~~0", "Tertiary/Brand/Default ~~1~#0061b4|#75b3fc~~0", "Tertiary/Brand/Hover #f4f5f6|#2c2e31~~1~#0061b4|#75b3fc~~0", "Tertiary/Brand/Pressed #e8eaeb|#36383b~~1~#0061b4|#75b3fc~~0", "Tertiary/Brand/Focus ~~1~#0061b4|#75b3fc~#0061b4|#75b3fc~2", "Tertiary/Brand/Disabled ~~1~#8c8f92|#5e6164~~0", "Tertiary/Neutral/Default ~~1~#222427|#f4f5f6~~0", "Tertiary/Neutral/Hover #f4f5f6|#2c2e31~~1~#222427|#f4f5f6~~0", "Tertiary/Neutral/Pressed #e8eaeb|#36383b~~1~#222427|#f4f5f6~~0", "Tertiary/Neutral/Focus ~~1~#222427|#f4f5f6~#0061b4|#75b3fc~2", "Tertiary/Neutral/Disabled ~~1~#8c8f92|#5e6164~~0", "Tertiary/Inverse/Default ~~1~#ffffff|#181a1c~~0", "Tertiary/Inverse/Hover #ffffff|#000000~~1~#ffffff|#181a1c~~0", "Tertiary/Inverse/Pressed #ffffff|#000000~~1~#ffffff|#181a1c~~0", "Tertiary/Inverse/Focus ~~1~#ffffff|#181a1c~#ffffff|#181a1c~2", "Tertiary/Inverse/Disabled ~~1~#8c8f92|#5e6164~~0", "Tertiary/Danger/Default ~~1~#b0332e|#f48f84~~0", "Tertiary/Danger/Hover #f4f5f6|#2c2e31~~1~#b0332e|#f48f84~~0", "Tertiary/Danger/Pressed #e8eaeb|#36383b~~1~#b0332e|#f48f84~~0", "Tertiary/Danger/Focus ~~1~#b0332e|#f48f84~#0061b4|#75b3fc~2", "Tertiary/Danger/Disabled ~~1~#8c8f92|#5e6164~~0"], ICN = {"Check": "M20 6 9 17l-5-5", "Plus": "M5 12h14M12 5v14", "Download": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3", "Send": "M22 2l-7 20-4-9-9-4zM22 2L11 13", "ChevronRight": "M9 18l6-6-6-6"}, ICK = ["Check", "Plus", "Download", "Send"];
    const BSZ = [{n:'Small',h:32,px:12,gap:8,fs:14,lh:20,ic:16,sw:1.5},{n:'Medium',h:44,px:16,gap:8,fs:14,lh:20,ic:20,sw:1.5},{n:'Large',h:56,px:24,gap:12,fs:16,lh:24,ic:24,sw:2}];
    const BT = ['Primary','Secondary','Tertiary'], BCO = ['Brand','Neutral','Inverse','Danger'], BST = ['Default','Hover','Pressed','Focus','Disabled'];
    const row = {}; BR.forEach(l => { const i = l.indexOf(' '); row[l.slice(0, i)] = l.slice(i + 1).split('~'); });
    const dk = st.bth === 'dark';
    const tone = (p) => { if (!p) return ''; const q = p.split('|'); return dk ? (q[1] || q[0]) : q[0]; };
    const r = row[BT[st.bt] + '/' + BCO[st.bc] + '/' + BST[st.bs]], z = BSZ[st.bz];
    const bg = tone(r[0]), bd = tone(r[1]), ink = tone(r[3]), ring = tone(r[4]);
    const inv = st.bc === 2;
    const stage = dk ? (inv ? '#F4F5F6' : '#181A1C') : (inv ? '#181A1C' : '#FFFFFF');
    v.bStage = stage;
    v.bBg = bg || 'transparent'; v.bBd = bd || 'transparent'; v.bBw = bd ? r[2] : 0; v.bInk = ink;
    v.bH = z.h; v.bPx = st.bio ? 0 : z.px; v.bGap = z.gap; v.bFs = z.fs; v.bLh = z.lh; v.bIc = z.ic; v.bSw = z.sw * 24 / z.ic;
    v.bW = st.bio ? z.h + 'px' : 'auto';
    v.bShadow = ring && +r[5] ? '0 0 0 2px ' + stage + ', 0 0 0 ' + (2 + +r[5]) + 'px ' + ring : 'none';
    v.showL = st.bio ? true : st.bli; v.showR = st.bio ? false : st.bri; v.showT = !st.bio;
    v.icL = ICN[ICK[st.bi]];
    v.bTitle = BT[st.bt] + ' / ' + BCO[st.bc] + ' / ' + BST[st.bs] + ' · ' + z.n;
    v.bSpec = 'Fill ' + (tone(r[0]) || 'none') + ' · Label ' + ink + ' · Border ' + (bd ? r[2] + 'px ' + bd : 'none') + ' · Height ' + z.h + 'px' + (ring && +r[5] ? ' · Ring ' + ring : '') + (z.h < 44 ? ' · Hit area 44px' : '');
    BT.forEach((_, k) => { v['bT' + (k + 1) + 'c'] = st.bt === k ? 'on' : ''; v['goBT' + (k + 1)] = () => this.setState({ bt: k }); });
    BCO.forEach((_, k) => { v['bC' + (k + 1) + 'c'] = st.bc === k ? 'on' : ''; v['goBC' + (k + 1)] = () => this.setState({ bc: k }); });
    BST.forEach((_, k) => { v['bS' + (k + 1) + 'c'] = st.bs === k ? 'on' : ''; v['goBS' + (k + 1)] = () => this.setState({ bs: k }); });
    BSZ.forEach((_, k) => { v['bZ' + (k + 1) + 'c'] = st.bz === k ? 'on' : ''; v['goBZ' + (k + 1)] = () => this.setState({ bz: k }); });
    ICK.forEach((_, k) => { v['bI' + (k + 1) + 'c'] = st.bi === k ? 'on' : ''; v['goBI' + (k + 1)] = () => this.setState({ bi: k }); });
    v.bIOc = st.bio ? 'on' : ''; v.bLIc = (st.bio || st.bli) ? 'on' : ''; v.bRIc = (!st.bio && st.bri) ? 'on' : '';
    v.bLIdis = st.bio ? 'dis' : ''; v.bRIdis = st.bio ? 'dis' : '';
    v.goBIO = () => this.setState({ bio: !st.bio }); v.goBLI = () => this.setState({ bli: !st.bli }); v.goBRI = () => this.setState({ bri: !st.bri });
    v.bLiC = dk ? '' : 'on'; v.bDkC = dk ? 'on' : '';
    v.goBLight = () => this.setState({ bth: 'light' }); v.goBDark = () => this.setState({ bth: 'dark' });
    /* workflow */
    const WT = [["Me \u00b7 set the requirements", "Before the agent touches anything, I give it the context, the requirements and the checks that stage must pass."], ["Claude \u00b7 research and propose", "Claude audits the file, researches the standards cited and proposes one section: its tokens, structure and names."], ["Me \u00b7 review and decide", "Nothing is declared without my sign-off. I approve, ask for changes or reject. On button states I redirected the agent more than once."], ["Claude \u00b7 build in Figma", "Once a section is approved, Claude declares the variables, styles and component variants through Figma MCP. 551 variants came out of this loop."], ["Claude \u00b7 validate and report", "Claude measures the build against the standard and reports every failure. It revises until the checks pass, not until it looks right."]];
    for (let k = 1; k <= 5; k++) { v['wf' + k + 'c'] = st.wf === k ? 'on' : ''; v['goWf' + k] = () => this.setState({ wf: k }); }
    v.wfTitle = WT[st.wf - 1][0]; v.wfText = WT[st.wf - 1][1];
    /* rules */
    for (let k = 1; k <= 5; k++) v['isRu' + k] = st.rule === k;
    v.apOkC = st.ap === 'ok' ? 'on' : ''; v.apChgC = st.ap === 'chg' ? 'on' : '';
    v.apBuildCls = st.ap === 'ok' ? 'on' : ''; v.apPropCls = st.ap === 'chg' ? 'on' : '';
    v.apOut = st.ap === 'ok' ? 'Claude builds the section.' : 'Claude re-analyzes and proposes again. Nothing is built.';
    v.goApOk = () => this.setState({ ap: 'ok' }); v.goApChg = () => this.setState({ ap: 'chg' });
    const VC = [['Primitive', [['Color', 75], ['Type', 28], ['Space', 8], ['Size', 7], ['Radius', 6], ['Z-Index', 6], ['Stroke', 3]]], ['Semantic A · Color', [['Status', 15], ['Text', 11], ['Background', 10], ['Action', 10], ['Border', 8], ['Icon', 7], ['Shadow', 3]]], ['Semantic B · Dimension', [['Type', 52], ['Space', 17], ['Size', 8], ['Radius', 6], ['Border', 2], ['Icon', 2], ['Layout', 1]]]];
    const cur = VC[st.vc - 1], mx = cur[1][0][1];
    v.vcName = cur[0];
    v.vgHtml = cur[1].map(g => '<div><div style="display:flex;justify-content:space-between;font-size:14px"><span>' + g[0] + '</span><b>' + g[1] + '</b></div><div class="vgb"><i style="width:' + (g[1] * 100 / mx) + '%"></i></div></div>').join('');
    for (let k = 1; k <= 3; k++) v['isRu4Vc' + k] = st.rule === 4 && st.vc === k;
    for (let k = 1; k <= 3; k++) { v['vc' + k + 'c'] = st.vc === k ? 'on' : ''; v['goVc' + k] = () => this.setState({ vc: k }); }
    for (let k = 1; k <= 4; k++) v['vl' + k + 'c'] = st.vl === k ? 'on' : '';
    v.stepVl = () => this.setState({ vl: st.vl % 4 + 1 });
    v.vlLabel = 'Step through the loop · ' + st.vl + ' of 4';

    const rx = [
      'Four layers. Change a value in one place and everything above follows.',
      'I approve the direction. A section is complete only when it passes the gates I set.',
      'The file reads in the order the system was built.',
      'Three collections, mapped onto the four layers.',
      'Build, measure, report, revise, until it passes.'
    ];
    const ev = [
      'Adopted from Figma\'s own documentation, unchanged.',
      'I redirected the agent several times on button states, and every correction went back through this gate.',
      'Redefined more than twice, each time because the previous shape caused a problem in the next phase.',
      'From four collections, to two, to three, as light and dark and mobile and desktop modes arrived.',
      'A certified button shipped with an icon toggle wired to nothing, which is why I would re-audit after every component ships.'
    ];
    const cl = [
      'Binds components to semantic tokens only. 65 of 65 button tokens resolve through the semantic layer, 0 raw values.',
      'Builds the approved section, checks every gate and reports failures to me. I redirect the next pass.',
      'Builds one band at a time, foundations before components.',
      'Declares the variables into these three collections, through Figma MCP.',
      'Measures every build against the standard and reports each failure before revising.'
    ];
    v.claudeText = cl[st.rule - 1];
    v.evoText = ev[st.rule - 1];
    for (let k = 1; k <= 5; k++) { v['ru' + k + 'c'] = st.rule === k ? 'on' : ''; v['goRu' + k] = () => this.setState({ rule: k }); }
    v.recCls = st.rec ? 'rc' : '';
    v.recLabel = st.rec ? 'Reset' : 'Repoint the primitive';
    v.ex1 = st.rec ? 'Repointed value' : 'Brand blue';
    v.flipRec = () => this.setState({ rec: !st.rec });
    return v;
  }
}
var h = DC.mount(Component, { init: deckApi.init, after: deckApi.after, onKey: deckApi.onKey });
deckApi.ready(h);
})();
