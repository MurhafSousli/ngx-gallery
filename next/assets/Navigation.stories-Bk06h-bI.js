import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{i as n,n as r,o as i,t as a}from"./preview-ByIPE7r-.js";import{m as o,n as s,p as c,t as l}from"./gallery.module-BlXPZk6I.js";import{n as u,t as d}from"./slides.service-BoaWBo9g.js";var f=t({NavigationExample:()=>m,OutsideNavExample:()=>h,__namedExportsOrder:()=>g}),p,m,h,g;function init_Navigation_stories(){return(init_Navigation_stories=e((()=>{a(),n(),s(),o(),u(),p=r.meta({title:`Documentations/Navigation`,component:c,decorators:[i({imports:[l]})],args:{showDisabledButtons:!1,outside:!1},argTypes:{outside:{control:`boolean`,table:{defaultValue:{summary:`false`}}},showDisabledButtons:{control:`boolean`,table:{defaultValue:{summary:`false`}}}}}),m=p.story({name:`Navigation`,loaders:[async()=>({items:await d()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav [showDisabledButtons]="showDisabledButtons" [outside]="outside"/>
      </gallery>
    `})}),h=p.story({tags:[`!dev`],loaders:[async()=>({items:await d()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav outside showDisabledButtons/>
      </gallery>
    `})}),g=[`NavigationExample`,`OutsideNavExample`],m.input.parameters={...m.input.parameters,docs:{...m.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Navigation',
  loaders: [
    async () => ({
      items: await getSlides(),
    }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav [showDisabledButtons]="showDisabledButtons" [outside]="outside"/>
      </gallery>
    \`,
  })
})`,...m.input.parameters?.docs?.source}}},h.input.parameters={...h.input.parameters,docs:{...h.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav outside showDisabledButtons/>
      </gallery>
    \`,
  }),
})`,...h.input.parameters?.docs?.source}}}})))()}export{init_Navigation_stories as i,f as n,h as r,m as t};