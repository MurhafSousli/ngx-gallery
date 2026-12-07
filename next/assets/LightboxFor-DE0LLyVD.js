import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{i as s,n as c,r as l,t as u}from"./LightboxFor.stories-VXfOTHDB.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,...a(),...e.components};return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(n,{title:`Addons/LightboxFor`,name:`LightboxFor Usage`,of:l}),`
`,(0,d.jsx)(t.h1,{id:`lightboxfor-directive`,children:`LightboxFor directive`}),`
`,(0,d.jsxs)(t.p,{children:[`Alternatively you can use the `,(0,d.jsx)(t.code,{children:`lightboxFor`}),` directive to open the lightbox programmatically.`]}),`
`,(0,d.jsx)(t.pre,{children:(0,d.jsx)(t.code,{className:`language-html`,children:`<ng-template lightbox #lightbox="lightbox">
  <gallery [items]="items">
    <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
  </gallery>
</ng-template>

<button [lightboxFor]="lightbox" [lightboxIndex]="initialIndex">Open Lightbox</button>
`})}),`
`,(0,d.jsx)(r,{of:c}),`
`,(0,d.jsx)(t.h2,{id:`open-lightbox-from-gallery-item`,children:`Open lightbox from gallery item`}),`
`,(0,d.jsx)(r,{of:u})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,d.jsx)(t,{...e,children:(0,d.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var d;function init_LightboxFor(){return(init_LightboxFor=e((()=>{d=t(),o(),i(),s()})))()}init_LightboxFor();export{MDXContent as default};