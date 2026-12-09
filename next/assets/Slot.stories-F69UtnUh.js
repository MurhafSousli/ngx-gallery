import{n as e,r as t}from"./rolldown-runtime-BysEHYfo.js";import{i as n,n as r,o as i,t as a}from"./preview-_0HAJre3.js";import{_ as o,n as s,t as c,v as l}from"./gallery.module-v2_71zyY.js";import{n as u,t as d}from"./slides.service-BoaWBo9g.js";var f=t({Slot:()=>m,__namedExportsOrder:()=>h}),p,m,h;function init_Slot_stories(){return(init_Slot_stories=e((()=>{n(),l(),s(),a(),u(),p=r.meta({title:`Documentations/Slot`,component:o,decorators:[i({imports:[c]})],args:{gallerySlot:`center`,gallerySlotAlign:`center`,gallerySlotJustify:`center`},argTypes:{gallerySlot:{control:`select`,options:[`center`,`top`,`bottom`,`start`,`end`],table:{type:{summary:`'center' | 'top' | 'bottom' | 'start' | 'end'`},defaultValue:{summary:`'center'`}}},gallerySlotAlign:{control:`select`,options:[`start`,`end`,`center`,`stretch`],table:{type:{summary:`'start' | 'end' | 'center' | 'stretch'`},defaultValue:{summary:`'center'`}}},gallerySlotJustify:{control:`select`,options:[`start`,`end`,`center`,`stretch`],table:{type:{summary:`'start' | 'end' | 'center' | 'stretch'`},defaultValue:{summary:`'center'`}}}}}),m=p.story({name:`Slot`,loaders:[async()=>({items:await d()})],render:(e,{loaded:{items:t}})=>({props:{...e,items:t},template:`
      <gallery class="gallery-example" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <div class="static-panel"
             [gallerySlot]="gallerySlot"
             [gallerySlotAlign]="gallerySlotAlign"
             [gallerySlotJustify]="gallerySlotJustify">
          Static Content
        </div>
      </gallery>
    `,styles:[`
      .gallery-example {
        height: 300px !important;
      }
      .static-panel {
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0 0 0 / 0.5);
        border: 1px solid black;
        font-size: 20px;
        font-family: monospace, monospace;
        width: 250px;
        height: 75px;
        color: coral;
      }
    `]})}),h=[`Slot`],m.input.parameters={...m.input.parameters,docs:{...m.input.parameters?.docs,source:{originalSource:`meta.story({
  name: 'Slot',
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

        <div class="static-panel"
             [gallerySlot]="gallerySlot"
             [gallerySlotAlign]="gallerySlotAlign"
             [gallerySlotJustify]="gallerySlotJustify">
          Static Content
        </div>
      </gallery>
    \`,
    styles: [\`
      .gallery-example {
        height: 300px !important;
      }
      .static-panel {
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0 0 0 / 0.5);
        border: 1px solid black;
        font-size: 20px;
        font-family: monospace, monospace;
        width: 250px;
        height: 75px;
        color: coral;
      }
    \`]
  })
})`,...m.input.parameters?.docs?.source}}}})))()}export{f as n,init_Slot_stories as r,m as t};