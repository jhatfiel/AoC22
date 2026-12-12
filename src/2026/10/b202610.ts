import { AoCPuzzle } from '../../lib/AoCPuzzle';
import { PriorityHeap } from '../../lib/priorityHeap.js';

type Region = {
    width: number
    height: number
    grids: string[][][]
    distances: (number|undefined)[][][]
}

export class b202610 extends AoCPuzzle {
    regions: Region[] = [];
    sampleMode(): void { };

    _loadData(lines: string[]) {
        let lineNum = 0;
        while (lineNum < lines.length) {
            // first line, figure out width of each section
            let startLine = lines[lineNum+1];
            let arr = startLine.split('@');
            let numGrids = arr.length-1;
            let width = arr[1].length+2;
            let height = 0;
            let grids: string[][][] = Array.from({length: numGrids}, _ => []);
            let distances = [];
            while (lines[lineNum]) {
                let line = lines[lineNum].replaceAll(/[@S]/g, '.');
                for (let i=0; i<numGrids; i++) {
                    grids[i].push(line.substring(i*(width-1), (i+1)*(width-1)+1).split(''));
                }
                lineNum++;
                height++;
            }
            lineNum++;
            for (let i=0; i<numGrids; i++) {
                distances.push(this.calculateDistanceToEnd(grids[i], width, height));
            }

            this.regions.push({width, height, grids, distances});
        }
    }

    calculateDistanceToEnd(grid: string[][], width: number, height: number): (number|undefined)[][] {
        let steps = 0;
        let visited = new Set<string>();
        let start = `${width-2},${height-2}`;
        let result: (number|undefined)[][] = Array.from({length: height}, _ => Array.from({length: width}, _ => undefined));
        let frontier = new Set([start]);
        result[width-2][height-2] = 0;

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
                    if (grid[y+d[1]][x+d[0]] == '.') {
                        let newKey = `${x+d[0]},${y+d[1]}`;
                        if (!visited.has(newKey)) {
                            //console.log(`${steps.toString().padStart(2)}: Can move to ${newKey} (and it's new!)`);
                            newFrontier.add(newKey);
                            result[y+d[1]][x+d[0]] = steps;
                        }
                    }
                }
            }
            
            frontier = newFrontier;
        }

        return result;
    }

    printGrid(grid: string[][]) {
        for (let y=0; y<grid.length; y++) {
            console.log(grid[y].join(''));
        }
    }

    solveRegion(region: Region): number {
        const ng = region.grids.length;
        const H: (key: string)=>number = (key: string) => {
            let max = 0;
            let arr = key.split(';');
            //console.log(`key=${key}`);
            for (let gridNum=0; gridNum<ng; gridNum++) {
                let [x,y] = arr[gridNum].split(',').map(Number);
                let d = region.distances[gridNum][y][x];
                if (d === undefined) throw new Error(`Invalid location gridNum=${gridNum} ${x},${y}`);
                max = Math.max(d, max);
            }
            return max;
        }

        type Node = {
            key: string;
            steps: number;
            h: number;
        }
        let ph = new PriorityHeap<Node>((a, b) => b.steps+b.h <= a.steps+a.h);
        let lookup = new Map<string, Node>();
        let visited = new Set<string>();
        let start = Array.from({length: ng}, _ => '1,1').join(';') + ';';
        let end   = Array.from({length: ng}, _ => `${region.width-2},${region.height-2}`).join(';') + ';';
        ph.enqueue({key: start, steps: 0, h: H(start)});

        while (ph.size()) {
            let next = ph.dequeue();
            //console.log(`Looking at ${next.key} d=${next.h}`);
            visited.add(next.key);
            let keys = next.key.split(';');
            let xa: number[] = keys.map(k => Number(k.split(',')[0]));
            let ya: number[] = keys.map(k => Number(k.split(',')[1]));

            for (let d of [[-1,0],[0,-1],[1,0],[0,1]]) {
                let dx = d[0], dy = d[1];
                //console.log(`See if we can move ${dx},${dy} from ${next.key}`);
                let newKey = '';
                let canMove = false;
                for (let gi=0; gi<ng; gi++) {
                    let grid = region.grids[gi];
                    let x = xa[gi], y = ya[gi];
                    if (grid[y+dy][x+dx] == '.') {
                        newKey += `${x+dx},${y+dy};`;
                        canMove = true;
                    } else {
                        newKey += `${x},${y};`;
                    }
                }

                if (canMove) {
                    if (!visited.has(newKey)) {
                        //console.log(`${next.steps.toString().padStart(2)}: Can move to ${newKey} (and it's new!)`);
                        let node = lookup.get(newKey);
                        if (!node) {
                            node = {key: newKey, steps: next.steps+1, h: H(newKey)};
                            lookup.set(newKey, node);
                            ph.enqueue(node);
                        } else {
                            if (next.steps+1 < node.steps) {
                                node.steps = next.steps+1
                                ph.reorder(o=>o.key==newKey);
                            }
                        }

                    }
                    if (newKey == end) return next.steps+1;
                }
            }
        }
        
        return -1;
    }

    _runStep(): boolean {
        let moreToDo = false;
        let total = 1;
        // for (let regionNum=0; regionNum<this.regions.length; regionNum++) {
        //     let region = this.regions[regionNum];
        //     console.log(`Region #${regionNum}, width=${region.width}, height=${region.height}`);
        //     for (let gridNum=0; gridNum<region.grids.length; gridNum++) {
        //         let grid = region.grids[gridNum];
        //         console.log(`  Grid ${gridNum}`);
        //         //this.printGrid(grid);
        //         //for (let y=0; y<distance.length; y++) console.log(distance[y].map(d => ((d??'*').toString()).padStart(3)).join(''));
        //     }
        // }

        // 
        for (let regionNum=0; regionNum<this.regions.length; regionNum++) {
            let region = this.regions[regionNum];
            for (let gridNum=0; gridNum<region.grids.length; gridNum++) {
                let grid = region.grids[gridNum];
                let distance = region.distances[gridNum];
                //console.log(`  Grid ${gridNum}`);
                //this.printGrid(grid);
                //for (let y=0; y<distance.length; y++) console.log(distance[y].map(d => ((d??'*').toString()).padStart(3)).join(''));
            }
            let steps = this.solveRegion(region);
            console.log(`Solved region ${regionNum} in ${steps} steps`);
            total *= steps;
        }

        if (!moreToDo) {
            // 2967552 is not right
            this.result = total.toString();
        }
        return moreToDo;
    }
}