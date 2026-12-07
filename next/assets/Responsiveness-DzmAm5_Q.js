import{n as e}from"./rolldown-runtime-BysEHYfo.js";import{s as t}from"./chunk-242VQQM5-AB5UOyML.js";import{l as n,u as r}from"./blocks-T_-gSJhu.js";import{i,r as a}from"./react-D14ha_i1.js";function _createMdxContent(e){let t={a:`a`,code:`code`,h1:`h1`,p:`p`,pre:`pre`,strong:`strong`,...i(),...e.components};return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(n,{title:`Addons/Responsiveness`}),`
`,(0,o.jsx)(t.h1,{id:`responsiveness`,children:`Responsiveness`}),`
`,(0,o.jsxs)(t.p,{children:[`To modify the gallery configuration for smaller screens, including adjustments to thumbnail positioning and size,
`,(0,o.jsx)(t.a,{href:`https://material.angular.dev/cdk/layout/overview`,rel:`nofollow`,children:`Angular CDK Layout`}),` provides an effective solution.`]}),`
`,(0,o.jsx)(t.p,{children:(0,o.jsx)(t.strong,{children:`Example`})}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-html`,children:`<gallery>
  <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

  <gallery-thumbs [position]="layout().thumbPosition"
                  [width]="layout().thumbWidth"
                  [height]="layout().thumbHeight">
    <button *galleryItemDef="let item" galleryThumbClick>
      <img galleryImage [src]="item.thumb" [alt]="item.alt"/>
    </button>
  </gallery-thumbs>
</gallery>
`})}),`
`,(0,o.jsx)(t.pre,{children:(0,o.jsx)(t.code,{className:`language-ts`,children:`@Component({ ... })
export class ResponsiveLayoutComponent {

  private isSmallScreen$ = inject(BreakpointObserver)
    .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
    .pipe(map(result => result.matches));

  private isSmallScreen = toSignal(this.isSmallScreen$, { initialValue: false });

  layout = computed(() => {
    if (this.isSmallScreen()) {
      return {
        thumbPosition: 'bottom',
        thumbWidth: 80,
        thumbHeight: 80
      };
    }
    return {
      thumbPosition: 'start',
      thumbWidth: 120,
      thumbHeight: 90
    };
  })
}
`})})]})}function MDXContent(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,o.jsx)(t,{...e,children:(0,o.jsx)(_createMdxContent,{...e})}):_createMdxContent(e)}var o;function init_Responsiveness(){return(init_Responsiveness=e((()=>{o=t(),a(),r()})))()}init_Responsiveness();export{MDXContent as default};