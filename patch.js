const fs = require('fs');
const stations = JSON.parse(fs.readFileSync('stations.json'));
let data = fs.readFileSync('bengaluru-map/src/lib/metroData.ts', 'utf8');
let updated = 0;
data = data.replace(/{ id: '([^']+)',\s*name: '([^']+)',\s*lat: ([\d.]+),\s*lon: ([\d.]+)([^}]+)}/g, (match, id, name, lat, lon, rest) => {
  const searchNames = [name.toLowerCase(), id.replace(/_/g, ' ').toLowerCase()];
  let coords = null;
  for (let sn of searchNames) {
    if (stations[sn]) {
      coords = stations[sn];
      break;
    }
    for (const [k,v] of Object.entries(stations)) {
      if (k.includes(sn) || sn.includes(k.split(' ')[0])) {
        coords = v;
        break;
      }
    }
    if (coords) break;
  }
  if (coords) {
    updated++;
    return `{ id: '${id}', name: '${name}', lat: ${coords[1]}, lon: ${coords[0]}${rest}}`;
  }
  return match;
});
fs.writeFileSync('bengaluru-map/src/lib/metroData.ts', data);
console.log('Updated ' + updated + ' stations');
