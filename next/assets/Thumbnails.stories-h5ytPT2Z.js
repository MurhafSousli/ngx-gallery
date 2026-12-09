import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{D as n,E as r}from"./emotion-DWh7N5LM.js";import{i,n as a,o,t as s}from"./preview-_0HAJre3.js";import{a as c,i as l}from"./angular-platform-C4P9DZi2.js";import{c as u,n as d,s as f,t as p}from"./gallery.module-v2_71zyY.js";import{n as m,t as h}from"./images.service-B5BzzB4S.js";import{n as g,t as _}from"./slides.service-BoaWBo9g.js";import{n as v,t as y}from"./helper-CTNnW08E.js";var b=t({ThumbAutosizeExample:()=>E,ThumbDetachedExample:()=>D,ThumbFloatingExample:()=>w,ThumbNavExample:()=>O,ThumbPositionExample:()=>T,Thumbnails:()=>C,__namedExportsOrder:()=>k}),x,S,C,w,T,E,D,O,k;function init_Thumbnails_stories(){return(init_Thumbnails_stories=e((()=>{r(),s(),i(),c(),d(),u(),m(),g(),v(),n(),{fn:x}=__STORYBOOK_MODULE_TEST__,S=a.meta({title:`Documentations/Thumbnails`,component:f,decorators:[o({imports:[p,l]})],args:{position:`bottom`,itemSize:120,thickness:90,itemsPerView:1,gap:1,scrollBehavior:`smooth`,scrollDuration:268,steps:`page`,loop:!1,detach:!1,floating:!1,snapAlign:`center`,forceSnap:!1,disableScroll:!1,disableMouseScroll:!1,activeIndexChange:x(),anchorIndexChange:x()},argTypes:{...y,thickness:{control:{type:`number`,min:0,step:10},table:{defaultValue:{summary:`90`}}},detach:{control:`boolean`,table:{defaultValue:{summary:`false`}}},floating:{control:`boolean`,table:{defaultValue:{summary:`false`}}},position:{control:`radio`,options:[`top`,`bottom`,`start`,`end`],table:{type:{summary:`'top' | 'bottom' | 'start' | 'end'`},defaultValue:{summary:`'bottom'`}}},orientation:{control:!1,table:{type:{summary:`signal<'horizontal' | 'vertical'>`},defaultValue:{summary:null}}},resizeDebounceTime:{control:!1,table:{disable:!0}},scrollEase:{control:!1,table:{disable:!0}}}}),C=S.story({loaders:[async()=>({items:await h(`Glossy`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs [position]="position"
                        [gap]="gap"
                        [initialIndex]="initialIndex"
                        [thickness]="thickness"
                        [itemSize]="itemSize"
                        [itemsPerView]="itemsPerView"
                        [snapAlign]="snapAlign"
                        [forceSnap]="forceSnap"
                        [scrollBehavior]="scrollBehavior"
                        [scrollDuration]="scrollDuration"
                        [disableMouseScroll]="disableMouseScroll"
                        [disableScroll]="disableScroll"
                        [detach]="detach"
                        [loop]="loop"
                        [floating]="floating">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `})}),w=S.story({tags:[`!dev`],loaders:[async()=>({items:await _(10)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" style="gap: 10px" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-thumbs floating itemSize="10" thickness="10" gap="6" style="margin: 16px">
          <button *galleryItemDef="let item" galleryThumbClick class="slide dot-thumb"></button>
        </gallery-thumbs>
      </gallery>
    `,styles:[`
      :host ::ng-deep .g-slider-item.g-active-item .slide.dot-thumb {
        box-shadow: inset 0 0 0 2px #fff;
        background-color: rgb(40, 148, 255);
      }

      :host ::ng-deep .g-slider-item .slide.dot-thumb {
        background-color: #fff;
      }
    `]})}),T=S.story({tags:[`!dev`],loaders:[async()=>({items:await _()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-thumbs position="start" itemSize="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
        </gallery-thumbs>
      </gallery>
    `,styles:[`
      .gallery-example {
        height: 300px !important;
      }
    `]})}),E=S.story({tags:[`!dev`],loaders:[async()=>({items:await h(`flowers`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs itemSize="auto">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `})}),D=S.story({tags:[`!dev`],loaders:[async()=>({items:await h(`rocket`)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs detach>
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `})}),O=S.story({tags:[`!dev`],loaders:[async()=>({items:await _(16)})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example g-glass-theme" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-nav/>

        <gallery-thumbs itemSize="90" thickness="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
          <gallery-nav/>
        </gallery-thumbs>
      </gallery>
    `,styles:[`
      gallery {
        height: 300px !important;
      }
    `]})}),k=[`Thumbnails`,`ThumbFloatingExample`,`ThumbPositionExample`,`ThumbAutosizeExample`,`ThumbDetachedExample`,`ThumbNavExample`],C.input.parameters={...C.input.parameters,docs:{...C.input.parameters?.docs,source:{originalSource:`meta.story({
  loaders: [
    async () => ({ items: await getHDImages('Glossy') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs [position]="position"
                        [gap]="gap"
                        [initialIndex]="initialIndex"
                        [thickness]="thickness"
                        [itemSize]="itemSize"
                        [itemsPerView]="itemsPerView"
                        [snapAlign]="snapAlign"
                        [forceSnap]="forceSnap"
                        [scrollBehavior]="scrollBehavior"
                        [scrollDuration]="scrollDuration"
                        [disableMouseScroll]="disableMouseScroll"
                        [disableScroll]="disableScroll"
                        [detach]="detach"
                        [loop]="loop"
                        [floating]="floating">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    \`,
  })
})`,...C.input.parameters?.docs?.source}}},w.input.parameters={...w.input.parameters,docs:{...w.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides(10) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example" style="gap: 10px" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-thumbs floating itemSize="10" thickness="10" gap="6" style="margin: 16px">
          <button *galleryItemDef="let item" galleryThumbClick class="slide dot-thumb"></button>
        </gallery-thumbs>
      </gallery>
    \`,
    styles: [\`
      :host ::ng-deep .g-slider-item.g-active-item .slide.dot-thumb {
        box-shadow: inset 0 0 0 2px #fff;
        background-color: rgb(40, 148, 255);
      }

      :host ::ng-deep .g-slider-item .slide.dot-thumb {
        background-color: #fff;
      }
    \`]
  }),
})`,...w.input.parameters?.docs?.source}}},T.input.parameters={...T.input.parameters,docs:{...T.input.parameters?.docs,source:{originalSource:`meta.story({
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

        <gallery-thumbs position="start" itemSize="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
        </gallery-thumbs>
      </gallery>
    \`,
    styles: [\`
      .gallery-example {
        height: 300px !important;
      }
    \`]
  }),
})`,...T.input.parameters?.docs?.source}}},E.input.parameters={...E.input.parameters,docs:{...E.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({
      items: await getHDImages('flowers'),
    }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs itemSize="auto">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    \`,
  }),
})`,...E.input.parameters?.docs?.source}}},D.input.parameters={...D.input.parameters,docs:{...D.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getHDImages('rocket') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs detach>
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    \`,
  }),
})`,...D.input.parameters?.docs?.source}}},O.input.parameters={...O.input.parameters,docs:{...O.input.parameters?.docs,source:{originalSource:`meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides(16) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: \`
      <gallery class="gallery-example g-glass-theme" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-nav/>

        <gallery-thumbs itemSize="90" thickness="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
          <gallery-nav/>
        </gallery-thumbs>
      </gallery>
    \`,
    styles: [\`
      gallery {
        height: 300px !important;
      }
    \`]
  }),
})`,...O.input.parameters?.docs?.source}}}})))()}export{C as a,T as i,w as n,b as o,O as r,init_Thumbnails_stories as s,E as t};