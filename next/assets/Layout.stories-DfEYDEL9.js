import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{i as n,n as r,o as i,t as a}from"./preview-_0HAJre3.js";import{l as o,n as s,t as c,u as l}from"./gallery.module-v2_71zyY.js";import{n as u,t as d}from"./images.service-B5BzzB4S.js";import{n as f,t as p}from"./slides.service-BoaWBo9g.js";var m=t({AutoItemSizeExample:()=>b,DefaultItemsPerViewExample:()=>g,FixedItemSizeExample:()=>y,FrictionItemsPerViewExample:()=>v,MutlipleItemsPerViewExample:()=>_,__namedExportsOrder:()=>x}),h,g,_,v,y,b,x;function init_Layout_stories(){return(init_Layout_stories=e((()=>{a(),n(),l(),s(),u(),f(),h=r.meta({title:`Documentations/Layout`,component:o,decorators:[i({imports:[c]})]}),g=h.story({tags:[`!dev`],loaders:[async()=>({items:await p()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),_=h.story({tags:[`!dev`],loaders:[async()=>({items:await p()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),v=h.story({tags:[`!dev`],loaders:[async()=>({items:await p()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="1.4" forceSnap>
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),y=h.story({tags:[`!dev`],loaders:[async()=>({items:await p()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemSize="150">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),b=h.story({tags:[`!dev`],loaders:[async()=>({items:await d(`Potrait`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemSize="auto" forceSnap>
          <img *galleryItemDef="let item"
                galleryImage
                [src]="item.src"
                [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `})}),x=[`DefaultItemsPerViewExample`,`MutlipleItemsPerViewExample`,`FrictionItemsPerViewExample`,`FixedItemSizeExample`,`AutoItemSizeExample`],g.input.parameters={...g.input.parameters,docs:{...g.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,...g.input.parameters?.docs?.source}}},_.input.parameters={..._.input.parameters,docs:{..._.input.parameters?.docs,source:{originalSource:`meta.story({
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
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,..._.input.parameters?.docs?.source}}},v.input.parameters={...v.input.parameters,docs:{...v.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="1.4" forceSnap>
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,...v.input.parameters?.docs?.source}}},y.input.parameters={...y.input.parameters,docs:{...y.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" gap="32" itemSize="150">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,...y.input.parameters?.docs?.source}}},b.input.parameters={...b.input.parameters,docs:{...b.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getHDImages('Potrait') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" gap="32" itemSize="auto" forceSnap>
          <img *galleryItemDef="let item"
                galleryImage
                [src]="item.src"
                [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,...b.input.parameters?.docs?.source}}}})))()}export{m as a,v as i,g as n,_ as o,y as r,init_Layout_stories as s,b as t};