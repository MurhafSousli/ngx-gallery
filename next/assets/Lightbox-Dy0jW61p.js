import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{n as s,r as c,t as l}from"./Lightbox.stories-DtDuauKi.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,...a(),...e.components};return(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(n,{title:`Addons/Lightbox`,name:`Lightbox`,of:s}),`
`,(0,u.jsx)(t.h1,{id:`lightbox`,children:`Lightbox`}),`
`,(0,u.jsxs)(t.p,{children:[`Define a template with the `,(0,u.jsx)(t.code,{children:`lightbox`}),` directive, then call `,(0,u.jsx)(t.code,{children:`showModal`}),` with the index of the item to display.`]}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-html`,children:`<ng-template lightbox #lightbox="lightbox">
  <gallery [items]="items">
    <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
  </gallery>
</ng-template>

<button (click)="lightbox.showModal(initialIndex)">Open lightbox</button>
`})}),`
`,(0,u.jsx)(r,{of:l}),`
`,(0,u.jsx)(t.h2,{id:`define-custom-lightbox-content`,children:`Define custom lightbox content`}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-html`,children:`<ng-template #custom lightbox>
  <div class="some-content">Hello Lightbox</div>
</ng-template>
`})}),`
`,(0,u.jsx)(t.h2,{id:`hide-the-close-button`,children:`Hide the close button`}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-html`,children:`<ng-template #custom lightbox hideCloseButton>
  <div class="some-content">Hello Lightbox</div>
</ng-template>
`})})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,u.jsx)(t,{...e,children:(0,u.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var u;function init_Lightbox(){return(init_Lightbox=e((()=>{u=t(),o(),i(),c()})))()}init_Lightbox();export{MDXContent as default};