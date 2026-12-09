import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{i as s,n as c,r as l,t as u}from"./LightboxFor.stories-C0lkFQmz.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,...a(),...e.components};return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(n,{title:`Addons/LightboxFor`,name:`LightboxFor Usage`,of:l}),`
`,(0,d.jsxs)(t.h1,{id:`lightboxfor-directive`,children:[(0,d.jsx)(t.code,{children:`lightboxFor`}),` directive`]}),`
`,(0,d.jsxs)(t.p,{children:[`Use the `,(0,d.jsx)(t.code,{children:`lightboxFor`}),` directive to open the lightbox programmatically.`]}),`
`,(0,d.jsx)(t.pre,{children:(0,d.jsx)(t.code,{className:`language-html`,children:`<ng-template lightbox #lightbox="lightbox">
  <gallery [items]="items">
    <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
  </gallery>
</ng-template>

<button [lightboxFor]="lightbox" [lightboxIndex]="initialIndex">Open Lightbox</button>
`})}),`
`,(0,d.jsx)(r,{of:c}),`
`,(0,d.jsx)(t.h2,{id:`open-the-lightbox-from-a-gallery-item`,children:`Open the lightbox from a gallery item`}),`
`,(0,d.jsxs)(t.p,{children:[`Add `,(0,d.jsx)(t.code,{children:`lightboxFor`}),` to a gallery item to open the lightbox at the corresponding index when the item is clicked.`]}),`
`,(0,d.jsx)(r,{of:u})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,d.jsx)(t,{...e,children:(0,d.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var d;function init_LightboxFor(){return(init_LightboxFor=e((()=>{d=t(),o(),i(),s()})))()}init_LightboxFor();export{MDXContent as default};