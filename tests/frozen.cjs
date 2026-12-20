// Exercise the exact patch and controller assembled by build.py.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

module.exports = function frozen(device, file) {
    const config = require('../devices/'+device+'/device.json');
    const dir = process.env.WRAPPER_DIR || path.join(__dirname,'../dist/v2');
    const base = file || path.join(dir,config.name+'.amxd');
    const b = fs.readFileSync(base), archive = b.subarray(32);
    assert.equal(b.readUInt32LE(28),archive.length);
    const entries = new Map();
    function chunks(buf) {
        const result = [];
        for(let i=0;i<buf.length;) {
            const size=buf.readUInt32BE(i+4);
            assert(size>=8 && size<=buf.length-i);
            result.push([buf.toString('ascii',i,i+4),buf.subarray(i+8,i+size)]); i+=size;
        }
        return result;
    }
    const table=chunks(archive.subarray(archive.readUInt32BE(12)))[0];
    assert.equal(table[0],'dlst');
    for(const [type,entry] of chunks(table[1])) {
        const tags=Object.fromEntries(chunks(entry));
        const name=tags.fnam.toString().replace(/\0+$/,'');
        const offset=tags.of32.readUInt32BE(), size=tags.sz32.readUInt32BE();
        entries.set(name,archive.subarray(offset,offset+size));
    }
    const patch=JSON.parse(entries.get(path.basename(base)).toString().replace(/\0+$/,'')).patcher;
    const boxes=Object.fromEntries(patch.boxes.map(({box:b})=>[b.varname,b]));
    return {patch, boxes, entries};
};
