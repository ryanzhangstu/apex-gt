// APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
// Prefer a physical Wi-Fi or Ethernet adapter. Tunnel and container interfaces
// are often reachable only on the host, even when they have a private address.
export function lanHosts(interfaces,bind,port){
 const rows=[]
 for(const [dev,ips] of Object.entries(interfaces)){
  if(/^(utun|tun|tap|lo\d|vpn|awdl|llw|veth|docker|vbox|vmnet|virbr|tailscale|wg\d|zt\w|virtual|vEthernet)/i.test(dev))continue
  for(const {family,address,internal} of ips){
   if(internal||family!=='IPv4'||(bind!=='0.0.0.0'&&address!==bind))continue
   if(!/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))continue
   rows.push({url:'http://'+address+':'+port+'/',priority:/^(en0$|wi-?fi|wlan|wl)/i.test(dev)?0:1})
  }
 }
 return rows.sort((a,b)=>a.priority-b.priority).map(row=>row.url)
}
