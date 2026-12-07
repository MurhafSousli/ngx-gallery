import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,u as r}from"./blocks-T_-gSJhu.js";import{i,r as a}from"./react-D14ha_i1.js";function _createMdxContent(e){let t={a:`a`,blockquote:`blockquote`,code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,strong:`strong`,...i(),...e.components};return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(n,{title:`Documentations/Getting Started`}),`
`,(0,o.jsx)(t.h1,{id:`getting-started`,children:`Getting Started`}),`
`,(0,o.jsx)(t.h2,{id:`installation`,children:`Installation`}),`
`,(0,o.jsx)(t.p,{children:`Install the package via npm:`}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-bash`,children:`npm i ng-gallery@next @angular/cdk
`})}),`
`,(0,o.jsx)(t.h2,{id:`basic-usage`,children:`Basic Usage`}),`
`,(0,o.jsxs)(t.p,{children:[`To get started, pass an array of items to the `,(0,o.jsx)(t.code,{children:`<gallery>`}),` component. Use `,(0,o.jsx)(t.code,{children:`*galleryItemDef`}),` to define the item template.`]}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-html`,children:`<gallery [items]="items">
  <div *galleryItemDef="let item; index as i">
    Slide {{ i + 1 }}
  </div>
</gallery>
`})}),`
`,(0,o.jsxs)(t.blockquote,{children:[`
`,(0,o.jsxs)(t.p,{children:[`Learn more about `,(0,o.jsx)(t.a,{href:`?path=/docs/documentations-item-templates--docs`,children:`Item Templates`}),`.`]}),`
`]}),`
`,(0,o.jsx)(t.h2,{id:`features-and-layout-extensions`,children:`Features and Layout Extensions`}),`
`,(0,o.jsx)(t.p,{children:`You can extend the gallery interface by nesting specific components and directives inside the main container`}),`
`,(0,o.jsx)(t.p,{children:(0,o.jsx)(t.strong,{children:`UI Components`})}),`
`,(0,o.jsxs)(t.p,{children:[(0,o.jsx)(t.code,{children:`<gallery-nav>`}),`: Renders next and previous navigation arrows.`]}),`
`,(0,o.jsxs)(t.p,{children:[(0,o.jsx)(t.code,{children:`<gallery-thumbs>`}),`: Adds a thumbnail navigation track. Requires a `,(0,o.jsx)(t.code,{children:`*galleryItemDef`}),` to render the thumb images.`]}),`
`,(0,o.jsxs)(t.p,{children:[(0,o.jsx)(t.code,{children:`<gallery-counter>`}),`: Displays the current slide index and total count.`]}),`
`,(0,o.jsxs)(t.p,{children:[(0,o.jsx)(t.code,{children:`gallerySlot`}),`: Used for "static" content (like watermarks or static buttons) that stays in place while the slides transition.`]}),`
`,(0,o.jsx)(t.p,{children:(0,o.jsx)(t.strong,{children:`Example:`})}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-html`,children:`<gallery [items]="items">
  <img *galleryItemDef="let item"
       galleryImage
       [src]="item.src"
       [alt]="item.alt"/>

  <div gallerySlot>Optional Fixed Template</div>

  <gallery-nav/>

  <gallery-counter/>

  <gallery-thumbs>
    <img *galleryItemDef="let item"
         galleryImage
         [src]="item.thumb"
         [alt]="item.alt + '_thumb'"/>
  </gallery-thumbs>
</gallery>
`})}),`
`,(0,o.jsxs)(t.p,{children:[`You can provide global settings for your gallery using `,(0,o.jsx)(t.code,{children:`provideGalleryOptions`}),` within your application providers.`]}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-ts`,children:`import { provideGalleryOptions } from 'ng-gallery';

export const appConfig = {
  providers: [
    provideGalleryOptions({
      // Configuration options
    })
  ]
};
`})})]})}function MDXContent(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,o.jsx)(t,{...e,children:(0,o.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var o;function init_Getting_started(){return(init_Getting_started=e((()=>{o=t(),a(),r()})))()}init_Getting_started();export{MDXContent as default};