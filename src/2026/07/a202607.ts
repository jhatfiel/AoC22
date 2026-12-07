import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

type Item = {
    name: string
    x?: number
    y?: number
    b1?: string
    b2?: string
    ox?: number
    oy?: number
}

export class a202607 extends AoCPuzzle {
    items: Map<string, Item> = new Map();
    sampleMode(): void { };

    _loadData(lines: string[]) {
        for (let line of lines) {
            console.log(line);
            let [name, rest] = line.split(' is ');
            let x: number|undefined = undefined;
            let y: number|undefined = undefined;
            let b1: string|undefined = undefined;
            let b2: string|undefined = undefined;
            let ox: number|undefined = undefined;
            let oy: number|undefined = undefined;

            if (rest.startsWith('at')) {
                [x, y] = rest.substring(3).split(',').map(Number);
            } else if (rest.startsWith('between')) {
                [b1, b2] = rest.substring(8).split(' and ');
            } else {
                let arr = rest.split(' ');
                [ox, oy] = arr[0].split(',').map(Number);
                b1 = arr[2];
            }
        
            this.items.set(name, {name, x, y, b1, b2, ox, oy});
            console.log(JSON.stringify({name, x, y, b1, b2, ox, oy}));
        }
    }

    resolve(name: string): {x: number, y: number} {
        let item = this.items.get(name);
        if (!item) return {x: -1, y: -1};
        let x: number;
        let y: number;
        if (item.x == undefined || item.y == undefined) {
            if (item.ox !== undefined && item.oy !== undefined) {
                // offset from somebody
                let i1 = this.resolve(item.b1!);
                x = i1.x+item.ox;
                y = i1.y+item.oy;
            } else {
                // between two nodes
                let i1 = this.resolve(item.b1!);
                let i2 = this.resolve(item.b2!);
                x = (i1.x+i2.x)/2;
                y = (i1.y+i2.y)/2;
            }
        } else {
            x = item.x;
            y = item.y;
        }

        return {x, y};
    }

    _runStep(): boolean {
        let moreToDo = false;
        let shovel = this.resolve('SHOVEL');
        if (!moreToDo) {
            this.result = `${shovel.x},${shovel.y}`;
        }
        return moreToDo;
    }
}