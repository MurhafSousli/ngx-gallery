import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,n as r,r as i,u as a}from"./blocks-T_-gSJhu.js";import{i as o,r as s}from"./react-D14ha_i1.js";import{a as c,c as l,i as u,l as d,n as f,o as p,r as m,s as h,t as g}from"./Thumbnails.stories-D5kpDzJA.js";function _createMdxContent(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,pre:`pre`,...o(),...e.components};return(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(n,{title:`Thumbnails`,of:l}),`
`,(0,_.jsx)(t.h1,{id:`thumbnails`,children:`Thumbnails`}),`
`,(0,_.jsx)(t.p,{children:`Thumbnails are an integral part of the gallery component, offering multiple customization options for appearance and behavior.`}),`
`,(0,_.jsx)(t.h2,{id:`thumbnail-position`,children:`Thumbnail position`}),`
`,(0,_.jsxs)(t.p,{children:[`There are four positioning choices are available for thumbnails: `,(0,_.jsx)(t.code,{children:`top`}),`, `,(0,_.jsx)(t.code,{children:`bottom`}),`, `,(0,_.jsx)(t.code,{children:`start`}),` and `,(0,_.jsx)(t.code,{children:`end`}),`.`]}),`
`,(0,_.jsxs)(t.p,{children:[`The orientation is automatically selected for the: horizontal for `,(0,_.jsx)(t.code,{children:`top`}),` and `,(0,_.jsx)(t.code,{children:`bottom`}),`, and vertical for `,(0,_.jsx)(t.code,{children:`start`}),` and `,(0,_.jsx)(t.code,{children:`end`}),`.`]}),`
`,(0,_.jsx)(i,{of:p}),`
`,(0,_.jsx)(t.h2,{id:`bullets-appearance`,children:`Bullets appearance`}),`
`,(0,_.jsx)(t.p,{children:`Thumbnails can be displayed as dots as an alternative to the default thumbnail images.`}),`
`,(0,_.jsx)(i,{of:m}),`
`,(0,_.jsxs)(t.p,{children:[`By default, the thumbnails are docked to the gallery, but it can overlap the gallery using the `,(0,_.jsx)(t.code,{children:`floating`}),` option.`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs position="bottom" floating>
`})}),`
`,(0,_.jsx)(t.h2,{id:`floating-thumbnails`,children:`Floating thumbnails`}),`
`,(0,_.jsxs)(t.p,{children:[`Thumbnails can float above the gallery content using the `,(0,_.jsx)(t.code,{children:`floating`}),` attribute.`]}),`
`,(0,_.jsx)(i,{of:c}),`
`,(0,_.jsx)(i,{of:g}),`
`,(0,_.jsx)(t.h2,{id:`thumbnails-navigation`,children:`Thumbnails Navigation`}),`
`,(0,_.jsx)(i,{of:u}),`
`,(0,_.jsx)(t.h2,{id:`thumbnails-thickness`,children:`Thumbnails thickness`}),`
`,(0,_.jsxs)(t.p,{children:[`If the thumbnails are horizontal, `,(0,_.jsx)(t.code,{children:`thickness`}),` controls the height of the strip.`]}),`
`,(0,_.jsxs)(t.p,{children:[`If the thumbnails are vertical, `,(0,_.jsx)(t.code,{children:`thickness`}),` controls the width of the strip.`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs [thickness]="80">
`})}),`
`,(0,_.jsx)(t.h2,{id:`customizing-thumbnail-size`,children:`Customizing thumbnail size`}),`
`,(0,_.jsxs)(t.p,{children:[`Thumbnails can be resized using the `,(0,_.jsx)(t.code,{children:`itemSize`}),` and `,(0,_.jsx)(t.code,{children:`thickness`}),`.`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs itemSize="100" thickness="100">
`})}),`
`,(0,_.jsx)(t.h2,{id:`automatic-thumbnail-sizing`,children:`Automatic thumbnail sizing`}),`
`,(0,_.jsxs)(t.p,{children:[`The `,(0,_.jsx)(t.code,{children:`autosize`}),` attribute enables automatic inline thumbnail sizing, ensuring each thumbnail fits its content size.`]}),`
`,(0,_.jsx)(i,{of:f}),`
`,(0,_.jsx)(t.h2,{id:`centralize-active-thumbnail`,children:`Centralize active thumbnail`}),`
`,(0,_.jsxs)(t.p,{children:[`To keep the active thumbnail centered, use the `,(0,_.jsx)(t.code,{children:`centralized`}),` attribute.`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs forceSnap>
`})}),`
`,(0,_.jsx)(t.h2,{id:`scroll-behavior`,children:`Scroll behavior`}),`
`,(0,_.jsxs)(t.p,{children:[`To disable smooth scrolling of thumbnails, set the `,(0,_.jsx)(t.code,{children:`scrollBehavior`}),` attribute to `,(0,_.jsx)(t.code,{children:`auto`}),`.`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs scrollBehavior="auto">
`})}),`
`,(0,_.jsx)(t.h2,{id:`detaching-thumbnails`,children:`Detaching thumbnails`}),`
`,(0,_.jsxs)(t.p,{children:[`Typically, thumbnails adjust to centralize the active item. To disable this behavior `,(0,_.jsx)(t.code,{children:`detachThumbs`}),` as follows:`]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs detach>
`})}),`
`,(0,_.jsx)(t.h2,{id:`disabling-scrolling`,children:`Disabling scrolling`}),`
`,(0,_.jsxs)(t.p,{children:[`To prevent scrolling using wheel, trackpad and touch, use the attribute `,(0,_.jsx)(t.code,{children:`disableScroll`})]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs disableScroll>
`})}),`
`,(0,_.jsx)(t.h2,{id:`disabling-mouse-scrolling`,children:`Disabling mouse scrolling`}),`
`,(0,_.jsxs)(t.p,{children:[`To prevent dragging using the mouse, use the attribute `,(0,_.jsx)(t.code,{children:`disableMouseScroll`})]}),`
`,(0,_.jsx)(t.pre,{children:(0,_.jsx)(t.code,{className:`language-html`,children:`<gallery-thumbs disableMouseScroll>
`})}),`
`,(0,_.jsx)(r,{of:h})]})}function MDXContent(e={}){let{wrapper:t}={...o(),...e.components};return t?(0,_.jsx)(t,{...e,children:(0,_.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var _;function init_Thumbnails(){return(init_Thumbnails=e((()=>{_=t(),s(),a(),d()})))()}init_Thumbnails();export{MDXContent as default};