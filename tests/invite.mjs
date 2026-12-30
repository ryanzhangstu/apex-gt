import {lanHosts} from '../server/lan.mjs'
import assert from 'node:assert/strict'
const adapter=address=>[{address,internal:false,family:'IPv4'}]
const network={utun1024:adapter('198.18.0.1'),tun0:adapter('10.0.0.33'),bridge0:adapter('192.168.64.1'),en0:adapter('10.51.1.2')}
assert.deepEqual(lanHosts(network,'0.0.0.0',8787),['http://10.51.1.2:8787/','http://192.168.64.1:8787/'])
assert.deepEqual(lanHosts(network,'127.0.0.1',8787),[])
assert.deepEqual(lanHosts(network,'10.51.1.2',8888),['http://10.51.1.2:8888/'])
console.log('LAN address selection OK')
