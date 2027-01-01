// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
import fs from 'node:fs'

// The game and browser tests share a single script. Keep world first for the
// renderer and shared imports, and race last because it starts the game loop.
export const modules=['world','track','car','truck','scenery','pass','canyon','details','weather','handling','ghost','options','keys','input','camera','guide','timing','online','race']
export function gameSource(){
 return modules.map(name=>fs.readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8')).join('\n')
}
