// ==UserScript==
// @name        Gmail Dracula Theme
// @description Official Dracula color theme for Gmail in Safari (macOS & iOS)
// @version     1.0.0
// @match       https://mail.google.com/*
// @match       https://ogs.google.com/u/*/widget/app*
// @match       https://ogs.google.com/u/*/widget/account*
// @run-at      document-start
// @inject-into content
// @grant       GM.addStyle
// ==/UserScript==

/*
 * Gmail Dracula Theme
 *
 * Palette: Official Dracula Theme (https://github.com/dracula/dracula-theme, MIT License)
 * Base desktop Gmail selectors adapted from Catppuccin Userstyles
 * (https://github.com/catppuccin/userstyles/tree/main/styles/gmail, MIT License),
 * extended for Gmail's Light theme base and iOS Safari mobile web Gmail.
 */

(() => {
  'use strict';

  const css = `
:root {
  color-scheme: dark;

  /* Official Dracula Palette */
  --dracula-bg: #282a36;
  --dracula-bg-darker: #21222c;
  --dracula-surface: #343746;
  --dracula-current: #44475a;
  --dracula-fg: #f8f8f2;
  --dracula-subtext: #bdbfc9;
  --dracula-comment: #6272a4;
  --dracula-cyan: #8be9fd;
  --dracula-green: #50fa7b;
  --dracula-orange: #ffb86c;
  --dracula-pink: #ff79c6;
  --dracula-purple: #bd93f9;
  --dracula-red: #ff5555;
  --dracula-yellow: #f1fa8c;

  /* Filters for recoloring Gmail's dark monochrome sprite icons */
  --dracula-fg-filter: brightness(0) saturate(100%) invert(98%) sepia(8%) saturate(267%) hue-rotate(15deg) brightness(102%) contrast(95%);
  --dracula-crust-filter: brightness(0) saturate(100%) invert(10%) sepia(14%) saturate(1124%) hue-rotate(196deg) brightness(96%) contrast(92%);
  --dracula-yellow-filter: brightness(0) saturate(100%) invert(93%) sepia(36%) saturate(583%) hue-rotate(10deg) brightness(104%) contrast(96%);

  --pkw-background: var(--dracula-bg-darker);
  --pkw-outline: var(--dracula-current);
  --pkw-outline-variant: var(--dracula-current);
  --pkw-on-surface-variant: var(--dracula-fg);
}

/* ==========================================================================
 * Base / Light-Theme Shell Overrides
 * ========================================================================== */

html,
body {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

.nH,
.wl,
.aeF,
.AO,
.Tm,
.aia,
.aeJ,
.bGI,
.nH.bkK,
.nH.oy8Mbf {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

input,
textarea {
  caret-color: var(--dracula-fg) !important;
}

::selection {
  background-color: var(--dracula-current);
  color: var(--dracula-fg);
}

* {
  text-shadow: none !important;
}

a {
  color: var(--dracula-cyan) !important;
}

/* ==========================================================================
 * Header & Sidebars
 * ========================================================================== */

.w-asV,
.bkL,
.bhZ.bym,
.bhZ.bjB,
.bhZ.bym.baA,
.aeN,
.brC-aT5-aOt-Jw,
header[role="banner"] {
  background-color: var(--dracula-bg-darker) !important;
}

/* Gmail top-left lockup logo (Dracula envelope + crisp #f8f8f2 "Gmail" wordmark) */
img[src*="logo_gmail_lockup_default"],
img[src*="logo_gmail_lockup_dark"] {
  content: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='109' height='40' viewBox='0 0 109 40'%3E%3Cg transform='translate(2 8)'%3E%3Cpath fill='%238be9fd' d='M2 22h5V10.5L0 5.4V20a2 2 0 0 0 2 2z'/%3E%3Cpath fill='%2350fa7b' d='M23 22h5a2 2 0 0 0 2-2V5.4l-7 5.1V22z'/%3E%3Cpath fill='%23f1fa8c' d='M23 1.5v9l7-5.1V2.7c0-2.5-2.9-4-4.9-2.5L23 1.5z'/%3E%3Cpath fill='%23ff5555' d='M7 10.5v-9l8 6 8-6v9l-8 6-8-6z'/%3E%3Cpath fill='%23bd93f9' d='M0 2.7v2.7l7 5.1v-9L4.9.2C2.9-1.3 0 .2 0 2.7z'/%3E%3C/g%3E%3Ctext x='42' y='26' fill='%23f8f8f2' font-family='system-ui,-apple-system,sans-serif' font-size='21' font-weight='500' letter-spacing='-0.3'%3EGmail%3C/text%3E%3C/svg%3E") !important;
  width: 109px !important;
  height: 40px !important;
  object-fit: contain !important;
}

/* Header icons */
.gb_Kc svg,
.gb_Pc.gb_Uc svg,
.gb_Lc .gb_rd .gb_sd,
.gb_Lc .gb_rd .gb_Kc,
.gb_Lc .gb_rd .gb_ud,
.gb_Pc.gb_Uc .gb_sd,
header[role="banner"] svg {
  color: var(--dracula-fg) !important;
  fill: currentColor !important;
}

/* Tooltips */
.T-ays-iP,
.gb_Ac {
  background-color: var(--dracula-bg-darker) !important;
  color: var(--dracula-fg) !important;
  border: 1px solid var(--dracula-current) !important;
}

/* ==========================================================================
 * Search Bar & Filters
 * ========================================================================== */

.gb_Kc .gb_hd,
form[role="search"] {
  background-color: var(--dracula-surface) !important;
}

.gb_Kc .gb_hd .gb_je,
.gb_Kc .gb_hd .gb_qe,
.gb_Kc .gb_hd .gsan_a,
.gb_Kc .gb_hd .gsas_a,
.gb_Kc .gb_hd svg,
form[role="search"] input,
form[role="search"] svg {
  color: var(--dracula-fg) !important;
}

form[role="search"] input::placeholder {
  color: var(--dracula-comment) !important;
}

.gb_hd.gb_id {
  background-color: var(--dracula-bg) !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45) !important;
}

/* Active search / filter dropdown */
.gssb_c button svg,
.gssb_c .asor,
.gssb_c .gsoi_0,
.gssb_c .asor_o,
.gssb_c .gsoi_msra,
.gssb_c .gssb_i .gsaq_b {
  filter: var(--dracula-fg-filter) !important;
}

.gssb_c .aRp,
.gssb_c .gssb_e,
.gssb_c .gssb_m {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

.gssb_c .gssb_i {
  background-color: var(--dracula-surface) !important;
}

.gssb_c .gssb_i > .gssb_a {
  border-left-color: var(--dracula-purple) !important;
}

.gssb_c .aSP,
.gssb_c .gssb_e {
  border-color: var(--dracula-current) !important;
}

.gssb_c .gssb_l {
  background-color: var(--dracula-current) !important;
}

.gssb_c .asor_e {
  color: var(--dracula-subtext) !important;
}

/* Pill filters */
.H2 {
  background-color: var(--dracula-bg) !important;
  border-color: var(--dracula-current) !important;
  color: var(--dracula-subtext) !important;
  fill: var(--dracula-subtext) !important;
}

.H2:hover {
  background-color: var(--dracula-bg-darker) !important;
}

.H2.bws {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
  fill: var(--dracula-bg-darker) !important;
}

.H2.bws .HV {
  filter: var(--dracula-crust-filter) !important;
}

.aqc .H2 {
  border-color: var(--dracula-fg) !important;
  color: var(--dracula-fg) !important;
}

.aqc .H2.bws {
  background-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

/* Advanced search modal */
.ZF-z6,
.ZF-zT,
.ZF-Av .lJ,
.ZF-Av .lN {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

:is(.ZF-z6, .ZF-zT) .boo > .ZG,
:is(.ZF-z6, .ZF-zT) .boo .aQl > .J-JN-M-I-Jm,
:is(.ZF-z6, .ZF-zT) .boo .aaa > .J-JN-M-I-Jm,
:is(.ZF-z6, .ZF-zT) .boo .ZE > .J-JN-M-I-Jm,
:is(.ZF-z6, .ZF-zT) .bs1 + .bs3,
:is(.ZF-z6, .ZF-zT) .btj + .aD,
:is(.ZF-z6, .ZF-zT) .J-JN-M-I,
:is(.ZF-z6, .ZF-zT) .J-JN-M-I-Jm,
:is(.ZF-z6, .ZF-zT) label {
  color: var(--dracula-fg) !important;
}

:is(.ZF-z6, .ZF-zT) .btl.acK,
:is(.ZF-z6, .ZF-zT) .btn::before,
:is(.ZF-z6, .ZF-zT) .bs5::after,
:is(.ZF-z6, .ZF-zT) .bs1 + .bs3::before,
:is(.ZF-z6, .ZF-zT) .btj + .aD::before,
:is(.ZF-z6, .ZF-zT) .bs5 img,
:is(.ZF-z6, .ZF-zT) .bs5 svg,
:is(.ZF-z6, .ZF-zT) .T-Jo,
:is(.ZF-z6, .ZF-zT) [role="checkbox"] {
  filter: var(--dracula-fg-filter) !important;
}

:is(.ZF-z6, .ZF-zT) .acM {
  color: var(--dracula-cyan) !important;
}

:is(.ZF-z6, .ZF-zT) .T-I-KE,
:is(.ZF-z6, .ZF-zT) .T-I-atl {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
}

.ZF-z6 .nr,
.ZF-z6 input.nr,
.w-Pv > input.ZH.nr,
.aQh > input.nr,
.bs5 > input.nr,
input.ZH.nr {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

.ZF-z6 .nr:focus {
  box-shadow: inset 0 -2px 0 0 var(--dracula-purple) !important;
}

.ZF-z6 .J-JB-KA,
.ZF-z6 .J-JB-KA-JS,
.ZF-z6 .J-JB-KA-Jk,
.ZF-z6 .J-JB-KA-LG {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

.ZF-z6 .J-JB-KA-Ku-Kk {
  color: var(--dracula-comment) !important;
}

.ZF-z6 .J-JB-KA-KO {
  color: var(--dracula-bg-darker) !important;
}

.ZF-z6 .J-JB-KA-KO::before {
  background-color: var(--dracula-purple) !important;
}

/* ==========================================================================
 * Buttons
 * ========================================================================== */

/* Solid primary */
.T-I-atl {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
}

/* Transparent primary */
.l0,
div.b8 .a8k,
.bAo > .ad {
  color: var(--dracula-purple) !important;
}

.l0::before,
div.b8 .a8k::before,
.bAo > .ad::before {
  background-color: var(--dracula-purple) !important;
}

/* Transparent secondary */
.bs0 > .acM,
.bti > .btg,
.a8Y > .T-I-ax7 {
  color: var(--dracula-fg) !important;
}

.bs0 > .acM.acN,
.bti > .btg.acN,
.a8Y > .T-I-ax7.acN {
  color: var(--dracula-comment) !important;
}

/* Compose button */
.z0 > .L3 {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35) !important;
}

.z0 > .L3:hover,
.z0 > .L3:focus {
  background-color: var(--dracula-pink) !important;
  color: var(--dracula-bg-darker) !important;
}

.WR .z0 > .L3::before,
.WR.anZ .z0 > .L3::before {
  filter: var(--dracula-crust-filter) !important;
}

/* ==========================================================================
 * Sidebar Navigation
 * ========================================================================== */

.TK .TO.nZ:active,
.TK .TO.ol:active,
.TK .TO.nZ,
.TK .TO.ol,
.byl .TK .nZ.aBP,
.byl .TK .nZ.aS3,
.byl .TK .nZ.aS4,
.byl .TK .nZ.aS5,
.byl .TK .nZ.aS6,
.VDSZAf.H5o3mc {
  background-color: var(--dracula-current) !important;
}

.TO.NQ,
.n6 .ah9:hover,
.n6 .ah9.aiu:hover,
.n6 .ah9:focus,
.TK .TO:active,
.n6 .ah9.aiu:active,
.CL:hover,
.H5o3mc:not(.VDSZAf):hover,
.CL.NQ,
.H5o3mc:not(.VDSZAf).NQ {
  background-color: var(--dracula-surface) !important;
}

.byl .TK .TO.nZ > .aHS-bnt .n0,
.TK .nZ > .aHS-bnt .bsU,
.byl .TK .nZ.aS3 .nU > .n0,
.TK .nZ.aS3 .bsU,
.byl .TK .nZ.aS4 .nU > .n0,
.TK .nZ.aS4 .bsU,
.byl .TK .nZ.aS5 .nU > .n0,
.TK .nZ.aS5 .bsU,
.byl .TK .nZ.aS6 .nU > .n0,
.TK .nZ.aS6 .bsU,
.TK .TO.nZ .nU > .n0,
.TK .ol.NQ .nU > .n0,
.TK .TO.ol .nU > .n0,
.TK .nZ .bsU,
.TK .ol .bsU,
.VDSZAf.H5o3mc > .Q7,
.TO .nU > .n0,
.TO.NQ .nU > .n0,
.TO.nZ .nU > .n0,
.ah9 > .CJ,
.n3 > .CL > .CK,
.aAv,
.bsU {
  color: var(--dracula-fg) !important;
}

/* Header pill buttons (e.g. Upgrade) */
.bzc-Uw-LV-Zr > button.FOBRw-I,
.FOBRw-I.FOBRw-I-ql-zcdHbf {
  background-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

.bzc-Uw-LV-Zr > button.FOBRw-I *,
.FOBRw-I.FOBRw-I-ql-zcdHbf * {
  color: var(--dracula-fg) !important;
}

.bzc-Uw-LV-Zr > button.FOBRw-I svg,
.FOBRw-I.FOBRw-I-ql-zcdHbf svg {
  color: var(--dracula-fg) !important;
  fill: currentColor !important;
}

.nZ > .TN.aHS-bnt .qj,
.TO:not(.nZ) > .TN > .qj:not([style*="background-color"]),
.n6 .n4 .G-asx,
.aAw .aAu,
.pM,
.TO.nZ > .TN > .qj,
.n3 .CL::before {
  filter: var(--dracula-fg-filter) !important;
}

/* ==========================================================================
 * Inbox Toolbar, Category Tabs & Footer
 * ========================================================================== */

.bkK > .nH,
.G-atb {
  background-color: var(--dracula-bg) !important;
  border-bottom-color: var(--dracula-current) !important;
}

.bkK > .nH .bzn,
.bkK > .nH .aqJ .amJ,
.bkK > .nH .adg .adk,
.G-atb .T-I-J3,
.G-atb .G-asx,
.aAy > div,
.aiz {
  filter: var(--dracula-fg-filter) !important;
}

.aKx > .aKz {
  color: var(--dracula-fg) !important;
}

.J-KU-KO::before {
  background-color: var(--dracula-purple) !important;
}

.aRz.J-KU:hover {
  background-color: var(--dracula-surface) !important;
}

div[aria-label="Show more messages"] .Dj,
.h0,
.md.mj,
.aeU .ma,
.ma .mb,
.ae3 .l6,
.l9,
.l8,
.aiD {
  color: var(--dracula-subtext) !important;
}

.aiC {
  background-color: var(--dracula-current) !important;
}

.aiC .aiA {
  background-color: var(--dracula-purple) !important;
}

/* ==========================================================================
 * Inbox Message List (Unread, Read, Selected)
 * ========================================================================== */

/* Unread rows */
.zE {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
  box-shadow: inset 0 -1px 0 0 var(--dracula-current) !important;
}

/* Read rows */
.yO {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
  box-shadow: inset 0 -1px 0 0 var(--dracula-current) !important;
}

.zE:hover,
.yO:hover {
  background-color: #3b3e52 !important;
  box-shadow:
    inset 1px 0 0 var(--dracula-current),
    inset -1px 0 0 var(--dracula-current),
    0 1px 4px rgba(0, 0, 0, 0.35) !important;
}

/* Selected rows */
.x7 {
  background-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
  box-shadow: inset 3px 0 0 0 var(--dracula-purple), inset 0 -1px 0 0 var(--dracula-bg-darker) !important;
}

.yO > .xW,
.zE > .xW,
.x7 .xW {
  color: var(--dracula-subtext) !important;
}

.y2 {
  color: var(--dracula-subtext) !important;
}

/* Row action icons */
.xY > .T-Jo,
td.apU > .T-KT.aXw::before,
.pG .a9q,
.aqN,
.bqY li {
  filter: var(--dracula-fg-filter) !important;
}

/* Starred & Important icons */
.ha .a9q.pH,
.a9q.pH,
.aoj,
td.apU > .T-KT.T-KT-Jp::before {
  filter: var(--dracula-yellow-filter) !important;
}

/* Draft label */
.boq {
  color: var(--dracula-red) !important;
}

/* Unsubscribe & attachment chips */
.aOd.T-I,
.brc {
  color: var(--dracula-fg) !important;
  box-shadow: inset 0 0 0 1px var(--dracula-current) !important;
}

.brc:hover {
  background-color: var(--dracula-surface) !important;
}

/* Empty tab / banners */
.TD,
.Tm .ya {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
}

.aRs,
.GR {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-subtext) !important;
}

.aRs .aRv,
.GR .GX,
.GR .GW {
  color: var(--dracula-fg) !important;
}

.aRs .aRq,
.GR .GV {
  color: var(--dracula-purple) !important;
}

/* ==========================================================================
 * Email Reading Pane / Thread View
 * ========================================================================== */

.iY,
.iY .Bu,
.adn,
.ads,
.gs,
.h7,
.kv,
.kQ,
.hx,
.nH.if {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

/* Default uncolored thread label pills (e.g. Inbox) */
.hN:not([style*="background-color"]),
.hO:not([style*="background-color"]) {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
}

.ha > .hP,
.gD,
.gD span {
  color: var(--dracula-fg) !important;
}

.g3,
.go,
.g2,
.iw,
.hb,
.hI {
  color: var(--dracula-subtext) !important;
}

/* Message body: Dracula defaults + readable links & dark inline text */
.a3s,
.a3s.aiL {
  color: var(--dracula-fg);
  background-color: var(--dracula-bg);
}

.a3s a,
.a3s a[href^="mailto:"] {
  color: var(--dracula-cyan) !important;
}

.a3s [style*="color:#000"],
.a3s [style*="color: #000"],
.a3s [style*="color:#111"],
.a3s [style*="color: #111"],
.a3s [style*="color:#222"],
.a3s [style*="color: #222"],
.a3s [style*="color:#333"],
.a3s [style*="color: #333"],
.a3s [style*="color: rgb(0"],
.a3s [style*="color:rgb(0"],
.a3s [style*="color: rgb(17"],
.a3s [style*="color: rgb(34"],
.a3s [style*="color: rgb(51"],
.a3s [style*="color:rgb(51"],
.a3s [style*="color: black"],
.a3s [style*="color:black"] {
  color: var(--dracula-fg) !important;
}

.a3s b,
.a3s strong {
  color: var(--dracula-fg);
}

/* Collapsed message divider & quoted text button */
.kv .Bk .G2,
.kQ .Bk .G2 {
  border-color: var(--dracula-current) !important;
}

.ajR {
  background-color: var(--dracula-surface) !important;
  border-color: var(--dracula-current) !important;
}

/* Bottom Reply / Forward bar container & ancestor wrappers */
.nH.bkK:has(.amn),
.nH.bkK :is(div, table, tbody, tr, td):has(.amn),
.amn,
.ip,
.ip.iq,
.gA.gt,
.aHU,
.aH9 {
  background-color: var(--dracula-bg) !important;
  background-image: none !important;
  border-color: var(--dracula-current) !important;
}

/* Reply / Forward buttons */
.ams,
.amn > .ams {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
  box-shadow: inset 0 0 0 1px var(--dracula-current) !important;
}

.ams:hover {
  background-color: var(--dracula-current) !important;
}

.amn button:not(.ams),
.amn [role="button"]:not(.ams) {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
  box-shadow: inset 0 0 0 1px var(--dracula-current) !important;
}

.amn button:not(.ams):hover,
.amn [role="button"]:not(.ams):hover {
  background-color: var(--dracula-current) !important;
}

.amn button:not(.ams) img,
.amn button:not(.ams) svg,
.amn [role="button"]:not(.ams) img,
.amn [role="button"]:not(.ams) svg,
.amn [role="button"]:not(.ams)::before,
.ams::before,
.acZ .T-I-J3,
.gH .T-I-J3 {
  filter: var(--dracula-fg-filter) !important;
}

/* ==========================================================================
 * Floating Menus, Modals & Toasts
 * ========================================================================== */

.J-M,
.OO.Pa,
div[role="menu"] {
  background-color: var(--dracula-surface) !important;
  border: 1px solid var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

.J-M .J-awr,
.J-M .asc {
  color: var(--dracula-subtext) !important;
}

.J-M .J-N,
.J-M .J-N-Jz,
.J-M .J-Ks-KO .J-N-Jz,
.J-M .J-N-JT .J-N-Jz,
.J-M .J-N-JW .J-N-Jz,
.J-M .J-LC,
.J-M .J-LC-Jz,
.J-M .J-JK,
.J-M .J-JK-Jz,
.J-M .bmz,
div[role="menu"] [role="menuitem"],
div[role="menu"] [role="menuitem"] *,
div[role="menu"] [role="menuitemcheckbox"],
div[role="menu"] [role="menuitemcheckbox"] *,
div[role="menu"] [role="menuitemradio"],
div[role="menu"] [role="menuitemradio"] * {
  color: var(--dracula-fg) !important;
}

.J-M .J-N-JE .J-N-atj,
.J-M .J-N-JE .J-N-Jz,
div[role="menu"] [aria-disabled="true"],
div[role="menu"] [aria-disabled="true"] * {
  color: var(--dracula-comment) !important;
}

.J-M .J-Ks-KO .J-N-Jo,
.J-M .asi .J-Ks-KO::before,
.J-M .J-Ph-hFsbo,
.J-M .J-LC-Jo,
.J-M .bi4 > .T-KT:not(.T-KT-Jp, .byM)::before,
.J-M .aaA.mYVwse,
.J-M .J-N-JX,
.A0,
.b8 .bBe .bBf {
  filter: var(--dracula-fg-filter) !important;
}

.J-M .J-N-JT,
.J-M .J-N-JW,
.J-M .J-LC-JT,
.J-M .J-LC-JW,
.J-M .J-JK-JT,
.J-M .J-JK-JW,
.J-M .bmz.bk5,
div[role="menu"] [role="menuitem"]:hover,
div[role="menu"] [role="menuitemcheckbox"]:hover,
div[role="menu"] [role="menuitemradio"]:hover {
  background-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

.J-M .J-Kh {
  border-top-color: var(--dracula-current) !important;
}

.agd .J-M-JJ input {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

.bqf {
  box-shadow: inset 0 -2px 0 0 var(--dracula-current) !important;
}

.bqf:focus {
  box-shadow: inset 0 -2px 0 0 var(--dracula-purple) !important;
}

/* Edit label & generic modals */
div.Kj-JD {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

div.Kj-JD span.Kj-JD-K7-K0 {
  color: var(--dracula-fg) !important;
}

div.Kj-JD span.Kj-JD-K7-Jq::after {
  filter: var(--dracula-fg-filter) !important;
}

div.Kj-JD input,
div.Kj-JD select,
div.Kj-JD button {
  background-color: var(--dracula-bg-darker) !important;
  color: var(--dracula-fg) !important;
  border: 1px solid var(--dracula-current) !important;
}

div.Kj-JD div.Kj-JD-Jz,
div.Kj-JD div.Kj-JD-Jl > button {
  color: var(--dracula-subtext) !important;
}

div.Kj-JD div.Kj-JD-Jl > button.J-at1-atl,
div.Kj-JD div.Kj-JD-Jl > button.J-at1-auR {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
}

/* Confirm popup modal (GM3) */
div[aria-modal="true"] {
  --gm3-dialog-refactored-container-color: var(--dracula-bg) !important;
  --gm3-dialog-refactored-supporting-text-color: var(--dracula-fg) !important;
  --gm3-dialog-refactored-headline-color: var(--dracula-fg) !important;
}

div[aria-modal="true"] [data-mdc-dialog-action="ok"] {
  background-color: var(--dracula-purple) !important;
  --gm3-button-text-label-text-color: var(--dracula-bg-darker) !important;
  --gm3-button-text-hover-label-text-color: var(--dracula-bg-darker) !important;
  --gm3-button-text-pressed-label-text-color: var(--dracula-bg-darker) !important;
}

div[aria-modal="true"] [data-mdc-dialog-action="cancel"] {
  --gm3-button-text-label-text-color: var(--dracula-subtext) !important;
  --gm3-button-text-hover-label-text-color: var(--dracula-fg) !important;
  --gm3-button-text-focus-label-text-color: var(--dracula-fg) !important;
  --gm3-button-text-pressed-label-text-color: var(--dracula-fg) !important;
}

/* Toast notifications & status banners */
.bAp.b8.UC .vh,
.b8.UC .vh,
.J-J5-Ji > .vh {
  background-color: var(--dracula-bg-darker) !important;
  color: var(--dracula-fg) !important;
  border: 1px solid var(--dracula-current) !important;
}

/* Footer notice pill */
.l6 > .l7 {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-yellow) !important;
}

/* Bottom-right "Show side panel" toggle tab */
.aT5-aOt-I.brC-dA-I,
.brC-dA-I-Jw,
.brC-dA-I .aT5-aOt-I-JX-atM,
[aria-label="Show side panel"] .aT5-aOt-I-JX-atM {
  background-color: var(--dracula-surface) !important;
  border-color: var(--dracula-current) !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4) !important;
}

.brC-dA-I .aT5-aOt-I-JX-atM::before,
.brC-dA-I .aT5-aOt-I-JX,
[aria-label="Show side panel"] .aT5-aOt-I-JX {
  filter: var(--dracula-fg-filter) !important;
}

/* ==========================================================================
 * Compose Mail Window
 * ========================================================================== */

.Hy.Hy .m,
.IG {
  background-color: var(--dracula-bg-darker) !important;
}

.Hy.Hy .m .Hp,
.Hy.Hy .m .zu,
.Hy.Hy .m .H,
.Hy.Hy .m .Iy .az9,
.IG .Hp,
.IG .zu,
.IG .H,
.IG .Iy .az9,
.aYF,
.aYF span {
  color: var(--dracula-fg) !important;
}

.Hy.Hy .m .Hm img,
.IG .Hm img,
.SB,
.b7 .mK,
.bAm .aaq .mK,
.Un .mK,
.HX .mK,
.HQ .Un::after,
.aaA,
.btC .dv,
.btC .og.T-I-J3,
.btC .J-N-JX.og.T-I-J3,
.btC .Y1,
.btC .Xv.T-I.J-JN-M-I > .J-JN-M-I-JG,
.J-JN-M-I-JG,
.J-Z-M-I-J6-H > .J-Z-M-I-JG {
  filter: var(--dracula-fg-filter) !important;
}

.aaZ,
.Ap,
.Am,
.GP .qz.aiL,
.qz.aiL,
.aDg > .aDj,
.aoP .Ar,
.wO,
.aoT,
.agP,
.aGb,
.GQ,
.aaZ::before,
.Ap::before,
.Am::before {
  background: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
  caret-color: var(--dracula-fg) !important;
}

.gQ,
.gO,
.oL,
.aB.gQ.pE,
.aoD.hl,
.az9,
.vO {
  color: var(--dracula-subtext) !important;
}

.J-Z,
.a8X .J-Z,
.a8X .gU .J-Z {
  background-color: var(--dracula-surface) !important;
  border-color: var(--dracula-current) !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35) !important;
}

.J-Z .J-Z-I,
.J-Z .J-Z-M-I,
.J-Z .J-Z-M-I-Jm {
  color: var(--dracula-fg) !important;
}

.J-Z .J-Z-I:hover,
.J-Z .J-Z-M-I:hover,
.J-Z .J-Z-I-KO,
.J-Z .J-Z-M-I-KO {
  background-color: var(--dracula-current) !important;
}

/* Active formatting toggle button (Aa) */
.wG.J-Z-I-KO,
.e5.a8o,
.btC .a8o,
.gU .J-Z-I-KO,
.a8X .a8o {
  background-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

/* Send button */
.gU .v7.T-I:not(.btz),
.gU .hG:not(.v6) {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
}

.hG > .G-asx,
.SI .hG > .G-asx {
  filter: var(--dracula-crust-filter) !important;
}

/* Contact autofill & autocomplete popups (Compose + Advanced Search) */
.afC,
.bvx,
.ac-renderer,
.ah,
.ah .Jd-axF,
div[role="listbox"] {
  background: var(--dracula-bg-darker) !important;
  background-color: var(--dracula-bg-darker) !important;
  border-color: var(--dracula-current) !important;
  color: var(--dracula-fg) !important;
}

.afC .agJ,
.bvx .agJ,
.ac-renderer .ac-row,
.ah .am,
div[role="listbox"] [role="option"] {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

.afC .agJ .aL8,
.afC .agJ .aXS,
.bvx .agJ .aL8,
.bvx .agJ .aXS,
.ac-renderer .ac-row *,
.ah .am *,
div[role="listbox"] [role="option"] * {
  color: var(--dracula-fg) !important;
}

.afC .agJ:hover,
.bvx .agJ:hover,
.ac-renderer .ac-active,
.ac-renderer .ac-row:hover,
.ah .am.an,
.ah .am:hover,
div[role="listbox"] [role="option"]:hover,
div[role="listbox"] [role="option"][aria-selected="true"] {
  background: var(--dracula-surface) !important;
  background-color: var(--dracula-surface) !important;
}

.agh,
.bbV,
.agh .afV,
.bbV .afV {
  background: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
}

/* ==========================================================================
 * Settings, Quick Settings & Labels Pages
 * ========================================================================== */

.dt {
  color: var(--dracula-fg) !important;
}

.v,
.v .fY,
.v .f1 {
  background-color: var(--dracula-bg-darker) !important;
  border-bottom-color: var(--dracula-current) !important;
}

.v .fY .f0,
.v .f1 .f0,
.v .f0 {
  color: var(--dracula-subtext) !important;
}

.v .fZ {
  box-shadow: inset 0 -2px 0 0 var(--dracula-purple) !important;
}

.v .fZ .f0,
.v .fZ {
  color: var(--dracula-purple) !important;
}

.nH.bkK:has(.r4),
.nH.bkK :is(div, table, tbody, tr, td):has(.r4),
.r4,
.r4 > tbody,
.r4 > tbody > tr,
.r4 > tbody > tr > td,
.r4 .r7,
.r4 .r7 td,
.alO,
.alO td {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
}

.r4 .r7 td,
.r4 .Jb .J0:not(:last-child) {
  border-bottom-color: var(--dracula-current) !important;
}

.r4 a,
.r4 .r7 .e,
.r4 .sA,
.r4 .e,
.r4 .el,
.alO a,
.alO .alP,
.r4 .Uu {
  color: var(--dracula-cyan) !important;
}

.r4 input,
.r4 select,
.r4 button,
.r4 .qK,
.r4 .qL {
  background-color: var(--dracula-bg-darker) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

/* Default text style card & nested boxes in Full Settings */
.r4 .nr,
.r4 .Ar,
.r4 .Am,
.r4 .J-Z,
.r4 .a8T,
.r4 .cP,
.r4 .b7,
.r4 [role="region"],
.r4 .r7 div[style*="background"] {
  background-color: var(--dracula-surface) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

.alO .rb {
  color: var(--dracula-subtext) !important;
}

.alO .To.Ze,
.alO .rZ {
  background-color: var(--dracula-surface) !important;
}

/* Settings > General > Stars thumbnail backdrop */
.ze,
.ze > img.zc {
  background-color: var(--dracula-surface) !important;
  border-radius: 4px !important;
}

/* Quick Settings Drawer */
.IU,
.bv9,
.yT,
[aria-label="Quick settings"],
div[role="complementary"]:has([aria-label="Quick settings"]),
div[role="complementary"]:has(button[aria-label="See all settings"]),
div:has(> [aria-label="Quick settings"]) {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

.IU *,
.bv9 *,
[aria-label="Quick settings"] *,
div[role="complementary"]:has([aria-label="Quick settings"]) *,
div[role="complementary"]:has(button[aria-label="See all settings"]) * {
  border-color: var(--dracula-current) !important;
}

.IU,
.IU div,
.IU span,
.IU label,
.IU h2,
.IU p,
.bv9,
.bv9 div,
.bv9 span,
.bv9 label,
[aria-label="Quick settings"] div,
[aria-label="Quick settings"] span,
[aria-label="Quick settings"] label,
div[role="complementary"]:has(button[aria-label="See all settings"]) div,
div[role="complementary"]:has(button[aria-label="See all settings"]) span,
div[role="complementary"]:has(button[aria-label="See all settings"]) label {
  background-color: transparent !important;
  color: var(--dracula-fg) !important;
}

.IU a,
.bv9 a,
[aria-label="Quick settings"] a,
div[role="complementary"]:has(button[aria-label="See all settings"]) a,
.IU .Q3,
.bv9 .Q3,
button[aria-label="See all settings"] {
  color: var(--dracula-cyan) !important;
}

.IU button,
.bv9 button,
[aria-label="Quick settings"] button,
button[aria-label="See all settings"] {
  background-color: var(--dracula-surface) !important;
  border: 1px solid var(--dracula-current) !important;
  color: var(--dracula-cyan) !important;
}

.IU button:hover,
.bv9 button:hover,
button[aria-label="See all settings"]:hover {
  background-color: var(--dracula-current) !important;
}

.IU svg,
.bv9 svg,
[aria-label="Quick settings"] svg {
  color: var(--dracula-fg) !important;
  fill: currentColor !important;
}

/* ==========================================================================
 * iOS Safari Mobile Web Gmail (mail.google.com/mail/mu/*)
 * ========================================================================== */

@media (max-width: 768px) {
  body,
  #views,
  [role="main"],
  [role="list"],
  [role="listitem"],
  [role="article"] {
    background-color: var(--dracula-bg) !important;
    color: var(--dracula-fg) !important;
  }

  [role="banner"],
  [role="navigation"],
  [role="toolbar"],
  header,
  nav {
    background-color: var(--dracula-bg-darker) !important;
    color: var(--dracula-fg) !important;
    border-color: var(--dracula-current) !important;
  }

  [role="listitem"] {
    border-bottom: 1px solid var(--dracula-current) !important;
  }

  [role="listitem"] [role="heading"],
  [role="listitem"] strong,
  [role="listitem"] b {
    color: var(--dracula-fg) !important;
  }

  [role="dialog"],
  [role="menu"] {
    background-color: var(--dracula-surface) !important;
    color: var(--dracula-fg) !important;
    border-color: var(--dracula-current) !important;
  }

  input,
  textarea,
  select {
    background-color: var(--dracula-surface) !important;
    color: var(--dracula-fg) !important;
    border-color: var(--dracula-current) !important;
  }

  /* Floating compose FAB */
  [aria-label="Compose"],
  [aria-label="Compose email"] {
    background-color: var(--dracula-purple) !important;
    color: var(--dracula-bg-darker) !important;
  }
}
`;

  const ogsCss = `
:root {
  color-scheme: dark;
  --dracula-bg: #282a36;
  --dracula-bg-darker: #21222c;
  --dracula-surface: #343746;
  --dracula-current: #44475a;
  --dracula-fg: #f8f8f2;
  --dracula-subtext: #bdbfc9;
  --dracula-cyan: #8be9fd;
  --dracula-purple: #bd93f9;
  --gm3-sys-color-background: #21222c;
  --gm3-sys-color-surface: #21222c;
  --gm3-sys-color-surface-container: #282a36;
  --gm3-sys-color-surface-container-low: #282a36;
  --gm3-sys-color-surface-container-high: #343746;
  --gm3-sys-color-surface-container-highest: #44475a;
  --gm3-sys-color-surface-bright: #343746;
  --gm3-sys-color-on-surface: #f8f8f2;
  --gm3-sys-color-on-surface-variant: #bdbfc9;
  --gm3-sys-color-outline: #44475a;
  --gm3-sys-color-outline-variant: #44475a;
  --gm3-sys-color-primary: #bd93f9;
  --gm3-sys-color-on-primary: #21222c;
  --gm3-sys-color-primary-container: #44475a;
  --gm3-sys-color-on-primary-container: #f8f8f2;
  --gm3-sys-color-secondary-container: #44475a;
  --gm3-sys-color-on-secondary-container: #f8f8f2;
}

html,
body,
c-wiz,
[role="main"],
[role="region"] {
  background-color: var(--dracula-bg-darker) !important;
  color: var(--dracula-fg) !important;
}

/* Inner rounded cards and lists inside Apps & Account popups */
ul,
section,
[role="list"],
[role="listitem"],
.EHzcec,
.LVal7b,
.u4RcUd,
.dGrefb,
.g0B5bf,
.tX9u1b,
.y5sJ8c,
.Agku8b,
.HEN9Lb,
.WVoSPd,
.w5k6Yd,
.Lvwayc {
  background-color: var(--dracula-bg) !important;
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

.VfPpkd-qNpTzb-ajuXxc-ZMv3u,
.VfPpkd-qNpTzb-ajuXxc-RxYbNe {
  background-color: var(--dracula-surface) !important;
}

/* Primary action button in Account widget (e.g. Add recovery phone) */
a[href*="recovery"],
button.VfPpkd-LgbsSe-OWXEXe-k8QpJ {
  background-color: var(--dracula-purple) !important;
  color: var(--dracula-bg-darker) !important;
}

a[href*="recovery"] *,
button.VfPpkd-LgbsSe-OWXEXe-k8QpJ * {
  color: var(--dracula-bg-darker) !important;
}

a,
button,
[role="button"],
[role="link"] {
  color: var(--dracula-fg) !important;
  border-color: var(--dracula-current) !important;
}

a:hover,
button:hover,
[role="button"]:hover {
  background-color: var(--dracula-surface) !important;
}

h1, h2, h3, p, span, div, li {
  color: var(--dracula-fg);
}

/* Edit pencil / icon buttons & monochrome icons */
button svg:not([viewBox*="0 0 24 24"][fill="none"]),
a[aria-label*="Close"] svg,
button[aria-label*="Close"] svg,
[aria-label*="Edit"] svg {
  color: var(--dracula-fg) !important;
  fill: currentColor !important;
}

/* Footer policy links */
footer a,
[role="contentinfo"] a {
  color: var(--dracula-cyan) !important;
}
`;

  function injectStyle(styleText) {
    if (typeof GM !== 'undefined' && typeof GM.addStyle === 'function') {
      GM.addStyle(styleText);
    } else {
      const style = document.createElement('style');
      style.textContent = styleText;
      (document.head || document.documentElement).appendChild(style);
    }
  }

  if (location.hostname === 'ogs.google.com') {
    if (location.search.includes('mail.google.com')) {
      injectStyle(ogsCss);
    }
    return;
  }

  injectStyle(css);

  /* ==========================================================================
   * Map Gmail Label Colors to Official Dracula Palette
   * ========================================================================== */

  const DRACULA_CHROMA = [
    { hue: 0, bg: '#ff5555', fg: '#21222c' },   // Red
    { hue: 27, bg: '#ffb86c', fg: '#21222c' },  // Orange
    { hue: 52, bg: '#f1fa8c', fg: '#21222c' },  // Yellow
    { hue: 135, bg: '#50fa7b', fg: '#21222c' }, // Green
    { hue: 191, bg: '#8be9fd', fg: '#21222c' }, // Cyan / Blue
    { hue: 265, bg: '#bd93f9', fg: '#21222c' }, // Purple
    { hue: 326, bg: '#ff79c6', fg: '#21222c' }, // Pink
  ];

  function parseRgb(str) {
    if (!str) return null;
    const m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }

  function mapToDracula(rgb) {
    const r = rgb[0] / 255;
    const g = rgb[1] / 255;
    const b = rgb[2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

    if (s < 0.18) {
      return l >= 0.62
        ? { bg: '#bdbfc9', fg: '#21222c' }
        : { bg: '#6272a4', fg: '#f8f8f2' };
    }

    let h = 0;
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;

    let best = DRACULA_CHROMA[0];
    let bestDist = 360;
    for (const c of DRACULA_CHROMA) {
      const diff = Math.abs(h - c.hue);
      const dist = Math.min(diff, 360 - diff);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }
    return best;
  }

  const LABEL_SELECTOR = [
    '.qj[style*="background-color"]',
    '.qj[style*="border-color"]',
    '.at[style*="background-color"]',
    '.hN[style*="background-color"]',
    '.hO[style*="background-color"]',
    '.J-M [style*="background-color"]',
    'div[role="menu"] [style*="background-color"]',
  ].join(',');

  function remapLabels(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    const nodes = root.querySelectorAll(LABEL_SELECTOR);
    for (const el of nodes) {
      const rawBg = el.style.backgroundColor;
      const rawBorder = el.style.borderColor;
      const key = `${rawBg}|${rawBorder}`;
      if (el.dataset.draculaLabel === key) continue;

      const rgb = parseRgb(rawBg) || parseRgb(rawBorder);
      if (!rgb) continue;

      const mapped = mapToDracula(rgb);
      if (rawBg) el.style.setProperty('background-color', mapped.bg, 'important');
      if (rawBorder) el.style.setProperty('border-color', mapped.bg, 'important');
      if (!el.classList.contains('qj')) {
        el.style.setProperty('color', mapped.fg, 'important');
        const inner = el.querySelector('.av');
        if (inner) inner.style.setProperty('color', mapped.fg, 'important');
      }
      el.dataset.draculaLabel = `${el.style.backgroundColor}|${el.style.borderColor}`;
    }
  }

  let scheduled = false;
  function scheduleRemap() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      remapLabels(document);
    });
  }

  function startLabelObserver() {
    remapLabels(document);
    if (!document.body) return;
    const observer = new MutationObserver(scheduleRemap);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style'],
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startLabelObserver, { once: true });
  } else {
    startLabelObserver();
  }
})();
