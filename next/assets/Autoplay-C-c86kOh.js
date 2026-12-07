import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,n as r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{n as s,r as c,t as l}from"./Autoplay.stories-nXTrL2jU.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,h3:`h3`,li:`li`,p:`p`,pre:`pre`,ul:`ul`,...a(),...e.components};return(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(n,{title:`Addons/Autoplay`,of:s}),`
`,(0,u.jsx)(t.h1,{id:`autoplay`,children:`Autoplay`}),`
`,(0,u.jsx)(t.p,{children:`Enables automatic slide progression through gallery items.`}),`
`,(0,u.jsx)(t.h3,{id:`behavior`,children:`Behavior`}),`
`,(0,u.jsxs)(t.ul,{children:[`
`,(0,u.jsx)(t.li,{children:`Slides advance only after the current item finishes loading.`}),`
`,(0,u.jsxs)(t.li,{children:[`Playback pauses on user interactions based on `,(0,u.jsx)(t.code,{children:`autoplayPause`}),` settings or active scrolling.`]}),`
`]}),`
`,(0,u.jsx)(t.h3,{id:`quick-start`,children:`Quick Start`}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-html`,children:`<gallery autoplay [items]="items" />
`})}),`
`,(0,u.jsx)(t.h3,{id:`full-example`,children:`Full Example`}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-html`,children:`<gallery [items]="items"
         [autoplay]="autoplay()"
         autoplayPause="hover"
         autoplayInterval="2500"
         autoplayDirection="ping-pong"
         autoplayScrollBehavior="auto"
         (autoplayStateChange)="onAutoplayStateChange($event)">
  <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
</gallery>

<button (click)="autoplay.set(true)">Play</button>
<button (click)="autoplay.set(false)">Stop</button>
`})}),`
`,(0,u.jsx)(t.h2,{id:`api`,children:`API`}),`
`,(0,u.jsx)(r,{of:l})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,u.jsx)(t,{...e,children:(0,u.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var u;function init_Autoplay(){return(init_Autoplay=e((()=>{u=t(),o(),i(),c()})))()}init_Autoplay();export{MDXContent as default};