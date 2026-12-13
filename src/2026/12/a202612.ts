import { AoCPuzzle } from '../../lib/AoCPuzzle';
import { PriorityHeap } from '../../lib/priorityHeap';

type Steps = {
    LU?: number
    LR?: number
    LD?: number
    UR?: number
    UD?: number
    DR?: number
}

type Room = {
    name: string
    cells: string[][]
    size: number
    steps: Steps[];
}

export class a202612 extends AoCPuzzle {
    rooms = new Map<string, Room>();
    sampleMode(): void { };

    _loadData(lines: string[]) {
        for (let i=0; i<lines.length; i++) {
            let name = lines[i].split('"')[1];
            //console.log(`name=${name}`)
            i++;
            i++;
            let cells: string[][] = [];

            let size = lines[i].length;
            //console.log(`size=${size}`);
            for (let n=0; n<size; n++) {
                cells.push(lines[i].split(''));
                i++;
            }

            i++;
            let grid: string[][] = [];
            for (let n=0; n<size; n++) {
                grid.push(lines[i].split(''));
                i++;
            }

            i++;

            let room = {name, cells, size, steps: this.initializeSteps(grid, size)};
            this.rooms.set(name, room);
            //this.printRoom(room);
        }
    }

    printGrid(grid: string[][]) {
        for (let y=0; y<grid.length; y++) {
            console.log(grid[y].join(''));
        }
    }

    printRoom(room: Room) {
        console.log(`Room name: ${room.name}`);
        this.printGrid(room.cells);
        for (let level=0; level<10; level++) {
            console.log(`Steps[${level}]: ${JSON.stringify(room.steps[level])}`);
        }
    }

    calculateSideToSideDistance(grid: string[][], size: number, start: string, end: string): number {
        let steps = 0;
        let visited = new Set<string>();
        let frontier = new Set([start]);
        //console.log(`calculating steps from ${start} to ${end}...`);

        while (frontier.size) {
            let newFrontier = new Set<string>();
            steps++;
            //console.log(`...${steps}`);
            for (let cell of frontier.values()) {
                //console.log(`${steps.toString().padStart(2)}: Looking at ${cell}`);
                visited.add(cell);
                let x: number = Number(cell.split(',')[0]);
                let y: number = Number(cell.split(',')[1]);

                for (let d of [[1,0],[0,1],[-1,0],[0,-1]]) {
                    let _x = x+d[0];
                    let _y = y+d[1];

                    if (_x>=0 && _y>=0 && _x<size && _y<size && grid[_y][_x] == '.') {
                        let newKey = `${_x},${_y}`;
                        if (newKey == end) return steps;
                        if (!visited.has(newKey)) {
                            //console.log(`${steps.toString().padStart(2)}: Can move to ${newKey}`);
                            newFrontier.add(newKey);
                        }
                    }
                }
            }
            
            frontier = newFrontier;
        }

        // this.printGrid(grid);
        // throw new Error(`Didn't find solution from ${start} to ${end}??`)
        return 999999999999999;
    }

    initializeSteps(grid: string[][], size: number) {
        let m = (size-1)/2;
        let L = `0,${m}`;
        let U = `${m},0`;
        let R = `${size-1},${m}`;
        let D = `${m},${size-1}`;

        return [{
            LU: this.calculateSideToSideDistance(grid, size, L, U),
            LR: this.calculateSideToSideDistance(grid, size, L, R),
            LD: this.calculateSideToSideDistance(grid, size, L, D),
            UR: this.calculateSideToSideDistance(grid, size, U, R),
            UD: this.calculateSideToSideDistance(grid, size, U, D),
            DR: this.calculateSideToSideDistance(grid, size, D, R),
        }, {}, {}, {}, {}, {}, {}, {}, {}, {}];
    }

    getDirKey(start: string, end: string): 'LU'|'LR'|'LD'|'UR'|'UD'|'DR' {
        if ((start == 'L' && end == 'U') || (start == 'U' && end == 'L')) return 'LU';
        if ((start == 'L' && end == 'R') || (start == 'R' && end == 'L')) return 'LR';
        if ((start == 'L' && end == 'D') || (start == 'D' && end == 'L')) return 'LD';
        if ((start == 'U' && end == 'R') || (start == 'R' && end == 'U')) return 'UR';
        if ((start == 'U' && end == 'D') || (start == 'D' && end == 'U')) return 'UD';
        return 'DR';
    }

    getLocKeyFromDir(dir: string, size: number): string {
        let mid = (size-1)/2;
        switch (dir) {
            case 'L': return `0,${mid}`;
            case 'U': return `${mid},0`;
            case 'R': return `${size-1},${mid}`;
            default: return `${mid},${size-1}`;
        }
    }

    getSteps(name: string, level=9, start='L', end='R'): number {
        let room = this.rooms.get(name);
        if (!room) throw new Error(`Can't find room: ${name}`);
        let size = room.size;
        let dirKey = this.getDirKey(start, end);
        if (!room.steps[level][dirKey]) {
            // we know this is a recursive mode because all the mundane steps are filled in already
            //console.log(`Need to calculate level ${name} ${level} ${dirKey}`);
            let startKey = this.getLocKeyFromDir(start, size)
            let [x,y] = startKey.split(',').map(Number);
            startKey += `;${start}`;
            let endKey = this.getLocKeyFromDir(end, size)
            let [ex, ey] = endKey.split(',').map(Number);
            endKey += ';';
            let endName = room.cells[ey][ex];

            type Node = {
                key: string
                x: number
                y: number
                steps: number
                dir: string;
            };
            let ph = new PriorityHeap<Node>((a,b) => a.steps < b.steps);
            let lookup = new Map<string, Node>();
            let visited = new Set<string>();
            const enq = (x: number, y: number, steps: number, dir: string) => {
                if (steps >= 999999999999999) return;
                let key = `${x},${y};${dir}`;
                if (visited.has(key)) return;
                let node = lookup.get(key);
                if (node) {
                    if (steps < node.steps) {
                        //console.log(`          updating ${key} to ${steps} (was ${node.steps})`);
                        node.steps = steps;
                        ph.reorder((o) => o.key == key);
                    }
                } else {
                    node = {key, x, y, steps, dir};
                    //console.log(`          new potential=${JSON.stringify(node)}`);
                    lookup.set(key, node);
                    ph.enqueue(node);
                }
            }
            let node = {key: startKey, x, y, steps: 0, dir: start};
            ph.enqueue(node);
            lookup.set(startKey, node);

            let result = 999999999999999;
            let finalKey = '';
            let finalDir = '';
            while (ph.size()) {
                let {key, x, y, steps, dir} = ph.dequeue();
                visited.add(key);
                let n = room.cells[y][x];
                //console.log(`${steps.toString().padStart(5)}: Looking at ${key} = ${x},${y} (${n})`)
                if (key.startsWith(endKey)) {
                    console.log(`Found ${endKey}: steps=${steps}`);
                    finalKey = key;
                    finalDir = dir;
                    result = steps;
                    break;
                }
                if (x>0 && dir !== 'L') enq(x-1, y, steps + this.getSteps(n, level-1, dir, 'L')+1, 'R');
                if (y>0 && dir !== 'U') enq(x, y-1, steps + this.getSteps(n, level-1, dir, 'U')+1, 'D');
                if (x<size-1 && dir !== 'R') enq(x+1, y, steps + this.getSteps(n, level-1, dir, 'R')+1, 'L');
                if (y<size-1 && dir !== 'D') enq(x, y+1, steps + this.getSteps(n, level-1, dir, 'D')+1, 'U');
            }
            
            if (finalKey) {
                let steps = this.getSteps(endName, level-1, finalDir, end);
                if (steps < 999999999999999) {
                    result += steps;
                    room.steps[level][dirKey] = result;
                } else {
                    result = 999999999999999;
                }
            } else {
                result = 999999999999999;
            }
            room.steps[level][dirKey] = result;
        }
        return room.steps[level][dirKey];
    }

    _runStep(): boolean {
        let moreToDo = false;
        let steps = this.getSteps('T', 9);
// 1: 40
// 2: 222
// 3: 1168
// 4: 6006
// 5: 30520
// 6: 154062
// 7: 774688
// 8: 3886566
// 9: 19472200

        this.result = steps.toString();
        return moreToDo;
    }
}