import fs from 'node:fs'

// The offline build and the instrumented browser tests execute the same source.
export const modules=['world','track','car','scenery','pass','canyon','details','weather','handling','ghost','options','input','camera','guide','timing','online','race']
export function gameSource(){
 return modules.map(name=>fs.readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8')).join('\n')
}
