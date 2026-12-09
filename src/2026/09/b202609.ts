import { getSystemErrorMap } from 'util';
import { AoCPuzzle } from '../../lib/AoCPuzzle.js';
import { GridParser } from '../../lib/gridParser.js';

const _BOX = new Map([
    ['|', '│'],
    ['-', '─'],
    ['F', '┌'],
    ['7', '┐'],
    ['L', '└'],
    ['J', '┘'],
    ['#', '#'],
    ['.', '█'],
]);
const BOX = (c: string) => _BOX.get(c)??'?';

class Grid {
    solved?: boolean;
    pot: Set<string>[][] = [];
    traces: number;
    constructor(public grid: string[][], public width: number, public height: number) {
        this.traces = 0;
        this.pot = new Array(height);
        for (let y=0; y<height; y++) {
            this.pot[y] = new Array(width);
            for (let x=0; x<width; x++) {
                if (grid[y][x] == '.') {
                    this.pot[y][x] = new Set(['|', '-', 'F', '7', 'L', 'J']);
                } else {
                    this.pot[y][x] = new Set([grid[y][x]]);
                }

                if (grid[y][x] !== '#') this.traces++;
            }
        }
        this.deduce();
    }
    // | - F 7 L J
    cost = new Map([
        ['|', 2],
        ['-', 3],
        ['F', 5],
        ['7', 7],
        ['L', 11],
        ['J', 13],
    ])
    VALID(x: number, y: number) { return x>=0 && y>=0 && x<this.width && y<this.height; }
    U(x: number, y: number) { return this.VALID(x,y-1)?this.grid[y-1][x]:'#' }
    R(x: number, y: number) { return this.VALID(x+1,y)?this.grid[y][x+1]:'#' }
    D(x: number, y: number) { return this.VALID(x,y+1)?this.grid[y+1][x]:'#' }
    L(x: number, y: number) { return this.VALID(x-1,y)?this.grid[y][x-1]:'#' }
    CU(x: number, y: number) { return '.|F7'.indexOf(this.U(x,y)) !== -1; }
    CR(x: number, y: number) { return '.-7J'.indexOf(this.R(x,y)) !== -1; }
    CD(x: number, y: number) { return '.|LJ'.indexOf(this.D(x,y)) !== -1; }
    CL(x: number, y: number) { return '.-FL'.indexOf(this.L(x,y)) !== -1; }
    MU(x: number, y: number) { return '|F7'.indexOf(this.U(x,y)) !== -1; }
    MR(x: number, y: number) { return '-7J'.indexOf(this.R(x,y)) !== -1; }
    MD(x: number, y: number) { return '|LJ'.indexOf(this.D(x,y)) !== -1; }
    ML(x: number, y: number) { return '-FL'.indexOf(this.L(x,y)) !== -1; }
    deduce() {
        while (true) {
            let changes = false;
            for (let y=0; y<this.height; y++) {
                for (let x=0; x<this.width; x++) {
                    if (this.grid[y][x] !== '.') continue;
                    this.solved = false;
                    let pot = this.pot[y][x];
                    // eliminate traces that won't work
                    if (!this.CU(x,y)) '|LJ'.split('').forEach(c=>pot.delete(c));
                    if (!this.CR(x,y)) '-FL'.split('').forEach(c=>pot.delete(c));
                    if (!this.CD(x,y)) '|7F'.split('').forEach(c=>pot.delete(c));
                    if (!this.CL(x,y)) '-7J'.split('').forEach(c=>pot.delete(c));

                    // limit to traces that must be here
                    if (this.MU(x,y)) '-7F'.split('').forEach(c=>pot.delete(c));
                    if (this.MR(x,y)) '|7J'.split('').forEach(c=>pot.delete(c));
                    if (this.MD(x,y)) '-LJ'.split('').forEach(c=>pot.delete(c));
                    if (this.ML(x,y)) '|LF'.split('').forEach(c=>pot.delete(c));

                    if (pot.size == 1) {
                        //console.log(`Deduced ${x},${y} = ${Array.from(pot.values())}`);
                        this.grid[y][x] = Array.from(pot.values())[0];
                        changes = true;
                    }
                }
            }
            if (!changes) break;
        }
    }
    print() {
        for (let y = 0; y < this.height; y++) {
            console.log(this.grid[y].map(BOX).join(''));
        }
    }
    printText() {
        for (let y = 0; y < this.height; y++) {
            console.log(this.grid[y].join(''));
        }
    }
    getCost(): number {
        let totalCost = 0;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let ch = this.grid[y][x];
                let cost = this.cost.get(ch);
                if (cost) {
                    totalCost += cost*(1+y+1000*x);
                    //console.log(`Total cost for ${ch} at ${y},${x} = ${cost*(1+y+1000*x)}`);
                }
            }
        }
        return totalCost;
    }

    // see if we are valid, starting at the position that was just changed, then check the WHOLE grid
    isValidAt(startX: number, startY: number, visited = new Set<string>()): boolean {
        let x = startX;
        let y = startY;
        let ox = -1;
        let oy = -1;
        let count = 0;
        do {
            visited.add(`${x},${y}`);
            let x1, x2, y1, y2;
            let ch = this.grid[y][x];
            //console.log(`checkForLoop: ${x},${y} => ${BOX(ch)}`);
            switch (ch) {
                case '|': x1=x2=x; y1=y-1; y2=y+1; break;
                case '-': y1=y2=y; x1=x-1; x2=x+1; break;
                case 'F': x1=x+1; x2=x; y1=y; y2=y+1; break;
                case '7': x1=x-1; x2=x; y1=y; y2=y+1; break;
                case 'L': x1=x; x2=x+1; y1=y-1; y2=y; break;
                case 'J': x1=x; x2=x-1; y1=y-1; y2=y; break;
                default: return true; // if we hit an unknown location then the puzzle isn't finished so there are no loops
            }

            if (x1==ox && y1==oy) {
                ox = x; oy = y; x = x2; y = y2;
            } else {
                ox = x; oy = y; x = x1; y = y1;
            }
            count++;
        } while (x !== startX || y !== startY);
        //console.log(`count=${count},traces=${this.traces}`);
        //console.log(`looks valid to me!`);
        return count == this.traces;
    }

    finished(): boolean {
        return this.solved == true;
    }
}

export class b202609 extends AoCPuzzle {
    grid: Grid|undefined;
    sampleMode(): void { };
    tryToEliminateChoices(grid: Grid): boolean { // return true if a choice was eliminated
        let didWork = false;
        for (let y=0; y<grid.height; y++) {
            for (let x=0; x<grid.width; x++) {
                if (grid.grid[y][x] == '.') {
                    let valid: string[] = [];
                    for (let c of grid.pot[y][x]) {
                        let newGrid = Array.from(grid.grid, row => Array.from(row, c=>c));
                        newGrid[y][x] = c;
                        //console.log(`Testing if ${x},${y} could be ${c}`);
                        let testGrid = new Grid(newGrid, grid.width, grid.height);
                        if (testGrid.isValidAt(x, y)) valid.push(c);
                    }
                    if (valid.length == 1) {
                        didWork = true;
                        console.log(`Found that ${x},${y} has to be ${valid[0]}, re-deducing`);
                        grid.grid[y][x] = valid[0];
                        grid.deduce();
                        //grid.print();
                    }
                }
            }
        }
        return didWork;
    }

    _loadData(lines: string[]) {
        let gp = new GridParser(lines, [/#/g]);
        this.grid = new Grid(gp.grid, gp.width, gp.height);
    }

    _runStep(): boolean {
        let moreToDo = false;
        if (!this.grid) return false;
        this.grid.print();
        let cnt=0;
        for (let y=0; y<this.grid.height; y++) {
            for (let x=0; x<this.grid.width; x++) {
                if (this.grid.grid[y][x] == '.') cnt++;
            }
        }

        while (this.tryToEliminateChoices(this.grid)) {}

        console.log(`After eliminating choices`);
        this.grid.print();

        this.result = this.grid.getCost().toString();
        return moreToDo;
    }
}