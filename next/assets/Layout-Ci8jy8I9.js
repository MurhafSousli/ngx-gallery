import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,r,u as i}from"./blocks-T_-gSJhu.js";import{i as a,r as o}from"./react-D14ha_i1.js";import{i as s,n as c,o as l,r as u,s as d,t as f}from"./Layout.stories-7Ynfil1k.js";function _createMdxContent(e){let t={blockquote:`blockquote`,code:`code`,h1:`h1`,h2:`h2`,p:`p`,...a(),...e.components};return(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)(n,{title:`Documentations/Layout`}),`
`,(0,p.jsx)(t.h1,{id:`layout-configuration`,children:`Layout Configuration`}),`
`,(0,p.jsxs)(t.p,{children:[`Use `,(0,p.jsx)(t.code,{children:`itemSize`}),` or `,(0,p.jsx)(t.code,{children:`itemsPerView`}),` to control how the gallery is arranged.`]}),`
`,(0,p.jsxs)(t.p,{children:[(0,p.jsx)(t.code,{children:`itemSize`}),` is the preferred option when you want to define the size of each item directly.
If `,(0,p.jsx)(t.code,{children:`itemSize`}),` is set, `,(0,p.jsx)(t.code,{children:`itemsPerView`}),` is ignored.`]}),`
`,(0,p.jsxs)(t.p,{children:[`Use `,(0,p.jsx)(t.code,{children:`itemsPerView`}),` when you want the gallery to show a specific number of items at once.
When `,(0,p.jsx)(t.code,{children:`itemSize`}),` is not set, the gallery falls back to `,(0,p.jsx)(t.code,{children:`itemsPerView`}),`, which defaults to `,(0,p.jsx)(t.code,{children:`1`}),`.`]}),`
`,(0,p.jsxs)(t.p,{children:[`The `,(0,p.jsx)(t.code,{children:`gap`}),` input can be used to add spacing between items.`]}),`
`,(0,p.jsx)(t.h2,{id:`examples`,children:`Examples`}),`
`,(0,p.jsx)(t.p,{children:`Default example, display a single item per view:`}),`
`,(0,p.jsx)(r,{of:c}),`
`,(0,p.jsxs)(t.p,{children:[`Use `,(0,p.jsx)(t.code,{children:`itemsPerView="3"`}),` to display 3 items per view:`]}),`
`,(0,p.jsx)(r,{of:l}),`
`,(0,p.jsxs)(t.p,{children:[`Use `,(0,p.jsx)(t.code,{children:`itemsPerView="1.4"`}),` when you want a proportional layout:`]}),`
`,(0,p.jsx)(r,{of:s}),`
`,(0,p.jsxs)(t.p,{children:[`Use a fixed item size `,(0,p.jsx)(t.code,{children:`itemSize="150"`})]}),`
`,(0,p.jsx)(r,{of:u}),`
`,(0,p.jsxs)(t.p,{children:[`Let the item size be determined automatically: `,(0,p.jsx)(t.code,{children:`itemSize="auto"`})]}),`
`,(0,p.jsx)(r,{of:f}),`
`,(0,p.jsxs)(t.blockquote,{children:[`
`,(0,p.jsxs)(t.p,{children:[`The same layout behavior applies to both `,(0,p.jsx)(t.code,{children:`gallery`}),` and `,(0,p.jsx)(t.code,{children:`gallery-thumbs`}),`.`]}),`
`]})]})}function MDXContent(e={}){let{wrapper:t}={...a(),...e.components};return t?(0,p.jsx)(t,{...e,children:(0,p.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var p;function init_Layout(){return(init_Layout=e((()=>{p=t(),o(),i(),d()})))()}init_Layout();export{MDXContent as default};