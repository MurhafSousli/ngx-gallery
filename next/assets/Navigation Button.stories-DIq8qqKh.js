import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{i as n,n as r,o as i,t as a}from"./preview-_0HAJre3.js";import{g as o,h as s,n as c,t as l}from"./gallery.module-v2_71zyY.js";import{n as u,t as d}from"./slides.service-BoaWBo9g.js";var f=t({CustomNavPositionExample:()=>h,CustomNavTemplateExample:()=>m,__namedExportsOrder:()=>g}),p,m,h,g;function init_Navigation_Button_stories(){return(init_Navigation_Button_stories=e((()=>{a(),n(),c(),o(),u(),p=r.meta({component:s,decorators:[i({imports:[l]})]}),m=p.story({tags:[`!dev`],loaders:[async()=>({items:await d()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav>
          <button galleryNavButton="prev">◀ Previous</button>
          <button galleryNavButton="next">Next ▶</button>
        </gallery-nav>
      </gallery>
    `})}),h=p.story({tags:[`!dev`],loaders:[async()=>({items:await d()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <div gallerySlot gallerySlotAlign="end" gallerySlotJustify="end">
          <button galleryNavButton="prev">◀ Previous</button>
          <button galleryNavButton="next">Next ▶</button>
        </div>
      </gallery>
    `})}),g=[`CustomNavTemplateExample`,`CustomNavPositionExample`],m.input.parameters={...m.input.parameters,docs:{...m.input.parameters?.docs,source:{originalSource:`meta.story({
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
        <gallery-nav>
          <button galleryNavButton="prev">◀ Previous</button>
          <button galleryNavButton="next">Next ▶</button>
        </gallery-nav>
      </gallery>
    \`,
  }),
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
        <div gallerySlot gallerySlotAlign="end" gallerySlotJustify="end">
          <button galleryNavButton="prev">◀ Previous</button>
          <button galleryNavButton="next">Next ▶</button>
        </div>
      </gallery>
    \`,
  }),
})`,...h.input.parameters?.docs?.source}}}})))()}export{init_Navigation_Button_stories as i,m as n,f as r,h as t};