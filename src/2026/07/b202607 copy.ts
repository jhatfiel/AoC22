import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

type Item = {
    name: string
    x?: number
    y?: number
    b1: string[]
    b2: string[]
    oi: string[]
    ox: number[]
    oy: number[]
    related: string[]
}

export class b202607 extends AoCPuzzle {
    items: Map<string, Item> = new Map();
    sampleMode(): void { };

    getItem(name: string): Item {
        let item = this.items.get(name);
        if (!item) {
            item = {name, related: [], b1: [], b2: [], oi: [], ox: [], oy: []};
            this.items.set(name, item);
        }
        return item;
    }

    _loadData(lines: string[]) {
        for (let line of lines) {
            let [name, rest] = line.split(' is ');
            let item = this.getItem(name);

            if (rest.startsWith('at')) {
                if (item.x || item.y) {
                    throw new Error(`Already had an at for ${name}!!`);
                }
                [item.x, item.y] = rest.substring(3).split(',').map(Number);
            } else if (rest.startsWith('between')) {
                let [b1, b2] = rest.substring(8).split(' and ');
                // is this bad?? Because it does happen (see JCJJQF with KTQC or QSMQH)
                //if (item.b1.indexOf(b1) !== -1 || item.b2.indexOf(b2) !== -1) {
                    //throw new Error(`${name} is between ${b1} or ${b2} already??`);
                //}
                item.b1.push(b1);
                item.b2.push(b2);

                if (!item.related.includes(b1)) item.related.push(b1);
                if (!item.related.includes(b2)) item.related.push(b2);

                let i1 = this.getItem(b1);
                if (!i1.related.includes(name)) i1.related.push(name);
                if (!i1.related.includes(b2)) i1.related.push(b2);

                let i2 = this.getItem(b2);
                if (!i2.related.includes(name)) i2.related.push(name);
                if (!i2.related.includes(b1)) i2.related.push(b1);
            } else {
                let arr = rest.split(' ');
                let [ox, oy] = arr[0].split(',').map(Number);
                let oi = arr[2];
                //if (!item.related.includes(oi)) item.related.push(oi);
                item.oi.push(oi);
                item.ox.push(ox);
                item.oy.push(oy);

                let oiItem = this.getItem(oi);
                //if (!oiItem.related.includes(name)) oiItem.related.push(name);
                oiItem.oi.push(name);
                oiItem.ox.push(-ox);
                oiItem.oy.push(-oy);
            }
        }
    }

    resolve(name: string, chain: Set<string> = new Set()): Item|undefined {
        let item = this.items.get(name);
        if (!item) throw new Error(`Unknown item: ${name}`);
        if (chain.has(name)) return item; // we've already tried to figure this one out
        let pad = ''.padStart(chain.size, '.');
        console.log(`${pad} === resolve(${name}): ${JSON.stringify(item)}...`);
        if (item.x !== undefined && item.y !== undefined) return item; // we know where this one is

        let newChain = new Set(chain).add(name);

        item.related.forEach(n => this.resolve(n, newChain));
        if (item.x == undefined || item.y == undefined) {
            for (let i=0; i<item.b1.length && !item.x && !item.y; i++) {
                // between two nodes
                // TMP console.log(`${pad} checking between ${item.b1[i]} and ${item.b2[i]}`);
                let i1 = this.resolve(item.b1[i], newChain);
                let i2 = this.resolve(item.b2[i], newChain);
                // TMP console.log(`${pad} i1=${JSON.stringify(i1)}`);
                // TMP console.log(`${pad} i2=${JSON.stringify(i2)}`);
                if (i1 && i2 && i1.x && i2.x && i1.y && i2.y) {
                    // found the between nodes, good to go
                    console.log(`${pad} found between ${item.b1[i]} and ${item.b2[i]}`);
                    item.x = (i1.x+i2.x)/2;
                    item.y = (i1.y+i2.y)/2;
                } else if (i1 && i2 && i2.x && i2.y && !i1.x && item.oi.indexOf(i1.name) !== -1) {
                    let oiIdx = item.oi.indexOf(i1.name);
                    let oiNode = this.items.get(i1.name);
                    if (!oiNode) throw new Error(`Unknown item: ${i1.name}`);
                    console.log(`${pad} found between ${i1.name} and ${i2.name}, via offset`);
                    item.x = i2.x-item.ox[oiIdx];
                    item.y = i2.y-item.oy[oiIdx];
                } else if (i1 && i2 && i1.x && i1.y && !i2.x && item.oi.indexOf(i2.name) !== -1) {
                    let oiIdx = item.oi.indexOf(i2.name);
                    let oiNode = this.items.get(i2.name);
                    if (!oiNode) throw new Error(`Unknown item: ${i2.name}`);
                    console.log(`${pad} found between ${i1.name} and ${i2.name}, via offset`);
                    item.x = i1.x-item.ox[oiIdx];
                    item.y = i1.y-item.oy[oiIdx];
                }
                
            }
            for (let i=0; i<item.oi.length && !item.x && !item.y; i++) {
                // offset from somebody
                // TMP console.log(`${pad} checking offset ${item.oi[i]}`);
                let i1 = this.resolve(item.oi[i], newChain);
                if (i1 && i1.x && i1.y) {
                    // found the offset
                    console.log(`${pad} found ${item.ox[i]},${item.oy[i]} away from ${item.oi[i]} (${i1.x},${i1.y})`);
                    item.x = i1.x+item.ox[i];
                    item.y = i1.y+item.oy[i];
                }
            }
        }

        // we now know where item is?
        if (item.x && item.y) {
            // update everyone related to this item...
            this.propogate(item.name);
        } else {
            // TMP console.log(`Still don't know where ${name} is`);
            return item;
        }

        return item;
    }

    propogate(name: string) {
        let item = this.items.get(name);
        if (!item) throw new Error(`propogate couldn't find ${name}???`);
        if (!item.x || !item.y) return;

        for (let i=0; i<item.b1.length; i++) {
            let i1 = this.items.get(item.b1[i]);
            if (!i1) throw new Error(`propogate for ${name} couldn't find 'between' node ${item.b1[i]}`);
            let i2 = this.items.get(item.b2[i]);
            if (!i2) throw new Error(`propogate for ${name} couldn't find 'between' node ${item.b2[i]}`);
            if (!i1.x && i2.x && i2.y) {
                i1.x = item.x*2 - i2.x;
                i1.y = item.y*2 - i2.y;
                console.log(`Propogating(${name}) found where ${item.b1[i]} is (${i1.x},${i1.y})!!`);
                this.propogate(item.b1[i]);
            }
            if (!i2.x && i1.x && i1.y) {
                i2.x = item.x*2 - i1.x;
                i2.y = item.y*2 - i1.y;
                console.log(`Propogating(${name}) found where ${item.b2[i]} is (${i2.x},${i2.y})!!`);
                this.propogate(item.b2[i]);
            }
        }
        for (let i=0; i<item.oi.length; i++) {
            // offset from somebody
            let oi = this.items.get(item.oi[i]);
            if (!oi) throw new Error(`propogate for ${name} couldn't find 'away from' node ${item.oi[i]}`);
            if (!oi.x) {
                oi.x = item.x - item.ox[i];
                oi.y = item.y - item.ox[i];
                console.log(`Propogating(${name}) found where ${item.b2[i]} is (${oi.x},${oi.y})!!`);
                this.propogate(item.b2[i]);
            }
        }

    }

    _runStep(): boolean {
        let moreToDo = false;
        // let shovel = this.resolve('SHOVEL');
        // console.log(`Shovel is at ${shovel?.x},${shovel?.y}`);
        console.log(JSON.stringify(this.items.get('WMTQW')));
        console.log(JSON.stringify(this.items.get('KWHN')));

        console.log(`Finding "X"`);
        let X = this.resolve('X');
        console.log(JSON.stringify(X));
        //console.log(JSON.stringify(this.resolve('A')));
        //console.log(JSON.stringify(this.resolve('B')));
        // console.log(JSON.stringify(this.items.get('DWPWBJ')));
        // console.log(JSON.stringify(this.items.get('FCKWMG')));
        // console.log(JSON.stringify(this.items.get('CF')));

        if (!moreToDo) {
            this.result = ``;
        }
        return moreToDo;
    }
}