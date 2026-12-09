import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{D as n,E as r}from"./emotion-DWh7N5LM.js";import{i,n as a,o,t as s}from"./preview-_0HAJre3.js";import{a as c,i as l}from"./angular-platform-C4P9DZi2.js";import{l as u,n as d,t as f,u as p}from"./gallery.module-v2_71zyY.js";import{n as m,t as h}from"./images.service-B5BzzB4S.js";import{n as g,t as _}from"./slides.service-BoaWBo9g.js";import{n as v,t as y}from"./helper-CTNnW08E.js";var b=t({AutoHeightExample:()=>D,BasicExample:()=>w,GalleryExample:()=>C,GapExample:()=>T,MultipleExample:()=>E,__namedExportsOrder:()=>O}),x,S,C,w,T,E,D,O;function init_Gallery_stories(){return(init_Gallery_stories=e((()=>{r(),s(),i(),c(),p(),d(),m(),g(),v(),n(),{fn:x}=__STORYBOOK_MODULE_TEST__,S=a.meta({title:`Documentations/Gallery`,component:u,decorators:[o({imports:[f,l]})],args:{loop:!1,snapAlign:`center`,forceSnap:!1,disableScroll:!1,disableMouseScroll:!1,itemsPerView:1,gap:1,steps:1,itemSize:null,orientation:`horizontal`,scrollBehavior:`smooth`,scrollDuration:468,resizeDebounceTime:468,scrollEase:{x1:.42,y1:0,x2:.58,y2:1},activeIndexChange:x(),anchorIndexChange:x()},argTypes:{items:{control:!1,table:{defaultValue:{summary:`[]`}}},...y}}),C=S.story({name:`Gallery`,loaders:[async()=>({items:await h(`Boat`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery [items]="items"
               [loop]="loop"
               [gap]="gap"
               [itemsPerView]="itemsPerView"
               [itemSize]="itemSize"
               [steps]="steps"
               [snapAlign]="snapAlign"
               [forceSnap]="forceSnap"
               [resizeDebounceTime]="resizeDebounceTime"
               [orientation]="orientation"
               [scrollDuration]="scrollDuration"
               [scrollBehavior]="scrollBehavior"
               [disableScroll]="disableScroll"
               [disableMouseScroll]="disableMouseScroll"
               (activeIndexChange)="activeIndexChange($event)"
               (anchorIndexChange)="anchorIndexChange($event)">
        <img *galleryItemDef="let item"
             galleryImage
             [src]="item.src"
             [alt]="item.alt"/>

        <gallery-nav/>
      </gallery>
    `})}),w=S.story({tags:[`!dev`],loaders:[async()=>({items:await _()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),T=S.story({tags:[`!dev`],loaders:[async()=>({items:await _()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="1.4" forceSnap>
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),E=S.story({tags:[`!dev`],loaders:[async()=>({items:await _()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `})}),D=S.story({tags:[`!dev`],loaders:[async()=>({items:await h(`newyork`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" autoHeight>
        <div *galleryItemDef="let item; index as i"
             class="slide"
             [style.height.px]="i % 2 == 1 ? 150 : 200">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav outside/>
      </gallery>
    `,styles:[`
      gallery.gallery-example {
        height: unset !important;
      }
    `]})}),O=[`GalleryExample`,`BasicExample`,`GapExample`,`MultipleExample`,`AutoHeightExample`],C.input.parameters={...C.input.parameters,docs:{...C.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Gallery',
  loaders: [
    async () => ({ items: await getHDImages('Boat'), }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery [items]="items"
               [loop]="loop"
               [gap]="gap"
               [itemsPerView]="itemsPerView"
               [itemSize]="itemSize"
               [steps]="steps"
               [snapAlign]="snapAlign"
               [forceSnap]="forceSnap"
               [resizeDebounceTime]="resizeDebounceTime"
               [orientation]="orientation"
               [scrollDuration]="scrollDuration"
               [scrollBehavior]="scrollBehavior"
               [disableScroll]="disableScroll"
               [disableMouseScroll]="disableMouseScroll"
               (activeIndexChange)="activeIndexChange($event)"
               (anchorIndexChange)="anchorIndexChange($event)">
        <img *galleryItemDef="let item"
             galleryImage
             [src]="item.src"
             [alt]="item.alt"/>

        <gallery-nav/>
      </gallery>
    \`,
  })
})`,...C.input.parameters?.docs?.source}}},w.input.parameters={...w.input.parameters,docs:{...w.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    \`,
  }),
})`,...w.input.parameters?.docs?.source}}},T.input.parameters={...T.input.parameters,docs:{...T.input.parameters?.docs,source:{originalSource:`meta.story({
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
})`,...T.input.parameters?.docs?.source}}},E.input.parameters={...E.input.parameters,docs:{...E.input.parameters?.docs,source:{originalSource:`meta.story({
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
})`,...E.input.parameters?.docs?.source}}},D.input.parameters={...D.input.parameters,docs:{...D.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getHDImages('newyork') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" [items]="items" autoHeight>
        <div *galleryItemDef="let item; index as i"
             class="slide"
             [style.height.px]="i % 2 == 1 ? 150 : 200">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav outside/>
      </gallery>
    \`,
    styles: [\`
      gallery.gallery-example {
        height: unset !important;
      }
    \`]
  }),
})`,...D.input.parameters?.docs?.source}}}})))()}export{init_Gallery_stories as a,b as i,w as n,C as r,D as t};