// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
import {build} from 'esbuild'
import fs from 'node:fs'
const licenses=['ws','three'].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
await build({entryPoints:['server/main.mjs'],bundle:true,platform:'node',target:'node18',outfile:'server.cjs',minify:true,legalComments:'inline',banner:{js:'// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.\n// APEX GT multiplayer server. Edit server/main.mjs and server/hub.mjs, then run npm run build.\n/*\n'+licenses+'\n*/'}})
