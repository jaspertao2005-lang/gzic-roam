import * as T from 'three'
import forest from '../assets/forest.webp'
import garden from '../assets/garden.webp'
import normal from '../assets/normal.webp'
import bark from '../assets/bark.webp'
import grass from '../assets/grass.webp'
import brick from '../assets/brick.webp'
import paving from '../assets/walk.webp'
import asphalt from '../assets/road.webp'
import wood from '../assets/wood.webp'
import blue from '../assets/sky.webp'
import storm from '../assets/clouds.webp'
import gloam from '../assets/gloam.webp'
import evening from '../assets/dusk.webp'
import courtyard from '../assets/env.webp'
import studio from '../assets/garage.webp'

export const surfaces={}
export async function loadSurfaces(){
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries({forest,garden,normal,bark,grass,brick,paving,asphalt,wood,blue,storm,evening,gloam,courtyard,studio}).map(async ([k,url])=>{
  const t=await loader.loadAsync(url)
  t.name=k
  if(k==='studio'||k==='courtyard'){
   t.mapping=T.EquirectangularReflectionMapping
   t.colorSpace=T.SRGBColorSpace
  }else{
   t.wrapS=T.RepeatWrapping
   if(!['blue','storm','evening','gloam'].includes(k)){
    t.wrapT=T.RepeatWrapping;t.anisotropy=4
   }
  }
  surfaces[k]=t
 }))
}
