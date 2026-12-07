import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,n as r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{n as s,r as c,t as l}from"./Global-options.stories-C7P9NV5e.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,...a(),...e.components};return(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(n,{title:`Documentations/Global Options`,of:s}),`
`,(0,u.jsx)(t.h1,{id:`global-options`,children:`Global Options`}),`
`,(0,u.jsx)(t.p,{children:`All configuration options for the gallery component and its subcomponents (such as the slider, thumbnails, navigation, and counter) can be managed globally in one place.`}),`
`,(0,u.jsxs)(t.p,{children:[`You can define the default behavior for all gallery instances across your application using the `,(0,u.jsx)(t.code,{children:`provideGalleryOptions`}),` provider.
This ensures a consistent experience and reduces the need for repeated property binding.`]}),`
`,(0,u.jsx)(t.pre,{children:(0,u.jsx)(t.code,{className:`language-ts`,children:`import { provideGalleryOptions } from 'ng-gallery';

export const appConfig = {
  providers: [
    provideGalleryOptions({
      // Example: Enable loop and set a custom gap
      loop: true,
      gap: 10,
      thumbPosition: 'left'
    })
  ]
};
`})}),`
`,(0,u.jsx)(t.h2,{id:`options-reference`,children:`Options Reference`}),`
`,(0,u.jsx)(t.p,{children:`The following table details all available configuration properties, grouped by their functional area (Slider, Thumbnails, Player, etc.).`}),`
`,(0,u.jsx)(r,{of:l})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,u.jsx)(t,{...e,children:(0,u.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var u;function init_Global_options(){return(init_Global_options=e((()=>{u=t(),o(),i(),c()})))()}init_Global_options();export{MDXContent as default};