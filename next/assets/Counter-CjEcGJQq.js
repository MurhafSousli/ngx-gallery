import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,n as r,r as i,u as a}from"./blocks-T_-gSJhu.js";import{i as o,r as s}from"./react-D14ha_i1.js";import{i as c,n as l,r as u,t as d}from"./Counter.stories-3lGMHNDD.js";function _createMdxContent(e){let t={a:`a`,code:`code`,h1:`h1`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,ul:`ul`,...o(),...e.components};return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(n,{of:l}),`
`,(0,f.jsx)(t.h1,{id:`gallery-counter`,children:`Gallery Counter`}),`
`,(0,f.jsxs)(t.p,{children:[`The `,(0,f.jsx)(t.code,{children:`gallery-counter`}),` displays the current slide position relative to the total items (e.g., `,(0,f.jsx)(t.code,{children:`1 / 10`}),`).`]}),`
`,(0,f.jsx)(t.p,{children:`It automatically handles:`}),`
`,(0,f.jsxs)(t.ul,{children:[`
`,(0,f.jsxs)(t.li,{children:[(0,f.jsx)(t.strong,{children:`Internationalization:`}),` Numbers are formatted using the `,(0,f.jsx)(t.code,{children:`DecimalPipe`}),` based on the app's `,(0,f.jsx)(t.code,{children:`LOCALE_ID`}),`.`]}),`
`,(0,f.jsxs)(t.li,{children:[(0,f.jsx)(t.strong,{children:`RTL Support:`}),` Correctly displays the index/total ratio for Right-to-Left languages.`]}),`
`,(0,f.jsxs)(t.li,{children:[(0,f.jsx)(t.strong,{children:`Accessibility:`}),` The counter is marked as `,(0,f.jsx)(t.code,{children:`aria-live="polite"`}),` internally so screen readers announce index changes.`]}),`
`]}),`
`,(0,f.jsx)(t.h2,{id:`basic-usage`,children:`Basic Usage`}),`
`,(0,f.jsx)(t.p,{children:`Simply drop the component inside the gallery.`}),`
`,(0,f.jsx)(t.pre,{children:(0,f.jsx)(t.code,{className:`language-html`,children:`<gallery [items]="items">
  <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt">
  <gallery-counter/>
</gallery>
`})}),`
`,(0,f.jsx)(i,{of:d}),`
`,(0,f.jsxs)(t.p,{children:[`You can toggle the vertical alignment between `,(0,f.jsx)(t.code,{children:`top`}),` (default) and `,(0,f.jsx)(t.code,{children:`bottom`}),`.`]}),`
`,(0,f.jsx)(t.pre,{children:(0,f.jsx)(t.code,{className:`language-html`,children:`<gallery-counter align="bottom"/>
`})}),`
`,(0,f.jsx)(t.h2,{id:`custom-counter-template-example`,children:`Custom Counter Template Example`}),`
`,(0,f.jsxs)(t.p,{children:[`While the default component uses the `,(0,f.jsx)(t.code,{children:`/`}),` separator, you may want to provide a localized text string like `,(0,f.jsx)(t.code,{children:`Slide 1 of 12`}),`.`]}),`
`,(0,f.jsxs)(t.p,{children:[`When to use a Custom Template If you need a specific text format or custom styling,
bypass the `,(0,f.jsx)(t.code,{children:`gallery-counter`}),` component and use the `,(0,f.jsx)(t.code,{children:`gallerySlot`}),` directive directly with the gallery's public signals.`]}),`
`,(0,f.jsx)(i,{of:u}),`
`,(0,f.jsxs)(t.p,{children:[`For more info about `,(0,f.jsx)(t.code,{children:`gallerySlot`}),`, see the `,(0,f.jsx)(t.a,{href:`/docs/documentations-slot--docs`,children:`Gallery Slot`}),` page.`]}),`
`,(0,f.jsx)(t.h2,{id:`api`,children:`API`}),`
`,(0,f.jsx)(r,{of:d})]})}function MDXContent(e={}){let{wrapper:t}={...o(),...e.components};return t?(0,f.jsx)(t,{...e,children:(0,f.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var f;function init_Counter(){return(init_Counter=e((()=>{f=t(),s(),a(),c()})))()}init_Counter();export{MDXContent as default};