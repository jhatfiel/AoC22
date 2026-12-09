import { AoCPuzzle } from '../../lib/AoCPuzzle.js';
import { GridParser } from '../../lib/gridParser.js';

export class a202609 extends AoCPuzzle {
    gp: GridParser;
    sampleMode(): void { };
    // | - F 7 L J
    cost = new Map([
        ['|', 2],
        ['-', 3],
        ['F', 5],
        ['7', 7],
        ['L', 11],
        ['J', 13],
    ])
    VALID(x: number, y: number) { return x>=0 && y>=0 && x<this.gp.width && y<this.gp.height; }
    U(x: number, y: number) { return this.VALID(x,y-1)?this.gp.grid[y-1][x]:'#' }
    R(x: number, y: number) { return this.VALID(x+1,y)?this.gp.grid[y][x+1]:'#' }
    D(x: number, y: number) { return this.VALID(x,y+1)?this.gp.grid[y+1][x]:'#' }
    L(x: number, y: number) { return this.VALID(x-1,y)?this.gp.grid[y][x-1]:'#' }
    CU(x: number, y: number) { return '.|F7'.indexOf(this.U(x,y)) !== -1; }
    CR(x: number, y: number) { return '.-7J'.indexOf(this.R(x,y)) !== -1; }
    CD(x: number, y: number) { return '.|LJ'.indexOf(this.D(x,y)) !== -1; }
    CL(x: number, y: number) { return '.-FL'.indexOf(this.L(x,y)) !== -1; }
    MU(x: number, y: number) { return '|F7'.indexOf(this.U(x,y)) !== -1; }
    MR(x: number, y: number) { return '-7J'.indexOf(this.R(x,y)) !== -1; }
    MD(x: number, y: number) { return '|LJ'.indexOf(this.D(x,y)) !== -1; }
    ML(x: number, y: number) { return '-FL'.indexOf(this.L(x,y)) !== -1; }
    _loadData(lines: string[]) {
        this.gp = new GridParser(lines, [/#/g]);
        let changes = false;
        do {
            changes = false;
            for (let y=0; y<this.gp.height; y++) {
                for (let x=0; x<this.gp.width; x++) {
                    if (this.gp.grid[y][x] !== '.') continue;
                    let potential = new Set(['|', '-', 'F', '7', 'L', 'J']);
                    if (!this.CU(x,y)) { potential.delete('|'); potential.delete('L'), potential.delete('J'); }
                    if (!this.CR(x,y)) { potential.delete('-'); potential.delete('F'), potential.delete('L'); }
                    if (!this.CD(x,y)) { potential.delete('|'); potential.delete('7'), potential.delete('F'); }
                    if (!this.CL(x,y)) { potential.delete('-'); potential.delete('7'), potential.delete('J'); }
                    if (this.MU(x,y) && this.MR(x,y)) potential = new Set(['L']);
                    if (this.MR(x,y) && this.MD(x,y)) potential = new Set(['F']);
                    if (this.MD(x,y) && this.ML(x,y)) potential = new Set(['7']);
                    if (this.ML(x,y) && this.MU(x,y)) potential = new Set(['J']);
                    if (this.MU(x,y) && this.MD(x,y)) potential = new Set(['|']);
                    if (this.ML(x,y) && this.MR(x,y)) potential = new Set(['-']);
                    if (potential.size == 1) {
                        //console.log(`Deduced ${x},${y} = ${Array.from(potential.values())}`);
                        this.gp.grid[y][x] = Array.from(potential.values())[0];
                        changes = true;
                    }
                }
            }
        } while (changes);
    }

    _runStep(): boolean {
        let moreToDo = false;
        let totalCost = 0;
        for (let y = 0; y < this.gp.height; y++) {
            console.log(this.gp.grid[y].join(''));
            for (let x = 0; x < this.gp.width; x++) {
                let ch = this.gp.grid[y][x];
                let cost = this.cost.get(ch);
                if (cost) {
                    totalCost += cost*(1+y+1000*x);
                    //console.log(`Total cost for ${ch} at ${y},${x} = ${cost*(1+y+1000*x)}`);
                }
            }
        }
        if (!moreToDo) {
            this.result = totalCost.toString();
        }
        return moreToDo;
    }
}